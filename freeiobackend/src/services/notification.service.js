import { NotificationRepo } from "../repositories/notification.repo.js";
import { OneSignalService } from "./onesignal.service.js";
import { emitUserNotification } from "./socket.service.js";

export class NotificationService {
  static async createNotification(data) {
    const created = await NotificationRepo.create(data);
    try {
      emitUserNotification(created.user_id, created);
    } catch (emitErr) {
      console.error("[NotificationService] realtime emit failed:", emitErr.message);
    }
    return created;
  }

  static async getUserNotifications(user_id, limit = 50, offset = 0) {
    return await NotificationRepo.findByUser(user_id, limit, offset);
  }

  static async getUnreadCount(user_id) {
    return await NotificationRepo.getUnreadCount(user_id);
  }

  static async markAsRead(notification_id) {
    return await NotificationRepo.markAsRead(notification_id);
  }

  static async markAllAsRead(user_id) {
    return await NotificationRepo.markAllAsRead(user_id);
  }

  static async deleteNotification(notification_id) {
    return await NotificationRepo.delete(notification_id);
  }

  // Helper method to create bid notification
  static async createBidNotification(client_id, project_title, freelancer_name, bid_id) {
    return await this.createNotification({
      user_id: client_id,
      type: 'bid_received',
      title: 'New Proposal Received',
      message: `${freelancer_name} submitted a proposal for your project "${project_title}"`,
      reference_id: bid_id,
      reference_type: 'bid'
    });
  }

  // Helper method to create bid acceptance notification
  static async createBidAcceptanceNotification(freelancer_id, project_title, bid_id) {
    return await this.createNotification({
      user_id: freelancer_id,
      type: 'project_awarded',
      title: 'Project Awarded',
      message: `Your bid has been accepted for "${project_title}".`,
      reference_id: bid_id,
      reference_type: 'bid'
    });
  }

  // Helper method to create bid rejection notification
  static async createBidRejectionNotification(freelancer_id, project_title, bid_id) {
    return await this.createNotification({
      user_id: freelancer_id,
      type: 'bid_rejected',
      title: 'Proposal Not Selected',
      message: `Your proposal for "${project_title}" was not selected.`,
      reference_id: bid_id,
      reference_type: 'bid'
    });
  }

  static async createMilestoneReleasedNotification(freelancer_id, project_title, milestone_title, milestone_id) {
    return await this.createNotification({
      user_id: freelancer_id,
      type: 'milestone_released',
      title: 'Milestone payment released',
      message: `Milestone payment released for "${milestone_title}" in project "${project_title}".`,
      reference_id: milestone_id,
      reference_type: 'milestone',
    });
  }

  static async createPaymentUpdateNotification(user_id, project_title, milestone_title, milestone_id) {
    return await this.createNotification({
      user_id,
      type: 'payment_update',
      title: 'Payment update',
      message: `Payment has been processed for milestone "${milestone_title}" in "${project_title}".`,
      reference_id: milestone_id,
      reference_type: 'milestone',
    });
  }

  static async createNewProjectAlertNotification(user_id, project_title, project_id) {
    return await this.createNotification({
      user_id,
      type: 'project_alert',
      title: 'New project alert',
      message: `New project matching your skills posted: "${project_title}".`,
      reference_id: project_id,
      reference_type: 'project',
    });
  }

  static async createMarketingInAppNotifications(userIds, payload) {
    const results = [];

    for (const userId of userIds) {
      try {
        const notification = await this.createNotification({
          user_id: userId,
          type: payload.type || 'marketing_campaign',
          title: payload.title,
          message: payload.message,
          reference_id: payload.reference_id || null,
          reference_type: payload.reference_type || 'marketing_campaign'
        });

        results.push({ userId, success: true, notification });
      } catch (error) {
        results.push({ userId, success: false, error: error.message });
      }
    }

    return results;
  }

  static async sendMarketingPushNotification({ title, message, url, segments, referenceId, userIds = [] }) {
    const inAppResults = await this.createMarketingInAppNotifications(userIds, {
      type: 'marketing_push',
      title,
      message,
      reference_id: referenceId,
      reference_type: 'marketing_campaign'
    });

    const pushResult = await OneSignalService.sendNotification({
      title,
      message,
      url,
      segments,
      data: referenceId ? { campaignId: referenceId } : {}
    });

    return {
      inAppResults,
      pushResult,
    };
  }
}
