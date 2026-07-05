import { pool } from "./src/config/db.js";

const mockProfiles = [
  {
    title: "Senior Full-Stack Developer",
    bio: "Passionate software engineer with 6+ years of experience building scalable web applications. Expert in React, Node.js, Express, and PostgreSQL. Focused on clean code and client satisfaction.",
    hourly_rate: 45.00,
    location: "New York, USA",
    timezone: "EST",
    rating: 4.9,
    total_reviews: 14,
    profile_views: 342,
    skills: [
      { name: "React", level: "expert", years: 5 },
      { name: "Node.js", level: "expert", years: 5 },
      { name: "PostgreSQL", level: "advanced", years: 4 },
      { name: "JavaScript", level: "expert", years: 6 }
    ]
  },
  {
    title: "UI/UX Designer",
    bio: "Creative UI/UX Designer specialized in crafting beautiful, user-centered digital interfaces. 4+ years of experience in Figma, Adobe XD, web layout planning, and branding assets creation.",
    hourly_rate: 35.00,
    location: "Toronto, Canada",
    timezone: "EST",
    rating: 4.8,
    total_reviews: 8,
    profile_views: 198,
    skills: [
      { name: "Figma", level: "expert", years: 4 },
      { name: "UI Design", level: "expert", years: 4 },
      { name: "User Research", level: "intermediate", years: 2 },
      { name: "Adobe Photoshop", level: "advanced", years: 3 }
    ]
  },
  {
    title: "Digital Marketing Consultant",
    bio: "Data-driven digital marketer with a proven track record of growing online presence and search rankings. Expertise in SEO, Google Ads, content marketing strategy, and social media campaigns.",
    hourly_rate: 40.00,
    location: "London, UK",
    timezone: "GMT",
    rating: 5.0,
    total_reviews: 11,
    profile_views: 245,
    skills: [
      { name: "SEO", level: "expert", years: 5 },
      { name: "Google Analytics", level: "expert", years: 4 },
      { name: "Copywriting", level: "advanced", years: 3 },
      { name: "Social Media", level: "advanced", years: 4 }
    ]
  },
  {
    title: "Creative Writer & Translator",
    bio: "Professional translator and content writer. Providing accurate translation services and high-quality SEO-optimized blogs, articles, and product descriptions in English, Spanish, and French.",
    hourly_rate: 25.00,
    location: "Paris, France",
    timezone: "CET",
    rating: 4.7,
    total_reviews: 6,
    profile_views: 124,
    skills: [
      { name: "Content Writing", level: "expert", years: 4 },
      { name: "Translation", level: "expert", years: 5 },
      { name: "Proofreading", level: "advanced", years: 3 }
    ]
  }
];

async function seedFreelancerProfiles() {
  try {
    // 1. Fetch all freelancers from accounts table
    const result = await pool.query(
      "SELECT user_id, user_name FROM accounts WHERE user_type = 'freelancer'"
    );
    const freelancers = result.rows;

    if (freelancers.length === 0) {
      console.log("⚠️ No freelancer accounts found in database. Please register a freelancer account first.");
      return;
    }

    console.log(`🌱 Found ${freelancers.length} freelancer accounts. Auto-seeding profiles...`);

    for (let i = 0; i < freelancers.length; i++) {
      const freelancer = freelancers[i];
      // Distribute mock profiles among freelancer accounts
      const mockData = mockProfiles[i % mockProfiles.length];

      // Check if freelancer profile already exists
      const existing = await pool.query(
        "SELECT profile_id FROM freelancer_profiles WHERE freelancer_id = $1",
        [freelancer.user_id]
      );

      if (existing.rows.length === 0) {
        console.log(`Inserting profile for freelancer: ${freelancer.user_name} (${freelancer.user_id})`);
        
        // Insert profile
        await pool.query(`
          INSERT INTO freelancer_profiles (
            freelancer_id, title, bio, hourly_rate, availability, location, timezone, rating, total_reviews, profile_views
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        `, [
          freelancer.user_id,
          mockData.title,
          mockData.bio,
          mockData.hourly_rate,
          'available',
          mockData.location,
          mockData.timezone,
          mockData.rating,
          mockData.total_reviews,
          mockData.profile_views
        ]);

        // Insert skills
        for (const skill of mockData.skills) {
          await pool.query(`
            INSERT INTO freelancer_skills (
              freelancer_id, skill_name, proficiency_level, years_experience, is_verified
            ) VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (freelancer_id, skill_name) DO NOTHING
          `, [
            freelancer.user_id,
            skill.name,
            skill.level,
            skill.years,
            true
          ]);
        }
      } else {
        console.log(`ℹ️ Profile already exists for freelancer: ${freelancer.user_name}. Updating with mock information...`);
        
        // Update existing profile
        await pool.query(`
          UPDATE freelancer_profiles SET
            title = $2, bio = $3, hourly_rate = $4, location = $5, timezone = $6, rating = $7, total_reviews = $8, profile_views = $9
          WHERE freelancer_id = $1
        `, [
          freelancer.user_id,
          mockData.title,
          mockData.bio,
          mockData.hourly_rate,
          mockData.location,
          mockData.timezone,
          mockData.rating,
          mockData.total_reviews,
          mockData.profile_views
        ]);

        // Insert skills
        for (const skill of mockData.skills) {
          await pool.query(`
            INSERT INTO freelancer_skills (
              freelancer_id, skill_name, proficiency_level, years_experience, is_verified
            ) VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (freelancer_id, skill_name) DO NOTHING
          `, [
            freelancer.user_id,
            skill.name,
            skill.level,
            skill.years,
            true
          ]);
        }
      }
    }

    console.log("✅ Freelancer profiles and skills successfully seeded!");

  } catch (error) {
    console.error("❌ Failed to seed freelancer profiles:", error.message);
  } finally {
    await pool.end();
  }
}

seedFreelancerProfiles();
