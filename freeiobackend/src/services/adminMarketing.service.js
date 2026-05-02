import { MarketingCampaignRepo } from "../repositories/marketingCampaign.repo.js";
import { MarketingNewsletterRepo } from "../repositories/marketingNewsletter.repo.js";
import { MarketingBannerRepo } from "../repositories/marketingBanner.repo.js";
import { AccountRepo } from "../repositories/account.repo.js";
import { EmailService } from "./email.service.js";
import { NotificationService } from "./notification.service.js";
import { pool } from "../config/db.js";
import { SeoRepo } from "../repositories/seo.repo.js";
import {
  buildMetaDescription,
  buildMetaTitle,
  buildWebPageSchema,
  generateUniqueSlug,
} from "../utils/seo.util.js";

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (Number.isNaN(num)) return null;
  return num;
}

function toCampaignDTO(row) {
  if (!row) return null;
  return {
    id: row.campaign_id,
    name: row.name,
    campaignType: row.campaign_type || "bulk_email",
    channel: row.channel || "email",
    audienceType: row.audience_type || "all_users",
    subject: row.subject,
    recipients: Number(row.recipients || 0),
    openRate: row.open_rate !== null ? Number(row.open_rate) : null,
    clickRate: row.click_rate !== null ? Number(row.click_rate) : null,
    status: row.status,
    sendTime: row.send_time || "N/A",
    emailBody: row.email_body || "",
    previewText: row.preview_text || "",
    couponCode: row.coupon_code || "",
    couponDiscountType: row.coupon_discount_type || null,
    couponDiscountValue: row.coupon_discount_value !== null ? Number(row.coupon_discount_value) : null,
    couponDescription: row.coupon_description || "",
    ctaText: row.cta_text || "",
    ctaUrl: row.cta_url || "",
    pushTitle: row.push_title || "",
    pushMessage: row.push_message || "",
    oneSignalSegments: Array.isArray(row.onesignal_segments) ? row.onesignal_segments : ["Subscribed Users"],
    sentCount: Number(row.sent_count || 0),
    pushSuccessCount: Number(row.push_success_count || 0),
    lastRunAt: row.last_run_at || null,
  };
}

function toNewsletterDTO(row) {
  if (!row) return null;
  return {
    id: row.newsletter_id,
    title: row.title,
    subject: row.subject,
    audience: row.audience,
    sendTime: row.send_time || "N/A",
    openRate: row.open_rate !== null ? Number(row.open_rate) : null,
    clickRate: row.click_rate !== null ? Number(row.click_rate) : null,
    status: row.status,
  };
}

function toBannerDTO(row) {
  if (!row) return null;
  return {
    id: row.banner_id,
    title: row.title,
    offerType: row.offer_type || "general_offer",
    targetPlan: row.target_plan || "",
    headline: row.headline || row.title,
    subheadline: row.subheadline || "",
    placement: row.placement,
    imageUrl: row.image_url,
    ctaText: row.cta_text || "",
    ctaUrl: row.cta_url || "",
    audienceType: row.audience_type || "all_users",
    backgroundTheme: row.background_theme || "primary",
    startsAt: row.starts_at || null,
    endsAt: row.ends_at || null,
    isUpgradeOffer: Boolean(row.is_upgrade_offer),
    impressions: row.impressions !== null ? Number(row.impressions) : null,
    clicks: row.clicks !== null ? Number(row.clicks) : null,
    status: row.status,
    duration: row.duration || "N/A",
  };
}

function normalizeCampaignType(value) {
  const allowed = ["bulk_email", "coupon_campaign", "onesignal_push", "multi_channel"];
  return allowed.includes(value) ? value : "bulk_email";
}

function normalizeChannel(value) {
  const allowed = ["email", "push", "multi_channel"];
  return allowed.includes(value) ? value : "email";
}

function normalizeAudience(value) {
  const allowed = ["all_users", "freelancers", "clients", "admins", "custom_emails"];
  return allowed.includes(value) ? value : "all_users";
}

