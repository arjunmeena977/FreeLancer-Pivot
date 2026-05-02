import multer from "multer";
import path from "path";
import fs from "fs";

// Ensure directories exist
const createDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

createDir("uploads/profiles");
createDir("uploads/private");
createDir("uploads/private/messages");
createDir("uploads/others"); // Fallback

// Storage settings
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let folder = "uploads/others";

    // Determine folder based on field name or route context
    if (file.fieldname === "profile_picture" || file.fieldname === "company_logo" || file.fieldname === "cover_image") {
      folder = "uploads/profiles";
    } else if (file.fieldname === "id_front_image" || file.fieldname === "id_back_image" || file.fieldname === "selfie_image" || file.fieldname === "document") {
      folder = "uploads/private";
    } else if (file.fieldname === "attachment") {
      folder = "uploads/private/messages";
    }

    createDir(folder);
    cb(null, folder + "/");
  },
  filename: (req, file, cb) => {
    let filenamePrefix = "";

    // Attempt to get user ID from request (if authenticated)
    const userId = req?.user?.id || req?.user?.user_id;
    if (userId) {
      filenamePrefix = `${userId}-`;
    }

    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, filenamePrefix + uniqueSuffix + path.extname(file.originalname));
  },
});

// File filter (images + pdf)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) cb(null, true);
  else cb(new Error("Only images (jpeg, jpg, png) and pdf allowed"));
};

export const upload = multer({ storage, fileFilter });

const messageAttachmentFileFilter = (req, file, cb) => {
  const allowedExtensions = /\.(jpe?g|png|gif|pdf|doc|docx|xls|xlsx|txt|zip|rar|mp4|mov|csv)$/i;
  const hasAllowedExtension = allowedExtensions.test(path.extname(file.originalname || ""));

  if (!hasAllowedExtension) {
    return cb(new Error("Unsupported file type"));
  }

  cb(null, true);
};

export const messageAttachmentUpload = multer({
  storage,
  fileFilter: messageAttachmentFileFilter,
  limits: {
    fileSize: 25 * 1024 * 1024,
  },
});
