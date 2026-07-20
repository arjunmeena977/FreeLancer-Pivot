import express from 'express';
import { CloudDriveController } from '../controllers/cloudDrive.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/verify-link', CloudDriveController.verifyLink);
router.post('/import-remote', CloudDriveController.importRemoteFile);

export default router;
