// Violation Model
// File: backend/src/models/violation.model.js

const mongoose = require('mongoose');

const violationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
    },
    message: {
      type: String,
      required: true,
    },
    violations: [
      {
        type: String,
        enum: [
          'phone',
          'email',
          'social_handles',
          'urls',
          'payment_info',
          'address',
          'identification',
          'video_links',
          'suspicious_words',
        ],
      },
    ],
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true,
      index: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    status: {
      type: String,
      enum: ['reported', 'reviewed', 'resolved', 'ignored'],
      default: 'reported',
    },
    action: {
      type: String,
      enum: ['warning', 'suspension', 'block', 'none'],
      default: 'none',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    reviewedAt: {
      type: Date,
    },
    notes: {
      type: String,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

// Index for efficient queries
violationSchema.index({ userId: 1, severity: 1 });
violationSchema.index({ userId: 1, timestamp: -1 });
violationSchema.index({ status: 1 });

// Static method to count violations by severity
violationSchema.statics.getViolationCount = function (userId, severity) {
  return this.countDocuments({ userId, severity });
};

// Static method to get all violations for a user
violationSchema.statics.getUserViolations = function (userId) {
  return this.find({ userId })
    .sort({ timestamp: -1 })
    .populate('userId', 'name email');
};

// Static method to get high-risk users
violationSchema.statics.getHighRiskUsers = function () {
  return this.aggregate([
    { $match: { severity: { $in: ['high', 'critical'] } } },
    {
      $group: {
        _id: '$userId',
        count: { $sum: 1 },
        lastViolation: { $max: '$timestamp' },
      },
    },
    { $match: { count: { $gte: 3 } } },
    { $sort: { count: -1 } },
  ]);
};

module.exports = mongoose.model('Violation', violationSchema);
