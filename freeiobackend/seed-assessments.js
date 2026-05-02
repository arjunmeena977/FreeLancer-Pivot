import { pool } from "./src/config/db.js";

async function seedAssessments() {
  try {
    console.log("🌱 Seeding skill assessments...");

    // Drop existing tables to recreate them
    await pool.query(`DROP TABLE IF EXISTS assessment_attempts CASCADE`);
    await pool.query(`DROP TABLE IF EXISTS skill_assessments CASCADE`);

    // Create skill_assessments table
    await pool.query(`
      CREATE TABLE skill_assessments (
        assessment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        skill_name VARCHAR(100) NOT NULL,
        description TEXT,
        total_questions INTEGER NOT NULL,
        passing_score INTEGER NOT NULL,
        duration_minutes INTEGER,
        difficulty_level VARCHAR(50),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create assessment_attempts table
    await pool.query(`
      CREATE TABLE assessment_attempts (
        attempt_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        assessment_id UUID REFERENCES skill_assessments(assessment_id) ON DELETE CASCADE,
        freelancer_id UUID REFERENCES accounts(user_id) ON DELETE CASCADE,
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP,
        answers JSONB DEFAULT '{}',
        score INTEGER DEFAULT 0,
        percentage DECIMAL(5,2) DEFAULT 0,
        status VARCHAR(20) DEFAULT 'in_progress',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("✅ Tables created");

    // Insert sample assessments
    const assessments = [
      {
        skill_name: "JavaScript Fundamentals",
        description: "Test your knowledge of core JavaScript concepts including variables, functions, arrays, and objects",
        total_questions: 20,
        passing_score: 70,
        duration_minutes: 30,
        difficulty_level: "Beginner"
      },
      {
        skill_name: "React.js Development",
        description: "Evaluate your React skills including components, hooks, state management, and best practices",
        total_questions: 25,
        passing_score: 75,
        duration_minutes: 45,
        difficulty_level: "Intermediate"
      },
      {
        skill_name: "Node.js Backend",
        description: "Test your understanding of Node.js, Express, REST APIs, and server-side development",
        total_questions: 30,
        passing_score: 80,
        duration_minutes: 60,
        difficulty_level: "Advanced"
      },
      {
        skill_name: "UI/UX Design Principles",
        description: "Assess your knowledge of user interface design, user experience, and design thinking",
        total_questions: 15,
        passing_score: 70,
        duration_minutes: 25,
        difficulty_level: "Beginner"
      },
      {
        skill_name: "SQL & Database Design",
        description: "Evaluate your database skills including SQL queries, normalization, and schema design",
        total_questions: 20,
        passing_score: 75,
        duration_minutes: 40,
        difficulty_level: "Intermediate"
      },
      {
        skill_name: "Python Programming",
        description: "Test your Python knowledge including syntax, data structures, OOP, and common libraries",
        total_questions: 25,
        passing_score: 70,
        duration_minutes: 45,
        difficulty_level: "Intermediate"
      },
      {
        skill_name: "Git & Version Control",
        description: "Assess your understanding of Git workflows, branching, merging, and collaboration",
        total_questions: 15,
        passing_score: 70,
        duration_minutes: 20,
        difficulty_level: "Beginner"
      },
      {
        skill_name: "Digital Marketing",
        description: "Test your knowledge of SEO, SEM, social media marketing, and analytics",
        total_questions: 20,
        passing_score: 75,
        duration_minutes: 35,
        difficulty_level: "Intermediate"
      }
    ];

    for (const assessment of assessments) {
      await pool.query(
        `INSERT INTO skill_assessments (skill_name, description, total_questions, passing_score, duration_minutes, difficulty_level)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT DO NOTHING`,
        [
          assessment.skill_name,
          assessment.description,
          assessment.total_questions,
          assessment.passing_score,
          assessment.duration_minutes,
          assessment.difficulty_level
        ]
      );
    }

    console.log("✅ Seeded 8 skill assessments");
    console.log("🎉 Seeding complete!");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding assessments:", error);
    process.exit(1);
  }
}

seedAssessments();
