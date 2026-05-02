import { pool } from "../config/db.js";

export class ContestRepo {
  static #tablesEnsured = false;

  static async ensureTables() {
    if (this.#tablesEnsured) return;

    await pool.query(`
      CREATE TABLE IF NOT EXISTS contests (
        contest_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        client_id uuid NOT NULL REFERENCES accounts(user_id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        brief TEXT NOT NULL,
        category VARCHAR(120),
        prize_amount DECIMAL(12,2) NOT NULL CHECK (prize_amount > 0),
        guaranteed BOOLEAN DEFAULT FALSE,
        visibility VARCHAR(20) DEFAULT 'public' CHECK (visibility IN ('public','private')),
        deadline TIMESTAMP NOT NULL,
        status VARCHAR(30) DEFAULT 'open' CHECK (status IN ('draft','open','in_review','awarded','closed','cancelled')),
        winning_entry_id uuid,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS contest_entries (
        entry_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        contest_id uuid NOT NULL REFERENCES contests(contest_id) ON DELETE CASCADE,
        freelancer_id uuid NOT NULL REFERENCES accounts(user_id) ON DELETE CASCADE,
        entry_title VARCHAR(255) NOT NULL,
        description TEXT,
        design_url TEXT,
        attachment_url TEXT,
        status VARCHAR(30) DEFAULT 'submitted' CHECK (status IN ('submitted','shortlisted','winner','rejected')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1
          FROM pg_constraint
          WHERE conname = 'fk_contests_winning_entry'
        ) THEN
          ALTER TABLE contests
          ADD CONSTRAINT fk_contests_winning_entry
          FOREIGN KEY (winning_entry_id) REFERENCES contest_entries(entry_id) ON DELETE SET NULL;
        END IF;
      END
      $$;
    `);

    await pool.query(`CREATE INDEX IF NOT EXISTS idx_contests_client_id ON contests(client_id)`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_contests_status ON contests(status)`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_contests_deadline ON contests(deadline)`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_contest_entries_contest_id ON contest_entries(contest_id)`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_contest_entries_freelancer_id ON contest_entries(freelancer_id)`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_contest_entries_status ON contest_entries(status)`);

    this.#tablesEnsured = true;
  }

  static async create(data) {
    await this.ensureTables();

    const result = await pool.query(
      `INSERT INTO contests (
        client_id, title, brief, category, prize_amount, guaranteed, visibility, deadline, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *`,
      [
        data.client_id,
        data.title,
        data.brief,
        data.category || null,
        data.prize_amount,
        !!data.guaranteed,
        data.visibility || "public",
        data.deadline,
        data.status || "open",
      ]
    );
    return result.rows[0];
  }

  static async update(contest_id, updates = {}) {
    await this.ensureTables();

    const fields = [];
    const values = [];
    let i = 1;

    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined) {
        fields.push(`${key} = $${i++}`);
        values.push(updates[key]);
      }
    });

    if (!fields.length) return this.findById(contest_id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(contest_id);

    const result = await pool.query(
      `UPDATE contests SET ${fields.join(", ")} WHERE contest_id = $${i} RETURNING *`,
      values
    );
    return result.rows[0] || null;
  }

  static async findById(contest_id) {
    await this.ensureTables();

    const result = await pool.query(
      `SELECT c.*, a.user_name as client_name, a.user_email as client_email
       FROM contests c
       LEFT JOIN accounts a ON c.client_id = a.user_id
       WHERE c.contest_id = $1`,
      [contest_id]
    );
    return result.rows[0] || null;
  }

  static async findByClient(client_id) {
    await this.ensureTables();

    const result = await pool.query(
      `SELECT c.*, COUNT(e.entry_id)::int AS entries_count
       FROM contests c
       LEFT JOIN contest_entries e ON e.contest_id = c.contest_id
       WHERE c.client_id = $1
       GROUP BY c.contest_id
       ORDER BY c.created_at DESC`,
      [client_id]
    );
    return result.rows;
  }

  static async findOpen({ category, search, limit = 30, offset = 0 } = {}) {
    await this.ensureTables();

    const where = [`c.status IN ('open','in_review')`, `c.deadline > CURRENT_TIMESTAMP`];
    const params = [];

    if (category) {
      params.push(category);
      where.push(`c.category = $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      where.push(`(c.title ILIKE $${params.length} OR c.brief ILIKE $${params.length})`);
    }

    params.push(limit);
    const limitParam = params.length;
    params.push(offset);
    const offsetParam = params.length;

    const result = await pool.query(
      `SELECT c.*, a.user_name as client_name, COUNT(e.entry_id)::int AS entries_count
       FROM contests c
       LEFT JOIN accounts a ON c.client_id = a.user_id
       LEFT JOIN contest_entries e ON e.contest_id = c.contest_id
       WHERE ${where.join(" AND ")}
       GROUP BY c.contest_id, a.user_name
       ORDER BY c.created_at DESC
       LIMIT $${limitParam} OFFSET $${offsetParam}`,
      params
    );

    return result.rows;
  }

  static async createEntry(data) {
    await this.ensureTables();

    const result = await pool.query(
      `INSERT INTO contest_entries (
        contest_id, freelancer_id, entry_title, description, design_url, attachment_url, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING *`,
      [
        data.contest_id,
        data.freelancer_id,
        data.entry_title,
        data.description || null,
        data.design_url || null,
        data.attachment_url || null,
        data.status || "submitted",
      ]
    );
    return result.rows[0];
  }

  static async findEntriesByContest(contest_id) {
    await this.ensureTables();

    const result = await pool.query(
      `SELECT e.*, a.user_name as freelancer_name, a.user_email as freelancer_email
       FROM contest_entries e
       LEFT JOIN accounts a ON e.freelancer_id = a.user_id
       WHERE e.contest_id = $1
       ORDER BY e.created_at DESC`,
      [contest_id]
    );
    return result.rows;
  }

  static async findEntryById(entry_id) {
    await this.ensureTables();

    const result = await pool.query(
      `SELECT * FROM contest_entries WHERE entry_id = $1`,
      [entry_id]
    );
    return result.rows[0] || null;
  }

  static async findEntriesByFreelancer(freelancer_id) {
    await this.ensureTables();

    const result = await pool.query(
      `SELECT e.*, c.title as contest_title, c.prize_amount, c.deadline, c.status as contest_status
       FROM contest_entries e
       JOIN contests c ON c.contest_id = e.contest_id
       WHERE e.freelancer_id = $1
       ORDER BY e.created_at DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  static async updateEntry(entry_id, updates = {}) {
    await this.ensureTables();

    const fields = [];
    const values = [];
    let i = 1;

    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined) {
        fields.push(`${key} = $${i++}`);
        values.push(updates[key]);
      }
    });

    if (!fields.length) return this.findEntryById(entry_id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(entry_id);

    const result = await pool.query(
      `UPDATE contest_entries SET ${fields.join(", ")} WHERE entry_id = $${i} RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  static async seedDummyEntries({ contestCount = 2, entriesPerContest = 2 } = {}) {
    await this.ensureTables();

    const existingEntries = await pool.query(`SELECT COUNT(*)::int AS count FROM contest_entries`);
    if ((existingEntries.rows[0]?.count || 0) > 0) {
      return { seeded: false, reason: "contest_entries already has data" };
    }

    const clientsResult = await pool.query(
      `SELECT user_id FROM accounts WHERE user_type = 'client' LIMIT 5`
    );
    const freelancersResult = await pool.query(
      `SELECT user_id FROM accounts WHERE user_type = 'freelancer' LIMIT 10`
    );

    const clients = clientsResult.rows.map((row) => row.user_id);
    const freelancers = freelancersResult.rows.map((row) => row.user_id);

    if (clients.length === 0 || freelancers.length === 0) {
      return { seeded: false, reason: "missing client/freelancer accounts for seeding" };
    }

    const createdContests = [];
    let createdEntries = 0;

    for (let i = 0; i < contestCount; i += 1) {
      const contest = await this.create({
        client_id: clients[i % clients.length],
        title: `Sample Design Contest ${i + 1}`,
        brief: `Create a modern branding concept for sample contest ${i + 1}.`,
        category: i % 2 === 0 ? "Logo Design" : "UI/UX Design",
        prize_amount: 150 + i * 50,
        guaranteed: i % 2 === 0,
        visibility: "public",
        deadline: new Date(Date.now() + (7 + i) * 24 * 60 * 60 * 1000),
        status: "open",
      });

      createdContests.push(contest.contest_id);

      for (let j = 0; j < entriesPerContest; j += 1) {
        await this.createEntry({
          contest_id: contest.contest_id,
          freelancer_id: freelancers[(i * entriesPerContest + j) % freelancers.length],
          entry_title: `Sample Entry ${j + 1} for Contest ${i + 1}`,
          description: "Dummy entry generated for local/testing environment.",
          design_url: `https://example.com/design/${i + 1}-${j + 1}`,
          attachment_url: null,
          status: "submitted",
        });
        createdEntries += 1;
      }
    }

    return {
      seeded: true,
      contests: createdContests.length,
      entries: createdEntries,
    };
  }
}
