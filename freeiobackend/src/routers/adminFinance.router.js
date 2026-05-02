import express from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { requireAdminRole } from "../middlewares/admin.middleware.js";
import { AdminFinanceController } from "../controllers/adminFinance.controller.js";

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdminRole(["finance_admin", "super_admin"]));

router.get("/withdrawals", AdminFinanceController.getWithdrawals);
router.put("/withdrawals/:withdrawalId/approve", AdminFinanceController.approveWithdrawal);
router.put("/withdrawals/:withdrawalId/reject", AdminFinanceController.rejectWithdrawal);

router.get("/transactions", AdminFinanceController.getTransactions);

router.get("/payments", AdminFinanceController.getPayments);
router.put("/payments/:transactionId/complete", AdminFinanceController.completePayment);
router.put("/payments/:transactionId/fail", AdminFinanceController.failPayment);

router.get("/refunds", AdminFinanceController.getRefunds);
router.put("/refunds/:transactionId/approve", AdminFinanceController.approveRefund);
router.put("/refunds/:transactionId/reject", AdminFinanceController.rejectRefund);

export default router;
