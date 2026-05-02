// src/Common/ServerAPI.tsx
import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios";

export type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export const API = {
  // API Base URL from environment variable (required)
  BaseUrl: import.meta.env.VITE_API_BASE_URL || "https://freelancepivot.com/api",
};

export const ServerAPI = {
  APIMethod: {
    GET: "GET" as ApiMethod,
    POST: "POST" as ApiMethod,
    PUT: "PUT" as ApiMethod,
    PATCH: "PATCH" as ApiMethod,
    DELETE: "DELETE" as ApiMethod,
  },
};

export const EndPoint = {
  // Auth
  register: "/auth/register",
  login: "/auth/login",

  // Personal info
  personalInfoCreate: "/personal-info/create",
  personalInfoUpdate: "/personal-info/update", // use /update/:user_id

  // Onboarding
  onboardingSkills: "/onboarding/skills",
  onboardingSocialProfile: "/onboarding/social-profile",
  onboardingSocialProfileSkip: "/onboarding/social-profile/skip",
  onboardingProfilePhoto: "/onboarding/profile-photo",
  onboardingProfilePhotoUpload: "/onboarding/profile-photo/upload",
  onboardingName: "/onboarding/name",
  onboardingProfileDetails: "/onboarding/profile-details",
  onboardingLanguages: "/onboarding/languages",
  onboardingDateOfBirth: "/onboarding/date-of-birth",
  onboardingEmailSendVerification: "/onboarding/email/send-verification",
  onboardingEmailVerify: "/onboarding/email/verify",
  onboardingEmailResend: "/onboarding/email/resend-verification",
  onboardingPaymentMethod: "/onboarding/payment-method",
  onboardingPaymentMethodSkip: "/onboarding/payment-method/skip",
  onboardingMembership: "/onboarding/membership",
  onboardingWorkExperience: "/onboarding/work-experience",
  onboardingWorkExperienceSkip: "/onboarding/work-experience/skip",
  onboardingReferences: "/onboarding/references",
  onboardingReferencesSkip: "/onboarding/references/skip",
  onboardingComplete: "/onboarding/complete",
  onboardingStatus: "/onboarding/status",

  // Client
  clientOnboarding: "/client/onboarding",
} as const;
