import express from "express";
import { PersonalInfoController } from "../controllers/personalInfo.controller.js";
import { upload } from "../config/multer.config.js";

const router = express.Router();

router.post(
  "/create",
  upload.fields([
    { name: "profile_photo", maxCount: 1 },
    { name: "kyc_document", maxCount: 1 },
  ]),
  PersonalInfoController.create
);

router.put(
  "/update/:user_id",
  upload.fields([
    { name: "profile_photo", maxCount: 1 },
    { name: "kyc_document", maxCount: 1 },
  ]),
  PersonalInfoController.update
);

router.get("/get/:user_id", PersonalInfoController.get);

export default router;
