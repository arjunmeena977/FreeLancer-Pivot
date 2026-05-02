import jwt from "jsonwebtoken";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as FacebookStrategy } from "passport-facebook";
import AppleStrategy from "passport-apple";

function backendBaseUrl() {
  const url = process.env.BACKEND_PUBLIC_URL || process.env.BACKEND_URL;
  if (!url) {
    throw new Error('BACKEND_PUBLIC_URL or BACKEND_URL environment variable must be configured');
  }
  return url.replace(/\/$/, "");
}

export function configurePassport(passport) {
  // ============================
  // GOOGLE
  // ============================
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: `${backendBaseUrl()}/api/auth/google/callback`,
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile?.emails?.[0]?.value || null;
            const first_name = profile?.name?.givenName || null;
            const last_name = profile?.name?.familyName || null;
            const display_name = profile?.displayName || null;

            return done(null, {
              provider_user_id: profile?.id,
              email,
              first_name,
              last_name,
              display_name,
            });
          } catch (err) {
            return done(err);
          }
        }
      )
    );
  }

  // ============================
  // FACEBOOK
  // ============================
  if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
    passport.use(
      new FacebookStrategy(
        {
          clientID: process.env.FACEBOOK_APP_ID,
          clientSecret: process.env.FACEBOOK_APP_SECRET,
          callbackURL: `${backendBaseUrl()}/api/auth/facebook/callback`,
          profileFields: ["id", "displayName", "name", "emails"],
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile?.emails?.[0]?.value || null;
            const first_name = profile?.name?.givenName || null;
            const last_name = profile?.name?.familyName || null;
            const display_name = profile?.displayName || null;

            return done(null, {
              provider_user_id: profile?.id,
              email,
              first_name,
              last_name,
              display_name,
            });
          } catch (err) {
            return done(err);
          }
        }
      )
    );
  }

  // ============================
  // APPLE
  // ============================
  if (
    process.env.APPLE_CLIENT_ID &&
    process.env.APPLE_TEAM_ID &&
    process.env.APPLE_KEY_ID &&
    process.env.APPLE_PRIVATE_KEY
  ) {
    passport.use(
      new AppleStrategy(
        {
          clientID: process.env.APPLE_CLIENT_ID,
          teamID: process.env.APPLE_TEAM_ID,
          keyID: process.env.APPLE_KEY_ID,
          privateKeyString: process.env.APPLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
          callbackURL: `${backendBaseUrl()}/api/auth/apple/callback`,
          scope: ["name", "email"],
          passReqToCallback: true,
        },
        async (req, accessToken, refreshToken, idToken, profile, done) => {
          try {
            // passport-apple may provide profile inconsistently; rely on idToken.
            const decoded = jwt.decode(idToken) || {};
            const provider_user_id = decoded.sub;
            const email = decoded.email || null;

            // Apple returns user name only on the FIRST auth and only via form_post
            let first_name = null;
            let last_name = null;
            const userJson = req?.body?.user;
            if (userJson) {
              try {
                const parsed = typeof userJson === "string" ? JSON.parse(userJson) : userJson;
                first_name = parsed?.name?.firstName || null;
                last_name = parsed?.name?.lastName || null;
              } catch {
                // ignore
              }
            }

            const display_name = [first_name, last_name].filter(Boolean).join(" ") || null;

            return done(null, {
              provider_user_id,
              email,
              first_name,
              last_name,
              display_name,
            });
          } catch (err) {
            return done(err);
          }
        }
      )
    );
  }
}