function parseSegments(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string") {
    const parsed = value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    return parsed.length > 0 ? parsed : ["Subscribed Users"];
  }

  return ["Subscribed Users"];
}

function parseCustomRecipients(raw) {
  if (!raw) return [];
  return String(raw)
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean)
    .map((email) => ({ user_id: null, user_email: email, user_name: email, first_name: "" }));
}

function baseFrontendUrl() {
  return String(process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "");
}

function ensureObject(value) {
  if (!value) return null;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch (error) {
    throw httpError(400, "schemaJson must be valid JSON");
  }
}

function seoEntityConfig(entityType) {
  const config = {
    blog: {
      table: "content_blog_posts",
      idField: "post_id",
      titleField: "title",
      descriptionField: "content",
      pathPrefix: "/blog-single",
      schemaType: "BlogPosting",
      statusField: "status",
    },
    cms: {
      table: "content_cms_pages",
      idField: "page_id",
      titleField: "name",
      descriptionField: "content",
      pathPrefix: "/pages",
      schemaType: "WebPage",
      statusField: "status",
    },
    project: {
      table: "projects",
      idField: "project_id",
      titleField: "title",
      descriptionField: "description",
      pathPrefix: "/project-single",
      schemaType: "Article",
      statusField: "status",
    },
    profile: {
      table: "freelancer_profiles",
      idField: "freelancer_id",
      titleField: "title",
      descriptionField: "bio",
      pathPrefix: "/freelancers",
      schemaType: "ProfilePage",
      statusField: null,
    },
  };

  return config[entityType] || null;
}

function toSeoSettingsDTO(row) {
  if (!row) {
    return {
      siteTitle: "Freeio",
      defaultMetaDescription: "Find projects, hire freelancers, and grow your business on Freeio.",
      defaultSchemaJson: null,
      robotsTxt: "User-agent: *\nAllow: /",
      sitemapEnabled: true,
      robotsEnabled: true,
      updatedAt: null,
    };
  }

  return {
    siteTitle: row.site_title,
    defaultMetaDescription: row.default_meta_description,
    defaultSchemaJson: row.default_schema_json,
    robotsTxt: row.robots_txt,
    sitemapEnabled: row.sitemap_enabled,
    robotsEnabled: row.robots_enabled,
    updatedAt: row.updated_at,
  };
}

function toSeoContentDTO(row) {
  if (!row) return null;
  return {
    entityType: row.entity_type,
    entityId: row.entity_id,
    title: row.title,
    slug: row.slug,
    status: row.status,
    metaTitle: row.meta_title,
    metaDescription: row.meta_description,
    updatedAt: row.updated_at,
    publicUrl: row.slug ? `${baseFrontendUrl()}${row.path_prefix}/${row.slug}` : null,
  };
}

export class AdminMarketingService {
  static async getCampaigns() {
    const rows = await MarketingCampaignRepo.findAll();
    return rows.map(toCampaignDTO);
  }

