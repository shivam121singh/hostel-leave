const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const hashToken = (raw) => crypto.createHash('sha256').update(String(raw)).digest('hex');

const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

const sanitizeUser = (user) => {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.parentConfirmTokenHash;
  delete obj.parentConfirmExpiresAt;
  return obj;
};

const timingSafeEqualString = (a = '', b = '') => {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

// POST /api/auth/student/login
const loginStudent = async (req, res, next) => {
  try {
    const { identifier, email, password } = req.body;
    const loginKey = String(identifier || email || '').trim();

    if (!loginKey || !password) {
      return res.status(400).json({
        success: false,
        message: 'Admission number/email and password are required.',
      });
    }

    const student = await User.findOne({
      role: 'student',
      $or: [
        { email: loginKey.toLowerCase() },
        { admissionNumber: loginKey.toUpperCase() },
      ],
    }).select('+password');

    if (!student || !(await student.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    if (!student.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated.' });
    }

    res.json({
      success: true,
      token: signToken(student),
      user: sanitizeUser(student),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/student/register
const registerStudent = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      password,
      admissionNumber,
      courseBranch,
      yearSemester,
      hostelBlock,
      roomNumber,
      studentMobile,
      parentDetails = {},
    } = req.body;

    if (!fullName || !email || !password || !admissionNumber || !parentDetails.primaryEmail) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, admission number, and primary parent email are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedAdmission = String(admissionNumber).trim().toUpperCase();

    const exists = await User.findOne({
      $or: [{ email: normalizedEmail }, { admissionNumber: normalizedAdmission }],
    });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email or admission number already exists.',
      });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const student = await User.create({
      role: 'student',
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      password,
      admissionNumber: normalizedAdmission,
      courseBranch: courseBranch ? String(courseBranch).trim() : '',
      yearSemester: yearSemester ? String(yearSemester).trim() : '',
      hostelBlock: hostelBlock ? String(hostelBlock).trim() : '',
      roomNumber: roomNumber ? String(roomNumber).trim() : '',
      studentMobile: studentMobile ? String(studentMobile).trim() : '',
      parentDetails: {
        fatherName: parentDetails.fatherName?.trim() || '',
        motherName: parentDetails.motherName?.trim() || '',
        primaryEmail: String(parentDetails.primaryEmail).trim().toLowerCase(),
        primaryMobile: parentDetails.primaryMobile?.trim() || '',
        secondaryMobile: parentDetails.secondaryMobile?.trim() || '',
        permanentAddress: parentDetails.permanentAddress?.trim() || '',
        permanentCity: parentDetails.permanentCity?.trim() || '',
      },
      registrationStatus: 'pending_parent',
      parentConfirmed: false,
      parentConfirmTokenHash: hashToken(rawToken),
      parentConfirmExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      isApproved: false,
      parentDetailsLocked: false,
    });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const confirmUrl = `${clientUrl}/confirm-parent/${rawToken}`;
    const digits = (student.parentDetails.primaryMobile || '').replace(/\D/g, '');
    const waText = encodeURIComponent(
      `Galgotias Hostel Registration Check: ${student.fullName} (${student.admissionNumber}, Room ${student.roomNumber || 'N/A'}) listed this number. Confirm: ${confirmUrl}`
    );

    res.status(201).json({
      success: true,
      message: 'Registration submitted. Awaiting parent confirmation before Warden approval.',
      studentId: student._id,
      registrationStatus: student.registrationStatus,
      parentWhatsAppUrl: digits ? `https://wa.me/${digits}?text=${waText}` : null,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/confirm-parent/:token
const confirmParentRegistration = async (req, res, next) => {
  try {
    const tokenHash = hashToken(req.params.token || '');
    const now = new Date();

    const student = await User.findOneAndUpdate(
      {
        role: 'student',
        parentConfirmTokenHash: tokenHash,
        parentConfirmExpiresAt: { $gt: now },
        parentConfirmed: false,
      },
      {
        $set: {
          parentConfirmed: true,
          parentConfirmedAt: now,
          registrationStatus: 'pending_warden',
        },
        $unset: {
          parentConfirmTokenHash: '',
          parentConfirmExpiresAt: '',
        },
      },
      { new: true }
    );

    if (!student) {
      return res.status(409).json({
        success: false,
        message: 'Confirmation link is invalid, expired, or already used.',
      });
    }

    res.json({
      success: true,
      message: 'Parent details confirmed. Account is now in the Warden approval queue.',
      admissionNumber: student.admissionNumber,
      registrationStatus: student.registrationStatus,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/warden/login
const loginWarden = async (req, res, next) => {
  try {
    const { email, password, wardenSecretKey } = req.body;

    if (!timingSafeEqualString(wardenSecretKey, process.env.WARDEN_SECRET_KEY)) {
      return res.status(401).json({ success: false, message: 'Invalid Warden Secret Key.' });
    }

    const warden = await User.findOne({
      role: 'warden',
      email: String(email || '').trim().toLowerCase(),
    }).select('+password');

    if (!warden || !(await warden.matchPassword(password || ''))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    res.json({
      success: true,
      token: signToken(warden),
      user: sanitizeUser(warden),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/bootstrap-warden
const bootstrapWarden = async (req, res, next) => {
  try {
    const { fullName, email, password, wardenSecretKey } = req.body;

    if (!timingSafeEqualString(wardenSecretKey, process.env.WARDEN_SECRET_KEY)) {
      return res.status(401).json({ success: false, message: 'Invalid Warden Secret Key.' });
    }

    const existingWarden = await User.findOne({ role: 'warden' });
    if (existingWarden) {
      return res.status(409).json({ success: false, message: 'Warden account already exists.' });
    }

    const warden = await User.create({
      role: 'warden',
      fullName: String(fullName || 'Chief Hostel Warden').trim(),
      email: String(email).trim().toLowerCase(),
      password,
    });

    res.status(201).json({
      success: true,
      token: signToken(warden),
      user: sanitizeUser(warden),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

module.exports = {
  loginStudent,
  registerStudent,
  confirmParentRegistration,
  loginWarden,
  bootstrapWarden,
  getMe,
};