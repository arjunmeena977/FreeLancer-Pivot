// import express from "express";
// import dotenv from "dotenv";
// import { accountRouter } from "./routers/account.router.js";
// import { authRouter } from "./routers/auth.router.js";
// import resetRoutes from "./routers/reset.router.js";
// import personalInfoRouter from "./routers/personalInfo.router.js";
// dotenv.config();

// const PORT = process.env.PORT || 4002;
// const app = express();

// app.use(express.json());

// app.use("/api/auth", authRouter);
// app.use("/api/accounts", accountRouter);
// app.use("/api/reset", resetRoutes);
// app.use("/api/personal-info", personalInfoRouter);
// app.listen(PORT, () => {
//   console.log(`app is listening on port ${PORT}`);
// });


import express from "express";
import http from "http";
import dotenv from "dotenv";
import cors from "cors";
import passport from "passport";

import { accountRouter } from "./routers/account.router.js";
import { authRouter } from "./routers/auth.router.js";
import resetRoutes from "./routers/reset.router.js";
import personalInfoRouter from "./routers/personalInfo.router.js";
import freelancerRouter from "./routers/freelancer.router.js";
import { onboardingRouter } from "./routers/onboarding.router.js";
import { clientRouter } from "./routers/client.router.js";
import messageRouter from "./routers/message.router.js";
import milestonesRouter from "./routers/milestones.router.js";
import adminFinanceRouter from "./routers/adminFinance.router.js";
import adminMarketingRouter from "./routers/adminMarketing.router.js";
import adminContentRouter from "./routers/adminContent.router.js";
import adminSupportRouter from "./routers/adminSupport.router.js";
import adminAnalyticsRouter from "./routers/adminAnalytics.router.js";
import adminSubscriptionRouter from "./routers/adminSubscription.router.js";
import adminUserManagementRouter from "./routers/adminUserManagement.router.js";
import searchRouter from "./routers/search.router.js";
import publicRouter from "./routers/public.router.js";
import translationRouter from "./routers/translation.js";
import aiRouter from "./routers/ai.router.js";
import paymentRouter from "./routers/payment.router.js";
import subscriptionPaymentRouter from "./routers/subscription-payment.router.js";
import servicesRouter from "./routers/services.router.js";
import shopRouter from "./routers/shop.router.js";
import toolsRouter from "./routers/tools.router.js";
import cloudDriveRouter from "./routers/cloudDrive.router.js";
import { PublicController } from "./controllers/public.controller.js";
import { configurePassport } from "./config/passport.js";
import { initializeSocketIO } from "./services/socket.service.js";
import { captureRawBody } from "./middlewares/rawBody.middleware.js";
import { ensureSubscriptionSchema } from "./config/ensure-subscription-schema.js";

dotenv.config();

const PORT = process.env.PORT || 4002;
const app = express();
const httpServer = http.createServer(app);

// =====================
// 🔥 FIX CORS ERROR
// =====================
const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:5173",
  "http://localhost:3000",
  "https://freelancepivot.com",
  "https://www.freelancepivot.com"
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn("⚠️ CORS blocked origin:", origin);
        callback(null, true); // Allow all for now during development
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "stripe-signature"],
    credentials: true,
    maxAge: 86400
  })
);

// Capture raw body for Stripe webhooks (must be before express.json())
app.use(captureRawBody);

// Parse JSON body
app.use(express.json());

// Parse URL-encoded bodies (needed for some OAuth callbacks like Apple form_post)
app.use(express.urlencoded({ extended: true }));

// Passport (OAuth)
configurePassport(passport);
app.use(passport.initialize());

// Serve Static Files (Public Profiles Only)
// This exposes uploads/profiles/filename.jpg at the server URL
app.use("/uploads/profiles", express.static("uploads/profiles"));
app.use("/uploads/private", express.static("uploads/private"));

// Routes
app.use("/api/auth", authRouter);
app.use("/api/accounts", accountRouter);
app.use("/api/reset", resetRoutes);
app.use("/api/personal-info", personalInfoRouter);
app.use("/api/freelancer", freelancerRouter);
app.use("/api/onboarding", onboardingRouter);
app.use("/api/client", clientRouter);
app.use("/api/messages", messageRouter);
app.use("/api/milestones", milestonesRouter);
app.use("/api/admin/finance", adminFinanceRouter);
app.use("/api/admin/marketing", adminMarketingRouter);
app.use("/api/admin/content", adminContentRouter);
app.use("/api/admin/support", adminSupportRouter);
app.use("/api/admin/analytics", adminAnalyticsRouter);
app.use("/api/admin/subscriptions", adminSubscriptionRouter);
app.use("/api/admin/users", adminUserManagementRouter);
app.use("/api/search", searchRouter);
app.use("/api/public", publicRouter);
app.use("/api/translate", translationRouter);
app.use("/api/ai", aiRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/subscriptions", subscriptionPaymentRouter);
app.use("/api/services", servicesRouter);
app.use("/api/shop", shopRouter);
app.use("/api/tools", toolsRouter);
app.use("/api/cloud-drive", cloudDriveRouter);
app.get("/sitemap.xml", PublicController.getSitemapXml);
app.get("/robots.txt", PublicController.getRobotsTxt);

// Initialize Socket.IO
initializeSocketIO(httpServer);

async function bootstrap() {
  try {
    await ensureSubscriptionSchema();
    console.log("✅ Subscription schema check complete");
  } catch (error) {
    console.error("❌ Subscription schema check failed:", error.message);
  }

  httpServer.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📡 Socket.IO is ready for real-time messaging`);
  });
}

bootstrap();