  static async createCampaign(input, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const name = String(input?.name || "").trim();
    const subject = String(input?.subject || "").trim();
    const recipients = toNumber(input?.recipients);
    const openRate = toNumber(input?.openRate);
    const clickRate = toNumber(input?.clickRate);
    const status = input?.status || "Draft";
    const sendTime = input?.sendTime ? String(input.sendTime).trim() : null;
    const campaignType = normalizeCampaignType(input?.campaignType);
    const channel = normalizeChannel(input?.channel);
    const audienceType = normalizeAudience(input?.audienceType);
    const emailBody = String(input?.emailBody || "").trim();
    const previewText = input?.previewText ? String(input.previewText).trim() : null;
    const couponCode = input?.couponCode ? String(input.couponCode).trim().toUpperCase() : null;
    const couponDiscountType = input?.couponDiscountType ? String(input.couponDiscountType).trim() : null;
    const couponDiscountValue = toNumber(input?.couponDiscountValue);
    const couponDescription = input?.couponDescription ? String(input.couponDescription).trim() : null;
    const ctaText = input?.ctaText ? String(input.ctaText).trim() : null;
    const ctaUrl = input?.ctaUrl ? String(input.ctaUrl).trim() : null;
    const pushTitle = input?.pushTitle ? String(input.pushTitle).trim() : null;
    const pushMessage = input?.pushMessage ? String(input.pushMessage).trim() : null;
    const oneSignalSegments = parseSegments(input?.oneSignalSegments);

    if (!name) throw httpError(400, "Campaign name is required");
    if (!subject) throw httpError(400, "Subject is required");
    if (recipients === null || recipients <= 0) {
      throw httpError(400, "Recipients must be greater than 0");
    }
    if (openRate !== null && (openRate < 0 || openRate > 100)) {
      throw httpError(400, "Open rate must be between 0 and 100");
    }
    if (clickRate !== null && (clickRate < 0 || clickRate > 100)) {
      throw httpError(400, "Click rate must be between 0 and 100");
    }
    if (campaignType === "coupon_campaign" && !couponCode) {
      throw httpError(400, "Coupon code is required for coupon campaigns");
    }
    if ((channel === "email" || channel === "multi_channel") && !emailBody) {
      throw httpError(400, "Email body is required for email campaigns");
    }
    if ((channel === "push" || channel === "multi_channel") && !pushMessage) {
      throw httpError(400, "Push message is required for push campaigns");
    }

    const row = await MarketingCampaignRepo.create({
      name,
      subject,
      recipients,
      open_rate: openRate,
      click_rate: clickRate,
      status,
      send_time: sendTime,
      created_by: userId,
      campaign_type: campaignType,
      channel,
      audience_type: audienceType,
      email_body: emailBody,
      preview_text: previewText,
      coupon_code: couponCode,
      coupon_discount_type: couponDiscountType,
      coupon_discount_value: couponDiscountValue,
      coupon_description: couponDescription,
      cta_text: ctaText,
      cta_url: ctaUrl,
      push_title: pushTitle,
      push_message: pushMessage,
      onesignal_segments: oneSignalSegments,
    });

    return toCampaignDTO(row);
  }

  static async updateCampaign(campaignId, input) {
    if (!campaignId) throw httpError(400, "campaignId is required");

    const updates = {};
    if (input?.name !== undefined) updates.name = String(input.name).trim();
    if (input?.subject !== undefined) updates.subject = String(input.subject).trim();
    if (input?.recipients !== undefined) updates.recipients = toNumber(input.recipients);
    if (input?.openRate !== undefined) updates.open_rate = toNumber(input.openRate);
    if (input?.clickRate !== undefined) updates.click_rate = toNumber(input.clickRate);
    if (input?.status !== undefined) updates.status = input.status;
    if (input?.sendTime !== undefined) updates.send_time = input.sendTime ? String(input.sendTime).trim() : null;
    if (input?.campaignType !== undefined) updates.campaign_type = normalizeCampaignType(input.campaignType);
    if (input?.channel !== undefined) updates.channel = normalizeChannel(input.channel);
    if (input?.audienceType !== undefined) updates.audience_type = normalizeAudience(input.audienceType);
    if (input?.emailBody !== undefined) updates.email_body = input.emailBody ? String(input.emailBody).trim() : null;
    if (input?.previewText !== undefined) updates.preview_text = input.previewText ? String(input.previewText).trim() : null;
    if (input?.couponCode !== undefined) updates.coupon_code = input.couponCode ? String(input.couponCode).trim().toUpperCase() : null;
    if (input?.couponDiscountType !== undefined) updates.coupon_discount_type = input.couponDiscountType || null;
    if (input?.couponDiscountValue !== undefined) updates.coupon_discount_value = toNumber(input.couponDiscountValue);
    if (input?.couponDescription !== undefined) updates.coupon_description = input.couponDescription ? String(input.couponDescription).trim() : null;
    if (input?.ctaText !== undefined) updates.cta_text = input.ctaText ? String(input.ctaText).trim() : null;
    if (input?.ctaUrl !== undefined) updates.cta_url = input.ctaUrl ? String(input.ctaUrl).trim() : null;
    if (input?.pushTitle !== undefined) updates.push_title = input.pushTitle ? String(input.pushTitle).trim() : null;
    if (input?.pushMessage !== undefined) updates.push_message = input.pushMessage ? String(input.pushMessage).trim() : null;
    if (input?.oneSignalSegments !== undefined) updates.onesignal_segments = parseSegments(input.oneSignalSegments);

    const row = await MarketingCampaignRepo.update(campaignId, updates);
    if (!row) throw httpError(404, "Campaign not found or no updates");
    return toCampaignDTO(row);
  }

