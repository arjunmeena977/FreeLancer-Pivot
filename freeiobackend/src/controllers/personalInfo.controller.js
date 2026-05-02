import { PersonalInfoService } from "../services/personalInfo.service.js";

export class PersonalInfoController {
  static async create(req, res) {
    try {
      const body = { ...req.body };

      if (req.files?.profile_photo) body.profile_photo = req.files.profile_photo[0].path;
      if (req.files?.kyc_document) body.kyc_document = req.files.kyc_document[0].path;

      // Array handling for all relevant fields
      if (typeof body.languages === "string") {
        try {
          body.languages = JSON.parse(body.languages);
        } catch (e) {
          body.languages = body.languages.split(",");
        }
      }

      if (typeof body.portfolio_urls === "string") {
        try {
          body.portfolio_urls = JSON.parse(body.portfolio_urls);
        } catch (e) {
          body.portfolio_urls = body.portfolio_urls.split(",");
        }
      }

      if (typeof body.certifications === "string") {
        try {
          body.certifications = JSON.parse(body.certifications);
        } catch (e) {
          body.certifications = body.certifications.split(",");
        }
      }

      if (typeof body.education === "string") {
        try {
          body.education = JSON.parse(body.education);
        } catch (e) {
          body.education = body.education.split(",");
        }
      }

      const data = await PersonalInfoService.create(body);
      res.status(201).json({ success: true, data });
    } catch (err) {
      res.status(400).json({ success: false, error: err.message });
    }
  }

 static async update(req, res) {
  try {
    const body = { ...req.body };

    // Fetch existing record
    const existingData = await PersonalInfoService.get(req.params.user_id);

    // Handle file uploads
    if (req.files?.profile_photo) {
      body.profile_photo = req.files.profile_photo[0].path;
    } else {
      body.profile_photo = existingData.profile_photo; // Keep old value
    }

    if (req.files?.kyc_document) {
      body.kyc_document = req.files.kyc_document[0].path;
    } else {
      body.kyc_document = existingData.kyc_document; // Keep old value
    }

    // Handle array fields
    if (typeof body.languages === "string") {
      try {
        body.languages = JSON.parse(body.languages);
      } catch (e) {
        body.languages = body.languages.split(",");
      }
    }

    if (typeof body.portfolio_urls === "string") {
      try {
        body.portfolio_urls = JSON.parse(body.portfolio_urls);
      } catch (e) {
        body.portfolio_urls = body.portfolio_urls.split(",");
      }
    }

    if (typeof body.certifications === "string") {
      try {
        body.certifications = JSON.parse(body.certifications);
      } catch (e) {
        body.certifications = body.certifications.split(",");
      }
    }

    if (typeof body.education === "string") {
      try {
        body.education = JSON.parse(body.education);
      } catch (e) {
        body.education = body.education.split(",");
      }
    }

    const data = await PersonalInfoService.update(req.params.user_id, body);
    res.json({ success: true, data });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
}
static async get(user_id) {
    const query = `
      SELECT * FROM personal_information
      WHERE user_id = $1;
    `;
    const result = await pool.query(query, [user_id]);
    if (result.rows.length === 0) throw new Error("Personal info not found");
    return result.rows[0];
  }

  static async get(req, res) {
    try {
      const data = await PersonalInfoService.get(req.params.user_id);
      res.json({ success: true, data });
    } catch (err) {
      res.status(404).json({ success: false, error: err.message });
    }
  }
}
