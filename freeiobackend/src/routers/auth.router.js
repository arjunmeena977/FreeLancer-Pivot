import express from "express";
import { AuthController } from "../controllers/auth.controller.js";
import passport from "passport";
import { authenticateToken } from "../middlewares/auth.middleware.js";

export const authRouter = express.Router();

authRouter.post("/register", AuthController.createAccount);
authRouter.post("/login", AuthController.login);
authRouter.delete("/logout", AuthController.logout);
authRouter.post("/refresh", AuthController.refreshTokens);

// Current user (requires access token)
authRouter.get("/me", authenticateToken, AuthController.me);
authRouter.post("/switch-account-type", authenticateToken, AuthController.switchAccountType);

function ensureStrategy(strategyName) {
	return (req, res, next) => {
		// passport stores strategies internally; if not configured, fail gracefully
		const hasStrategy = typeof passport._strategy === "function" && passport._strategy(strategyName);
		if (!hasStrategy) {
			return res.status(501).json({
				error: `${strategyName} OAuth is not configured on the server`,
				hint: `Set the required env vars and restart the server (e.g. GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET)`
			});
		}
		next();
	};
}

// ============================
// Google OAuth
// ============================
authRouter.get(
	"/google",
	ensureStrategy("google"),
	(req, res, next) => {
		const state = AuthController.buildOAuthState(req);
		passport.authenticate("google", {
			session: false,
			scope: ["profile", "email"],
			state,
		})(req, res, next);
	}
);

authRouter.get(
	"/google/callback",
	ensureStrategy("google"),
	(req, res, next) => {
		passport.authenticate("google", { session: false }, (err, user) => {
			if (err || !user) {
				req.user = null;
				req.oauthError = err;
				return AuthController.oauthCallback("google")(req, res);
			}
			req.user = user;
			return AuthController.oauthCallback("google")(req, res);
		})(req, res, next);
	}
);

// ============================
// Facebook OAuth
// ============================
authRouter.get(
	"/facebook",
	ensureStrategy("facebook"),
	(req, res, next) => {
		const state = AuthController.buildOAuthState(req);
		passport.authenticate("facebook", {
			session: false,
			scope: ["email"],
			state,
		})(req, res, next);
	}
);

authRouter.get(
	"/facebook/callback",
	ensureStrategy("facebook"),
	(req, res, next) => {
		passport.authenticate("facebook", { session: false }, (err, user) => {
			if (err || !user) {
				req.user = null;
				req.oauthError = err;
				return AuthController.oauthCallback("facebook")(req, res);
			}
			req.user = user;
			return AuthController.oauthCallback("facebook")(req, res);
		})(req, res, next);
	}
);

// ============================
// Apple OAuth
// ============================
authRouter.get(
	"/apple",
	ensureStrategy("apple"),
	(req, res, next) => {
		const state = AuthController.buildOAuthState(req);
		passport.authenticate("apple", {
			session: false,
			state,
		})(req, res, next);
	}
);

// Apple typically uses form_post
authRouter.post(
	"/apple/callback",
	ensureStrategy("apple"),
	(req, res, next) => {
		passport.authenticate("apple", { session: false }, (err, user) => {
			if (err || !user) {
				req.user = null;
				req.oauthError = err;
				return AuthController.oauthCallback("apple")(req, res);
			}
			req.user = user;
			return AuthController.oauthCallback("apple")(req, res);
		})(req, res, next);
	}
);