  static async executeCampaign(campaignId, input = {}) {
    if (!campaignId) throw httpError(400, "campaignId is required");

    const campaign = await MarketingCampaignRepo.findById(campaignId);
    if (!campaign) throw httpError(404, "Campaign not found");

    const audienceType = normalizeAudience(input.audienceType || campaign.audience_type);
    const recipients = audienceType === "custom_emails"
      ? parseCustomRecipients(input.customEmails || "")
      : await AccountRepo.findRecipientsByAudience(audienceType);

    if (!recipients.length) {
      throw httpError(400, "No recipients found for the selected audience");
    }

    const channel = normalizeChannel(campaign.channel);
    let emailResults = [];
    let pushSummary = {
      pushResult: {
        success: false,
        skipped: true,
        reason: "Push not requested",
      },
      inAppResults: [],
    };

    if (channel === "email" || channel === "multi_channel") {
      emailResults = await EmailService.sendMarketingBroadcast(recipients, {
        subject: campaign.subject,
        title: campaign.name,
        body: campaign.email_body,
        previewText: campaign.preview_text,
        couponCode: campaign.coupon_code,
        couponDescription: campaign.coupon_description,
        couponDiscountType: campaign.coupon_discount_type,
        couponDiscountValue: campaign.coupon_discount_value,
        ctaText: campaign.cta_text,
        ctaUrl: campaign.cta_url,
      });
    }

    if (channel === "push" || channel === "multi_channel") {
      pushSummary = await NotificationService.sendMarketingPushNotification({
        title: campaign.push_title || campaign.subject,
        message: campaign.push_message || campaign.preview_text || campaign.subject,
        url: campaign.cta_url || process.env.FRONTEND_URL || undefined,
        segments: parseSegments(input.oneSignalSegments || campaign.onesignal_segments),
        referenceId: campaign.campaign_id,
        userIds: recipients.map((recipient) => recipient.user_id).filter(Boolean),
      });
    }

    const sentCount = emailResults.filter((item) => item.success).length;
    const pushSuccessCount = Number(pushSummary?.pushResult?.recipients || 0);

    const updated = await MarketingCampaignRepo.update(campaignId, {
      recipients: recipients.length,
      sent_count: sentCount,
      push_success_count: pushSuccessCount,
      status: "Sent",
      last_run_at: new Date(),
    });

    return {
      campaign: toCampaignDTO(updated || campaign),
      summary: {
        audienceType,
        resolvedRecipients: recipients.length,
        emailSent: sentCount,
        pushRecipients: pushSuccessCount,
        pushSkipped: Boolean(pushSummary?.pushResult?.skipped),
        pushReason: pushSummary?.pushResult?.reason || null,
      },
    };
  }

  static async getNewsletters() {
    const rows = await MarketingNewsletterRepo.findAll();
    return rows.map(toNewsletterDTO);
  }

