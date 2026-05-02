import axios from "axios";

const ONESIGNAL_API_URL = "https://api.onesignal.com/notifications";

export class OneSignalService {
  static isConfigured() {
    return Boolean(process.env.ONESIGNAL_APP_ID && process.env.ONESIGNAL_REST_API_KEY);
  }

  static async sendNotification({ title, message, url, segments = ["Subscribed Users"], data = {} }) {
    if (!this.isConfigured()) {
      return {
        success: false,
        skipped: true,
        reason: "OneSignal is not configured. Set ONESIGNAL_APP_ID and ONESIGNAL_REST_API_KEY.",
      };
    }

    const payload = {
      app_id: process.env.ONESIGNAL_APP_ID,
      included_segments: Array.isArray(segments) && segments.length > 0 ? segments : ["Subscribed Users"],
      headings: { en: title || "Freeio Update" },
      contents: { en: message || "You have a new update from Freeio." },
      url: url || process.env.FRONTEND_URL || undefined,
      data,
    };

    const response = await axios.post(ONESIGNAL_API_URL, payload, {
      headers: {
        Authorization: `Basic ${process.env.ONESIGNAL_REST_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      skipped: false,
      response: response.data,
      recipients: Number(response.data?.recipients || 0),
    };
  }
}