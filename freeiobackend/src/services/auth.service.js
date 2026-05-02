import { Account } from "../models/account.model.js";
import { Session } from "../models/session.model.js";
import { AccountRepo } from "../repositories/account.repo.js";
import { SessionRepo } from "../repositories/session.repo.js";
import { FreelancerProfileRepo } from "../repositories/freelancerProfile.repo.js";
import { ClientProfileRepo } from "../repositories/client-profile.repo.js";
import { SocialAccountRepo } from "../repositories/socialAccount.repo.js";
import { EmailService } from "./email.service.js";
import { pool } from "../config/db.js";
import { hash, compare } from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
const { sign } = jwt;

export class AuthService {
  //utils
  static #normalizeEmail(email) {
    if (!email) return null;
    return String(email).toLowerCase().trim();
  }

  static async #hashPassword(password) {
    const saltRounds = 10;
    return hash(password, saltRounds);
  }

  static async #verifyPassword(password, hashedPassword) {
    return compare(password, hashedPassword);
  }

  static async #generateAccessToken(user) {
    return sign(user, `${process.env.ACCESS_SECRET_KEY}`, {
      algorithm: "HS256",
      expiresIn: "2h", // Changed from 10m for easier development
    });
  }

  static async #generateRefreshToken(user) {
    return sign(user, `${process.env.REFRESH_SECRET_KEY}`, {
      algorithm: "HS256",
      expiresIn: "60m",
    });
  }

  static async #issueSessionForUser(userDto) {
    const userId = userDto.id || userDto.user_id;
    if (!userId) {
      throw new Error("Cannot issue session: missing user id");
    }

    const foundSession = await SessionRepo.findByUserId(userId);
    if (foundSession) {
      await SessionRepo.deleteAllByUserId(foundSession.user_id);
    }

    const accessToken = await this.#generateAccessToken(userDto);
    const refreshToken = await this.#generateRefreshToken(userDto);

    const session = await SessionRepo.create({
      user_id: userId,
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    return { user: userDto, session };
  }

  //register
  static async register(input) {

    // Hash password (fixed: input.user_password)
    const hashedPassword = await this.#hashPassword(input.user_password);

    // Create entity with new fields
    const entity = new Account({
      user_name: input.user_name,
      user_email: input.user_email,
      user_password: hashedPassword,
      first_name: input.first_name,
      last_name: input.last_name,
      agree_terms: input.agree_terms,
      user_type: input.user_type,
      admin_role: input.admin_role,
      is_age_confirmed: input.is_age_confirmed
    });

    // Insert record in DB
    const account = await AccountRepo.create(entity);
    console.log("[AuthService.register]:", account);

    // Convert to DTO
    const registeredUser = new Account({
      user_id: account.user_id,
      user_name: account.user_name,
      user_email: account.user_email,
      user_password: account.user_password,
      first_name: account.first_name,
      last_name: account.last_name,
      agree_terms: account.agree_terms,
      user_type: account.user_type,
      admin_role: account.admin_role,
      is_age_confirmed: account.is_age_confirmed
    }).toDTO();
    console.log(registeredUser);
    // Tokens
    const accessToken = await this.#generateAccessToken(registeredUser);
    const refreshToken = await this.#generateRefreshToken(registeredUser);

    // Store session
    const session = await SessionRepo.create({
      user_id: registeredUser.id,
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    // Auto-create profile based on user type
    try {
      if (input.user_type === 'freelancer') {
        // Check if profile already exists
        const existingProfile = await FreelancerProfileRepo.findByFreelancer(registeredUser.id);
        if (!existingProfile || !existingProfile.profile_id) {
          // Create basic freelancer profile with user info
          await FreelancerProfileRepo.create({
            freelancer_id: registeredUser.id,
            title: null,
            bio: null,
            hourly_rate: null,
            availability: 'available',
            profile_image: null,
            location: null,
            phone: null,
            website: null,
            linkedin_url: null,
            github_url: null,
            portfolio_url: null,
            years_of_experience: null
          });
          console.log("[AuthService.register]: Freelancer profile created");
        }
      } else if (input.user_type === 'client') {
        // Check if profile already exists
        const existingClientProfile = await ClientProfileRepo.findByClientId(registeredUser.id);
        if (!existingClientProfile) {
          // Create basic client profile
          await ClientProfileRepo.create({
            client_id: registeredUser.id,
            company_name: null,
            company_website: null,
            industry: null,
            company_size: null,
            description: null,
            location: null,
            founded_year: null
          });
          console.log("[AuthService.register]: Client profile created");
        }
      }
    } catch (profileError) {
      console.error("[AuthService.register]: Profile creation error:", profileError.message);
      // Continue even if profile creation fails
    }

    // Send welcome email based on user type
    try {
      if (input.user_type === 'freelancer') {
        await EmailService.sendWelcomeFreelancer(
          registeredUser.email,
          registeredUser.userName,
          registeredUser.firstName
        );
        console.log("[AuthService.register]: Welcome email sent to freelancer");
      } else if (input.user_type === 'client') {
        await EmailService.sendWelcomeClient(
          registeredUser.email,
          registeredUser.userName,
          registeredUser.firstName
        );
        console.log("[AuthService.register]: Welcome email sent to client");
      }
    } catch (emailError) {
      console.error("[AuthService.register]: Welcome email failed:", emailError.message);
      // Don't fail registration if email fails
    }

    return {
      user:  registeredUser,
      session: session,
    };
  }

  //login
  // static async login(account) {
  //   const foundAccount = await AccountRepo.findByEmail(account.email);
  //   if (!foundAccount) {
  //     throw new Error("Account not found");
  //   }
  //   const matched = await this.#verifyPassword(
  //     account.password,
  //     foundAccount.user_password
  //   );
  //   if (!matched) {
  //     throw new Error("Invalid email or password");
  //   }

  //   const foundSession = await SessionRepo.findByUserId(foundAccount.user_id);

  //   if (foundSession) {
  //     await SessionRepo.deleteAllByUserId(foundSession.user_id);
  //   }

  //   const loggedAccount = new Account({
  //     id: foundAccount.user_id,
  //     name: foundAccount.user_name,
  //     email: foundAccount.user_email,
  //     password: foundAccount.user_password,
  //   }).toDTO();

  //   const accessToken = await this.#generateAccessToken(loggedAccount);
  //   const refreshToken = await this.#generateRefreshToken(loggedAccount);

  //   const session = await SessionRepo.create({
  //     user_id: loggedAccount.id,
  //     access_token: accessToken,
  //     refresh_token: refreshToken,
  //   });

  //   return {
  //     user: loggedAccount,
  //     session: session,
  //   };
  // }

  static async login(account) {
    const foundAccount = await AccountRepo.findByEmail(this.#normalizeEmail(account.email));
    if (!foundAccount) {
      throw new Error("Account not found");
    }

    const matched = await this.#verifyPassword(
      account.password,
      foundAccount.user_password
    );

    if (!matched) {
      throw new Error("Invalid email or password");
    }

    const foundSession = await SessionRepo.findByUserId(foundAccount.user_id);
    if (foundSession) {
      await SessionRepo.deleteAllByUserId(foundSession.user_id);
    }

    const loggedAccount = new Account({
      user_id: foundAccount.user_id,
      user_name: foundAccount.user_name,
      user_email: foundAccount.user_email,
      user_password: foundAccount.user_password,
      first_name: foundAccount.first_name,
      last_name: foundAccount.last_name,
      agree_terms: foundAccount.agree_terms,
      user_type: foundAccount.user_type,
      admin_role: foundAccount.admin_role,
      is_age_confirmed: foundAccount.is_age_confirmed
    }).toDTO();

    const accessToken = await this.#generateAccessToken(loggedAccount);
    const refreshToken = await this.#generateRefreshToken(loggedAccount);

    const session = await SessionRepo.create({
      user_id: loggedAccount.id,
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    return {
      user: loggedAccount,
      session: session,
    };
  }

  // OAuth/social login (Google/Facebook/Apple)
  static async oauthLogin({
    provider,
    provider_user_id,
    email,
    display_name,
    first_name,
    last_name,
    user_type = "client",
  }) {
    if (!provider) throw new Error("provider is required");
    if (!provider_user_id) throw new Error("provider_user_id is required");

    const providerUserId = String(provider_user_id);
    const normalizedEmail = this.#normalizeEmail(email);

    // 1) If we already linked this provider account before, login that user.
    const existingLink = await SocialAccountRepo.findByProviderUserId(
      provider,
      providerUserId
    );
    if (existingLink) {
      const existingUser = await AccountRepo.findById(existingLink.user_id);
      if (!existingUser) {
        throw new Error("Linked account not found");
      }
      return this.#issueSessionForUser(existingUser);
    }

    // 2) Try to match by email (if provider gives one)
    let userDto = null;
    if (normalizedEmail) {
      const foundAccount = await AccountRepo.findByEmail(normalizedEmail);
      if (foundAccount) {
        userDto = new Account(foundAccount).toDTO();

        // Security: never allow OAuth email-match to log into admin accounts unless previously linked.
        if (userDto.user_type === "admin" || userDto.user_type === "subadmin") {
          throw new Error(
            "Social login is not enabled for admin accounts. Please use email/password login."
          );
        }
      }
    }

    // 3) If still not found, create a new internal account
    if (!userDto) {
      if (!normalizedEmail) {
        // Apple may omit email on subsequent logins; initial login should provide it.
        throw new Error("Email not provided by provider");
      }

      const safeFirstName =
        (first_name && String(first_name).trim()) ||
        (display_name && String(display_name).trim().split(" ")[0]) ||
        "User";
      const safeLastName =
        (last_name && String(last_name).trim()) ||
        (display_name && String(display_name).trim().split(" ").slice(1).join(" ")) ||
        "";
      const safeUserName =
        (display_name && String(display_name).trim()) ||
        `${safeFirstName}${safeLastName ? " " + safeLastName : ""}`.trim() ||
        normalizedEmail.split("@")[0];

      const randomPassword = crypto.randomBytes(24).toString("hex");

      // Reuse existing registration logic (hashing, session creation, auto-profile)
      const created = await this.register({
        user_name: safeUserName,
        user_email: normalizedEmail,
        user_password: randomPassword,
        first_name: safeFirstName,
        last_name: safeLastName || " ",
        agree_terms: true,
        user_type,
        admin_role: null,
        is_age_confirmed: true,
      });

      await SocialAccountRepo.upsertLink({
        user_id: created.user.id,
        provider,
        provider_user_id: providerUserId,
        provider_email: normalizedEmail,
      });

      return created;
    }

    // 4) Link provider -> existing internal user, then issue a fresh session
    await SocialAccountRepo.upsertLink({
      user_id: userDto.id,
      provider,
      provider_user_id: providerUserId,
      provider_email: normalizedEmail,
    });

    return this.#issueSessionForUser(userDto);
  }


  //logout
  static async switchAccountType({ userId, targetUserType }) {
    if (!userId) {
      throw new Error("User id is required");
    }

    const allowedTypes = ["client", "freelancer"];
    if (!allowedTypes.includes(targetUserType)) {
      throw new Error("Invalid user type. Allowed values: client, freelancer");
    }

    const existingUser = await AccountRepo.findById(userId);
    if (!existingUser) {
      throw new Error("Account not found");
    }

    if (!allowedTypes.includes(existingUser.user_type)) {
      throw new Error("Only client and freelancer accounts can switch account type");
    }

    const expectedTargetType = existingUser.user_type === "client" ? "freelancer" : "client";
    if (targetUserType !== expectedTargetType) {
      throw new Error(
        `Invalid switch direction. Allowed only: ${existingUser.user_type} -> ${expectedTargetType}`
      );
    }

    const updatedAccount = await AccountRepo.updateUserType(userId, targetUserType);
    if (!updatedAccount) {
      throw new Error("Failed to switch account type");
    }

    if (targetUserType === "freelancer") {
      await pool.query(
        `INSERT INTO freelancer_profiles (freelancer_id)
         VALUES ($1)
         ON CONFLICT (freelancer_id) DO NOTHING`,
        [userId]
      );
    }

    if (targetUserType === "client") {
      await pool.query(
        `INSERT INTO client_profiles (client_id)
         VALUES ($1)
         ON CONFLICT (client_id) DO NOTHING`,
        [userId]
      );
    }

    const switchedUser = new Account(updatedAccount).toDTO();
    const result = await this.#issueSessionForUser(switchedUser);

    return {
      ...result,
      previous_user_type: existingUser.user_type,
    };
  }

  static async logout(user_id) {
    return SessionRepo.deleteAllByUserId(user_id);
  }

  //refresh
  static async refreshTokens(user_id, refresh_token) {
    const foundSession = await SessionRepo.findByUserId(user_id);
    console.log("[AuthService.refhreshTokens.foundSession]: ", foundSession);
    if (!foundSession) {
      throw new Error(`Cannot find session by user id: ${user_id}`);
    }
    if (refresh_token !== foundSession.refresh_token) {
      throw new Error("Invalid refresh_token");
    }
    const decodedAccessToken = jwt.decode(foundSession.access_token);
    if (decodedAccessToken.exp > Math.floor(Date.now() / 1000)) {
      throw new Error("Your token is still valid");
    }
    console.log("[AuthService.refreshTokens]: ", refresh_token);
    try {
      jwt.verify(refresh_token, "" + process.env.REFRESH_SECRET_KEY, {
        algorithms: ["HS256"],
      });
    } catch (error) {
      throw new Error("Invalid refresh token");
    }

    const session = new Session({
      id: foundSession.session_id,
      user_id: foundSession.user_id,
      access_token: foundSession.access_token,
      refresh_token: foundSession.refresh_token,
    }).toDTO();

    const newAccessToken = await this.#generateAccessToken(session);
    const newRefreshToken = await this.#generateRefreshToken(session);

    const updatedSession = await SessionRepo.updateTokens({
      user_id: user_id,
      access_token: newAccessToken,
      refresh_token: newRefreshToken,
    });

    return updatedSession;
  }

  //update
  static async update(account) {
    const hashedPassword = await this.#hashPassword(account.user_password);

    const entity = new Account({
      id: account.user_id,
      name: account.user_name,
      email: account.user_email,
      password: hashedPassword,
    });
    console.log(entity);
    const updatedAccount = await AccountRepo.updateAccount(entity);
    return new Account({
      id: updatedAccount.user_id,
      name: updatedAccount.user_name,
      email: updatedAccount.user_email,
      password: updatedAccount.user_password,
    }).toDTO();
  }
}