  static async createNewsletter(input, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const title = String(input?.title || "").trim();
    const subject = String(input?.subject || "").trim();
    const audience = String(input?.audience || "").trim();
    const sendTime = input?.sendTime ? String(input.sendTime).trim() : null;
    const openRate = toNumber(input?.openRate);
    const clickRate = toNumber(input?.clickRate);
    const status = input?.status || "Draft";

    if (!title) throw httpError(400, "Title is required");
    if (!subject) throw httpError(400, "Subject is required");
    if (!audience) throw httpError(400, "Audience is required");
    if (openRate !== null && (openRate < 0 || openRate > 100)) {
      throw httpError(400, "Open rate must be between 0 and 100");
    }
    if (clickRate !== null && (clickRate < 0 || clickRate > 100)) {
      throw httpError(400, "Click rate must be between 0 and 100");
    }

    const row = await MarketingNewsletterRepo.create({
      title,
      subject,
      audience,
      send_time: sendTime,
      open_rate: openRate,
      click_rate: clickRate,
      status,
      created_by: userId,
    });

    return toNewsletterDTO(row);
  }

  static async updateNewsletter(newsletterId, input) {
    if (!newsletterId) throw httpError(400, "newsletterId is required");

    const updates = {};
    if (input?.title !== undefined) updates.title = String(input.title).trim();
    if (input?.subject !== undefined) updates.subject = String(input.subject).trim();
    if (input?.audience !== undefined) updates.audience = String(input.audience).trim();
    if (input?.sendTime !== undefined) updates.send_time = input.sendTime ? String(input.sendTime).trim() : null;
    if (input?.openRate !== undefined) updates.open_rate = toNumber(input.openRate);
    if (input?.clickRate !== undefined) updates.click_rate = toNumber(input.clickRate);
    if (input?.status !== undefined) updates.status = input.status;

    const row = await MarketingNewsletterRepo.update(newsletterId, updates);
    if (!row) throw httpError(404, "Newsletter not found or no updates");
    return toNewsletterDTO(row);
  }

  static async getBanners() {
    const rows = await MarketingBannerRepo.findAll();
    return rows.map(toBannerDTO);
  }

  static async createBanner(input, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const title = String(input?.title || "").trim();
    const placement = String(input?.placement || "").trim();
    const imageUrl = String(input?.imageUrl || "").trim();
    const impressions = toNumber(input?.impressions);
    const clicks = toNumber(input?.clicks);
    const status = input?.status || "Draft";
    const duration = input?.duration ? String(input.duration).trim() : null;
    const offerType = input?.offerType ? String(input.offerType).trim() : "general_offer";
    const targetPlan = input?.targetPlan ? String(input.targetPlan).trim() : null;
    const headline = input?.headline ? String(input.headline).trim() : title;
    const subheadline = input?.subheadline ? String(input.subheadline).trim() : null;
    const ctaText = input?.ctaText ? String(input.ctaText).trim() : "Upgrade Now";
    const ctaUrl = input?.ctaUrl ? String(input.ctaUrl).trim() : "/pricing";
    const audienceType = normalizeAudience(input?.audienceType);
    const backgroundTheme = input?.backgroundTheme ? String(input.backgroundTheme).trim() : "primary";
    const startsAt = input?.startsAt ? String(input.startsAt).trim() : null;
    const endsAt = input?.endsAt ? String(input.endsAt).trim() : null;
    const isUpgradeOffer = Boolean(input?.isUpgradeOffer || offerType === "upgrade_offer");

    if (!title) throw httpError(400, "Title is required");
    if (!placement) throw httpError(400, "Placement is required");
    if (!imageUrl) throw httpError(400, "Image URL is required");
    if (impressions !== null && impressions < 0) {
      throw httpError(400, "Impressions must be 0 or greater");
    }
    if (clicks !== null && clicks < 0) {
      throw httpError(400, "Clicks must be 0 or greater");
    }

    const row = await MarketingBannerRepo.create({
      title,
      placement,
      image_url: imageUrl,
      impressions,
      clicks,
      status,
      duration,
      created_by: userId,
      offer_type: offerType,
      target_plan: targetPlan,
      headline,
      subheadline: subheadline,
      cta_text: ctaText,
      cta_url: ctaUrl,
      audience_type: audienceType,
      background_theme: backgroundTheme,
      starts_at: startsAt,
      ends_at: endsAt,
      is_upgrade_offer: isUpgradeOffer,
    });

    return toBannerDTO(row);
  }

