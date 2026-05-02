import { pool } from "../config/db.js";

export function slugify(value = "") {
  return String(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "item";
}

export async function generateUniqueSlug({ table, value, excludeIdField, excludeIdValue }) {
  const baseSlug = slugify(value);
  let candidate = baseSlug;
  let counter = 2;

  while (true) {
    const values = [candidate];
    let query = `SELECT 1 FROM ${table} WHERE slug = $1`;

    if (excludeIdField && excludeIdValue) {
      query += ` AND ${excludeIdField} <> $2`;
      values.push(excludeIdValue);
    }

    query += ` LIMIT 1`;

    const result = await pool.query(query, values);
    if (result.rows.length === 0) {
      return candidate;
    }

    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
}

export function buildMetaTitle(title, siteTitle = "Freeio") {
  const trimmed = String(title || "").trim();
  return trimmed ? `${trimmed} | ${siteTitle}`.slice(0, 255) : siteTitle;
}

export function buildMetaDescription(text, fallback = "Find projects, hire freelancers, and grow your business on Freeio.") {
  const normalized = String(text || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) {
    return fallback;
  }

  return normalized.slice(0, 160);
}

export function optimizeImageAltText({ originalName, fieldName, contextLabel }) {
  const fileStem = String(originalName || "")
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const fieldLabel = String(fieldName || "image")
    .replace(/[_-]+/g, " ")
    .trim();

  const context = String(contextLabel || "Freeio")
    .replace(/\s+/g, " ")
    .trim();

  if (fileStem) {
    return `${context} ${fieldLabel} ${fileStem}`.replace(/\s+/g, " ").trim().slice(0, 255);
  }

  return `${context} ${fieldLabel}`.replace(/\s+/g, " ").trim().slice(0, 255);
}

export function buildWebPageSchema({ title, description, url, type = "WebPage" }) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    name: title,
    description,
    url,
  };
}
