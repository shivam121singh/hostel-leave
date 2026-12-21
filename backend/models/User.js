const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['student', 'warden'],
      required: true,
      default: 'student',
    },

    // --- Core Auth ---
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },

    // --- Academic & Hostel Identity (Students) ---
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    admissionNumber: {
      type: String,
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true,
    },
    courseBranch: {
      type: String,
      trim: true,
    },
    yearSemester: {
      type: String,
      trim: true,
    },
    hostelBlock: {
      type: String,
      trim: true,
    },
    roomNumber: {
      type: String,
      trim: true,
    },
    studentMobile: {
      type: String,
      trim: true,
    },
    photoUrl: {
      type: String,
      default: '',
      trim: true,
    },

    // --- Locked Parent / Guardian Details (Editable ONLY by Warden post-approval) ---
    parentDetails: {
      fatherName: { type: String, trim: true },
      motherName: { type: String, trim: true },
      primaryEmail: { type: String, lowercase: true, trim: true },
      primaryMobile: { type: String, trim: true },
      secondaryMobile: { type: String, trim: true },
      permanentAddress: { type: String, trim: true },
      permanentCity: { type: String, trim: true },
    },

    // --- Onboarding State Machine (700+ Student Intake) ---
    registrationStatus: {
      type: String,
      enum: ['pending_parent', 'pending_warden', 'approved', 'rejected'],
      default: 'pending_parent',
      index: true,
    },
    parentConfirmed: {
      type: Boolean,
      default: false,
    },
    parentConfirmTokenHash: {
      type: String,
      select: false,
    },
    parentConfirmExpiresAt: {
      type: Date,
      select: false,
    },
    parentConfirmedAt: {
      type: Date,
    },
    isApproved: {
      type: Boolean,
      default: false,
      index: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    parentDetailsLocked: {
      type: Boolean,
      default: false,
    },
    registeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Populated for Warden pre-registered students
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Compound index for fast Warden queue filtering by block + status
userSchema.index({ role: 1, registrationStatus: 1, hostelBlock: 1 });

// Hash password before saving (async hook without next callback)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);