  static async updateBanner(bannerId, input) {
    if (!bannerId) throw httpError(400, "bannerId is required");

    const updates = {};
    if (input?.title !== undefined) updates.title = String(input.title).trim();
    if (input?.placement !== undefined) updates.placement = String(input.placement).trim();
    if (input?.imageUrl !== undefined) updates.image_url = String(input.imageUrl).trim();
    if (input?.impressions !== undefined) updates.impressions = toNumber(input.impressions);
    if (input?.clicks !== undefined) updates.clicks = toNumber(input.clicks);
    if (input?.status !== undefined) updates.status = input.status;
    if (input?.duration !== undefined) updates.duration = input.duration ? String(input.duration).trim() : null;
    if (input?.offerType !== undefined) updates.offer_type = input.offerType ? String(input.offerType).trim() : "general_offer";
    if (input?.targetPlan !== undefined) updates.target_plan = input.targetPlan ? String(input.targetPlan).trim() : null;
    if (input?.headline !== undefined) updates.headline = input.headline ? String(input.headline).trim() : null;
    if (input?.subheadline !== undefined) updates.subheadline = input.subheadline ? String(input.subheadline).trim() : null;
    if (input?.ctaText !== undefined) updates.cta_text = input.ctaText ? String(input.ctaText).trim() : null;
    if (input?.ctaUrl !== undefined) updates.cta_url = input.ctaUrl ? String(input.ctaUrl).trim() : null;
    if (input?.audienceType !== undefined) updates.audience_type = normalizeAudience(input.audienceType);
    if (input?.backgroundTheme !== undefined) updates.background_theme = input.backgroundTheme ? String(input.backgroundTheme).trim() : null;
    if (input?.startsAt !== undefined) updates.starts_at = input.startsAt ? String(input.startsAt).trim() : null;
    if (input?.endsAt !== undefined) updates.ends_at = input.endsAt ? String(input.endsAt).trim() : null;
    if (input?.isUpgradeOffer !== undefined) updates.is_upgrade_offer = Boolean(input.isUpgradeOffer);

    const row = await MarketingBannerRepo.update(bannerId, updates);
    if (!row) throw httpError(404, "Banner not found or no updates");
    return toBannerDTO(row);
  }

  static async getSeoSettings() {
    const settings = await SeoRepo.getSettings();
    return toSeoSettingsDTO(settings);
  }

  static async updateSeoSettings(input, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const updates = {
      site_title: input?.siteTitle !== undefined ? String(input.siteTitle || "").trim() || "Freeio" : undefined,
      default_meta_description:
        input?.defaultMetaDescription !== undefined
          ? buildMetaDescription(input.defaultMetaDescription)
          : undefined,
      default_schema_json: input?.defaultSchemaJson !== undefined ? ensureObject(input.defaultSchemaJson) : undefined,
      robots_txt: input?.robotsTxt !== undefined ? String(input.robotsTxt || "").trim() : undefined,
      sitemap_enabled: input?.sitemapEnabled !== undefined ? Boolean(input.sitemapEnabled) : undefined,
      robots_enabled: input?.robotsEnabled !== undefined ? Boolean(input.robotsEnabled) : undefined,
      updated_by: userId,
    };

    const settings = await SeoRepo.updateSettings(updates);
    return toSeoSettingsDTO(settings);
  }

