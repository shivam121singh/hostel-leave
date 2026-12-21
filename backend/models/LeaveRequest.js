const mongoose = require('mongoose');

const approvalGateSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    // Single-use SHA-256 hashed token for 1-tap email/WhatsApp verification
    tokenHash: {
      type: String,
      select: false,
    },
    tokenExpiresAt: {
      type: Date,
      select: false,
    },
    tokenUsed: {
      type: Boolean,
      default: false,
      select: false,
    },
    decidedAt: {
      type: Date,
    },
    method: {
      type: String,
      enum: ['email_link', 'whatsapp_link', 'dashboard', 'none'],
      default: 'none',
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: false }
);

const leaveRequestSchema = new mongoose.Schema(
  {
    // Unique public identifier for gate verification (e.g., GU-LP-2026-4821)
    passId: {
      type: String,
      unique: true,
      required: true,
      uppercase: true,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // --- Request Details ---
    leaveType: {
      type: String,
      enum: ['home_leave', 'night_outpass'],
      required: true,
    },
    destination: {
      type: String,
      required: [true, 'Destination or address is required'],
      trim: true,
    },
    reason: {
      type: String,
      required: [true, 'Reason for leave is required'],
      trim: true,
    },
    departureAt: {
      type: Date,
      required: [true, 'Departure date & time is required'],
    },
    expectedReturnAt: {
      type: Date,
      required: [true, 'Expected return date & time is required'],
    },
    emergencyContact: {
      type: String,
      trim: true,
      default: '',
    },

    // --- Locked Snapshot of Student & Parent Info at Submission Time ---
    // Preserves audit accuracy even if the Warden later updates the student's profile
    contactSnapshot: {
      studentName: String,
      admissionNumber: String,
      hostelBlock: String,
      roomNumber: String,
      studentMobile: String,
      photoUrl: String,
      fatherName: String,
      primaryParentEmail: String,
      primaryParentMobile: String,
      secondaryParentMobile: String,
    },

    // --- Overall Workflow State ---
    overallStatus: {
      type: String,
      enum: ['pending_parent', 'pending_warden', 'approved', 'rejected'],
      default: 'pending_parent',
      index: true,
    },

    // --- Gate 1: Parent Verification ---
    parentApproval: {
      type: approvalGateSchema,
      default: () => ({}),
    },

    // --- Gate 2: Warden Verification ---
    wardenApproval: {
      type: approvalGateSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

// Index for fast Gate Guard lookups
leaveRequestSchema.index({ passId: 1, overallStatus: 1 });

module.exports = mongoose.model('LeaveRequest', leaveRequestSchema);