import { AuthService } from "../services/auth.service.js";
import { AccountRepo } from "../repositories/account.repo.js";
import { SubscriptionService } from "../services/freelancer.service.js";
import jwt from "jsonwebtoken";

export class AuthController {
  static #encodeState(payload) {
    const json = JSON.stringify(payload || {});
    return Buffer.from(json, "utf8").toString("base64url");
  }

  static #decodeState(state) {
    if (!state) return {};
    try {
      const json = Buffer.from(String(state), "base64url").toString("utf8");
      return JSON.parse(json);
    } catch {
      return {};
    }
  }

  static buildOAuthState(req) {
    const redirect = req.query.redirect;
    const remember = req.query.remember === "1" || req.query.remember === "true";
    const user_type = req.query.user_type;
    return this.#encodeState({ redirect, remember, user_type });
  }

  static oauthCallback(provider) {
    return async (req, res) => {
      try {
        // state may come back as query (GET callbacks) or body (Apple form_post)
        const stateRaw = req.query.state || req.body?.state;
        const state = this.#decodeState(stateRaw);

        const frontendRedirect =
          state.redirect ||
          (process.env.FRONTEND_URL
            ? `${process.env.FRONTEND_URL.replace(/\/$/, "")}/social-callback`
            : "/social-callback");

        const desiredUserType =
          state.user_type && typeof state.user_type === "string"
            ? state.user_type
            : "client";

        if (!req.user) {
          throw new Error(
            req.oauthError?.message || "OAuth authentication failed"
          );
        }

        const session = await AuthService.oauthLogin({
          provider,
          provider_user_id: req.user?.provider_user_id,
          email: req.user?.email,
          display_name: req.user?.display_name,
          first_name: req.user?.first_name,
          last_name: req.user?.last_name,
          user_type: desiredUserType,
        });

        let url;
        if (/^https?:\/\//i.test(frontendRedirect)) {
          url = new URL(frontendRedirect);
        } else {
          if (!process.env.FRONTEND_URL) {
            return res
              .status(500)
              .json({ error: "FRONTEND_URL is required for OAuth redirect" });
          }
          url = new URL(
            frontendRedirect,
            process.env.FRONTEND_URL.replace(/\/$/, "") + "/"
          );
        }
        url.searchParams.set("access_token", session.session.access_token);
        url.searchParams.set("refresh_token", session.session.refresh_token);
        url.searchParams.set("remember", state.remember ? "1" : "0");

        return res.redirect(url.toString());
      } catch (error) {
        const stateRaw = req.query.state || req.body?.state;
        const state = this.#decodeState(stateRaw);
        const frontendRedirect =
          state.redirect ||
          (process.env.FRONTEND_URL
            ? `${process.env.FRONTEND_URL.replace(/\/$/, "")}/social-callback`
            : "/social-callback");

        let url;
        if (/^https?:\/\//i.test(frontendRedirect)) {
          url = new URL(frontendRedirect);
        } else {
          if (!process.env.FRONTEND_URL) {
            return res
              .status(500)
              .json({ error: "FRONTEND_URL is required for OAuth redirect" });
          }
          url = new URL(
            frontendRedirect,
            process.env.FRONTEND_URL.replace(/\/$/, "") + "/"
          );
        }
        url.searchParams.set("error", error.message || "OAuth login failed");
        return res.redirect(url.toString());
      }
    };
  }

  static async me(req, res) {
    try {
      const userId = req.user?.user_id || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const user = await AccountRepo.findById(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.status(200).json({ user });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

static async createAccount(req, res) {
  try {
    const {
      user_name,
      user_email,
      user_password,
      first_name,
      last_name,
      agree_terms,
      user_type,
      admin_role,
      is_age_confirmed
    } = req.body;

    // ============================
    // REQUIRED FIELD VALIDATION
    // (EMPTY STRING + NULL + UNDEFINED)
    // ============================
    if (
      !user_name || user_name.trim() === "" ||
      !user_email || user_email.trim() === "" ||
      !user_password || user_password.trim() === "" ||
      !first_name || first_name.trim() === "" ||
      !last_name || last_name.trim() === "" ||
      agree_terms === undefined ||
      !user_type || user_type.trim() === "" ||
      is_age_confirmed === undefined
    ) {
      return res.status(400).json({
        error: "All fields are required.",
        missing: {
          user_name: !user_name || user_name.trim() === "",
          user_email: !user_email || user_email.trim() === "",
          user_password: !user_password || user_password.trim() === "",
          first_name: !first_name || first_name.trim() === "",
          last_name: !last_name || last_name.trim() === "",
          agree_terms: agree_terms === undefined,
          user_type: !user_type || user_type.trim() === "",
          is_age_confirmed: is_age_confirmed === undefined
        }
      });
    }

    // ============================
    // USER TYPE VALIDATION
    // ============================
    const allowedTypes = ['client', 'freelancer', 'admin', 'subadmin'];
    if (!allowedTypes.includes(user_type)) {
      return res.status(400).json({
        error: "Invalid user_type. Must be one of: client, freelancer, admin, subadmin"
      });
    }
    
    // ============================
    // ADMIN ROLE VALIDATION
    // Important: admin_role is ONLY required when user_type is 'admin' or 'subadmin'
    // For client/freelancer: admin_role must be NULL or undefined
    // ============================
    if (user_type === 'admin' || user_type === 'subadmin') {
      // Admin users MUST have admin_role
      const allowedAdminRoles = ['super_admin', 'finance_admin', 'support_admin', 'marketing_admin', 'content_admin'];
      if (!admin_role || !allowedAdminRoles.includes(admin_role)) {
        return res.status(400).json({
          error: "Valid admin_role is required for admin accounts. Must be one of: super_admin, finance_admin, support_admin, marketing_admin, content_admin",
          hint: "Provide both user_type='admin' AND admin_role='super_admin' (or other role)"
        });
      }
    } else {
      // Non-admin users should NOT have admin_role
      if (admin_role) {
        return res.status(400).json({
          error: "admin_role should only be provided for admin accounts",
          hint: "For client/freelancer, omit admin_role field or set it to null"
        });
      }
    }
    
    // For frontend registration, only allow client and freelancer
    // (admin and subadmin should be created directly in database or via admin API)
    if ((user_type === 'admin' || user_type === 'subadmin') && req.body.from_frontend !== false) {
      return res.status(403).json({
        error: "Admin and subadmin accounts cannot be created through public registration"
      });
    }

    // ============================
    // CREATE ACCOUNT
    // ============================
    const account = await AuthService.register({
      user_name,
      user_email,
      user_password,
      first_name,
      last_name,
      agree_terms,
      user_type,
      admin_role,
      is_age_confirmed
    });

    console.log("[AuthController.createAccount]: successfully created account: ", account);

    // Auto-provision Free subscription for freelancers
    if (user_type === 'freelancer' && account?.user?.user_id) {
      try {
        await SubscriptionService.provisionFreePlan(account.user.user_id);
      } catch (subErr) {
        console.error("[AuthController.createAccount] Free plan provisioning failed:", subErr.message);
      }
    }

    return res.status(200).json(account);

  } catch (error) {
    console.error("[AuthController.createAccount]:", error);
    return res.status(500).json({ error: error.message });
  }
}



  static async login(req, res) {
    try {
      const session = await AuthService.login({
        email: req.body.user_email,
        password: req.body.user_password,
      });
      
      // Response contains:
      // - user.user_type: Main category (client, freelancer, admin)
      // - user.admin_role: Sub-category (only present if user_type is 'admin')
      // Frontend should check:
      //   1. First check user.user_type
      //   2. If user_type === 'admin', then check user.admin_role for specific dashboard
      console.log("[AuthController.login]: successfully logged in: ", session);
      return res.status(200).json(session);
    } catch (error) {
      console.error("[AuthController.login]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async switchAccountType(req, res) {
    try {
      const userId = req.user?.user_id || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const targetUserType = String(req.body?.user_type || "").trim();
      if (!targetUserType) {
        return res.status(400).json({ error: "user_type is required" });
      }

      const result = await AuthService.switchAccountType({
        userId,
        targetUserType,
      });

      return res.status(200).json(result);
    } catch (error) {
      console.error("[AuthController.switchAccountType]:", error);
      let status = 500;
      if (error.message?.includes("required") || error.message?.includes("Invalid user type")) {
        status = 400;
      } else if (error.message?.includes("Invalid switch direction")) {
        status = 400;
      } else if (error.message?.includes("Unauthorized")) {
        status = 401;
      } else if (error.message?.includes("not found")) {
        status = 404;
      } else if (error.message?.includes("can switch")) {
        status = 403;
      }
      return res.status(status).json({ error: error.message });
    }
  }

  static async logout(req, res) {
    try {
      const result = await AuthService.logout(req.body.user_id);
      console.log("[AuthController.logout]: successfully logged out: ", result);
      return res.status(200).json(result);
    } catch (error) {
      console.error("[AuthController.logout]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async refreshTokens(req, res) {
    try {
      const refresh_token = req.body.refresh_token;
      if (!refresh_token) {
        return res.status(400).json({ error: "refresh_token is required" });
      }

      // Backward compatible:
      // - old clients send { user_id, refresh_token }
      // - current frontend sends { refresh_token }
      let user_id = req.body.user_id;
      if (!user_id) {
        const decoded = jwt.decode(refresh_token);
        user_id = decoded?.user_id || decoded?.id;
      }

      const result = await AuthService.refreshTokens(user_id, refresh_token);
      console.log("[AuthController.refreshTokens]: successfully refreshed: ", result);
      return res.status(200).json(result);
    } catch (error) {
      console.error("[AuthController.refreshTokens]:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}