  static async getSeoContent() {
    const result = await pool.query(
      `SELECT 'blog' AS entity_type, post_id AS entity_id, title, slug, status, meta_title, meta_description, updated_at, '/blog-single' AS path_prefix
       FROM content_blog_posts
       UNION ALL
       SELECT 'cms' AS entity_type, page_id AS entity_id, name AS title, slug, status, meta_title, meta_description, updated_at, '/pages' AS path_prefix
       FROM content_cms_pages
       UNION ALL
       SELECT 'project' AS entity_type, project_id AS entity_id, title, slug, status, meta_title, meta_description, updated_at, '/project-single' AS path_prefix
       FROM projects
       UNION ALL
       SELECT 'profile' AS entity_type, freelancer_id AS entity_id, title, slug, 'Published' AS status, meta_title, meta_description, updated_at, '/freelancers' AS path_prefix
       FROM freelancer_profiles
       ORDER BY updated_at DESC NULLS LAST`
    );

    const items = result.rows.map(toSeoContentDTO);
    const stats = {
      totalEntries: items.length,
      missingSlugs: items.filter((item) => !item.slug).length,
      missingMetaDescriptions: items.filter((item) => !item.metaDescription).length,
      publishedEntries: items.filter((item) => String(item.status || "").toLowerCase() === "published" || String(item.status || "").toLowerCase() === "open").length,
    };

    return { items, stats };
  }

  static async generateSeoSlugPreview(entityType, value) {
    if (!value) throw httpError(400, "value is required");
    const config = seoEntityConfig(entityType);
    if (!config) throw httpError(400, "Invalid entityType");

    const slug = await generateUniqueSlug({ table: config.table, value: String(value) });
    return { slug, previewUrl: `${baseFrontendUrl()}${config.pathPrefix}/${slug}` };
  }

  static async updateSeoContent(entityType, entityId, input) {
    const config = seoEntityConfig(entityType);
    if (!config) throw httpError(400, "Invalid entityType");
    if (!entityId) throw httpError(400, "entityId is required");

    const existingResult = await pool.query(
      `SELECT * FROM ${config.table} WHERE ${config.idField} = $1 LIMIT 1`,
      [entityId]
    );

    const existing = existingResult.rows[0];
    if (!existing) throw httpError(404, "SEO target not found");

    const sourceTitle = String(input?.title ?? existing[config.titleField] ?? "").trim();
    const rawDescription = input?.description ?? input?.content ?? existing[config.descriptionField] ?? existing.meta_description ?? "";
    const nextSlugInput = input?.slug !== undefined ? String(input.slug || "").trim() : sourceTitle || existing.slug || existing[config.titleField];
    const nextSlug = nextSlugInput
      ? await generateUniqueSlug({
          table: config.table,
          value: nextSlugInput,
          excludeIdField: config.idField,
          excludeIdValue: entityId,
        })
      : existing.slug;

    const updates = {
      ...(input?.title !== undefined ? { [config.titleField]: sourceTitle } : {}),
      ...(input?.description !== undefined && config.descriptionField ? { [config.descriptionField]: String(input.description) } : {}),
      ...(input?.content !== undefined && config.descriptionField === "content" ? { content: String(input.content) } : {}),
      slug: nextSlug,
      meta_title:
        input?.metaTitle !== undefined
          ? buildMetaTitle(input.metaTitle)
          : existing.meta_title || buildMetaTitle(sourceTitle),
      meta_description:
        input?.metaDescription !== undefined
          ? buildMetaDescription(input.metaDescription)
          : existing.meta_description || buildMetaDescription(rawDescription),
      schema_json:
        input?.schemaJson !== undefined
          ? ensureObject(input.schemaJson)
          : existing.schema_json ||
            buildWebPageSchema({
              title: sourceTitle,
              description: buildMetaDescription(rawDescription),
              url: `${baseFrontendUrl()}${config.pathPrefix}/${nextSlug || entityId}`,
              type: config.schemaType,
            }),
    };

    const fields = [];
    const values = [];
    let paramIndex = 1;
    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex += 1;
      }
    });

    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(entityId);

    const result = await pool.query(
      `UPDATE ${config.table}
       SET ${fields.join(", ")}
       WHERE ${config.idField} = $${paramIndex}
       RETURNING *`,
      values
    );

    const updated = result.rows[0];
    return {
      entityType,
      entityId,
      slug: updated.slug,
      title: updated[config.titleField],
      metaTitle: updated.meta_title,
      metaDescription: updated.meta_description,
      schemaJson: updated.schema_json,
      publicUrl: updated.slug ? `${baseFrontendUrl()}${config.pathPrefix}/${updated.slug}` : null,
    };
  }
}
