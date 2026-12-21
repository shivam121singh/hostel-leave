const crypto = require('crypto');
const User = require('../models/User');

const normalizeMobile = (phone = '') => String(phone).trim();

// @desc    Pre-register a student (Warden only — auto-approved & locked)
// @route   POST /api/warden/students
// @access  Private (warden)
const registerStudent = async (req, res, next) => {
  try {
    const {
      fullName,
      courseBranch,
      yearSemester,
      admissionNumber,
      hostelBlock,
      roomNumber,
      email,
      studentMobile,
      photoUrl,
      password,
      parentDetails = {},
    } = req.body;

    const {
      fatherName,
      motherName,
      primaryEmail,
      primaryMobile,
      secondaryMobile,
      permanentAddress,
      permanentCity,
    } = parentDetails;

    if (
      !fullName ||
      !admissionNumber ||
      !email ||
      !fatherName ||
      !primaryEmail ||
      !primaryMobile ||
      !secondaryMobile
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Full Name, Admission Number, Student Email, Father/Guardian Name, Primary Parent Email, and both Parent Mobile Numbers are required.',
      });
    }

    const cleanPrimaryMobile = normalizeMobile(primaryMobile);
    const cleanSecondaryMobile = normalizeMobile(secondaryMobile);

    if (cleanPrimaryMobile === cleanSecondaryMobile) {
      return res.status(400).json({
        success: false,
        message: 'Primary and Secondary parent/guardian mobile numbers must be different.',
      });
    }

    const initialPassword =
      password && String(password).trim().length >= 6
        ? String(password).trim()
        : `GH-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const now = new Date();
    const student = await User.create({
      role: 'student',
      fullName: String(fullName).trim(),
      courseBranch: courseBranch ? String(courseBranch).trim() : '',
      yearSemester: yearSemester ? String(yearSemester).trim() : '',
      admissionNumber: String(admissionNumber).trim().toUpperCase(),
      hostelBlock: hostelBlock ? String(hostelBlock).trim() : '',
      roomNumber: roomNumber ? String(roomNumber).trim() : '',
      email: String(email).trim().toLowerCase(),
      studentMobile: studentMobile ? normalizeMobile(studentMobile) : '',
      photoUrl: photoUrl ? String(photoUrl).trim() : '',
      password: initialPassword,
      parentDetails: {
        fatherName: String(fatherName).trim(),
        motherName: motherName ? String(motherName).trim() : '',
        primaryEmail: String(primaryEmail).trim().toLowerCase(),
        primaryMobile: cleanPrimaryMobile,
        secondaryMobile: cleanSecondaryMobile,
        permanentAddress: permanentAddress ? String(permanentAddress).trim() : '',
        permanentCity: permanentCity ? String(permanentCity).trim() : '',
      },
      registeredBy: req.user._id,
      // Auto-approve & lock when created directly by the Warden
      registrationStatus: 'approved',
      isApproved: true,
      parentConfirmed: true,
      parentConfirmedAt: now,
      parentDetailsLocked: true,
      approvedBy: req.user._id,
      approvedAt: now,
    });

    const studentResponse = student.toObject();
    delete studentResponse.password;

    res.status(201).json({
      success: true,
      message: 'Student pre-registered successfully. Parent details are locked.',
      student: studentResponse,
      initialPassword: password ? undefined : initialPassword,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List students with optional search, block, & status filter
// @route   GET /api/warden/students
// @access  Private (warden)
const getStudents = async (req, res, next) => {
  try {
    const { search = '', block = '', status = '' } = req.query;
    const filter = { role: 'student' };

    if (block) {
      filter.hostelBlock = String(block).trim();
    }

    if (status) {
      filter.registrationStatus = String(status).trim();
    }

    if (search) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [
        { fullName: regex },
        { admissionNumber: regex },
        { roomNumber: regex },
        { email: regex },
      ];
    }

    const students = await User.find(filter)
      .sort({ createdAt: -1 })
      .select('-password');

    res.json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List pending student registrations (filterable by block & status)
// @route   GET /api/warden/students/pending
// @access  Private (warden)
const getPendingStudents = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);

    const filter = {
      role: 'student',
      registrationStatus: req.query.status || { $in: ['pending_parent', 'pending_warden'] },
    };

    if (req.query.block) {
      filter.hostelBlock = String(req.query.block).trim();
    }

    const [students, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ parentConfirmed: -1, createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      students,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve a self-registered student & permanently lock parentDetails
// @route   PATCH /api/warden/students/:id/approve
// @access  Private (warden)
const approveStudentRegistration = async (req, res, next) => {
  try {
    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student' },
      {
        $set: {
          registrationStatus: 'approved',
          isApproved: true,
          parentDetailsLocked: true,
          approvedBy: req.user._id,
          approvedAt: new Date(),
          rejectionReason: '',
        },
      },
      { new: true }
    ).select('-password');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    res.json({
      success: true,
      message: 'Student approved and parent profile locked.',
      student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject a self-registered student with a reason
// @route   PATCH /api/warden/students/:id/reject
// @access  Private (warden)
const rejectStudentRegistration = async (req, res, next) => {
  try {
    const reason = (
      req.body?.reason || 'Details could not be verified against hostel roster.'
    ).trim();

    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student' },
      {
        $set: {
          registrationStatus: 'rejected',
          isApproved: false,
          rejectionReason: reason,
        },
      },
      { new: true }
    ).select('-password');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    res.json({
      success: true,
      message: 'Student registration rejected.',
      student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student hostel assignment or locked parent details (Warden only)
// @route   PATCH /api/warden/students/:id
// @access  Private (warden)
const updateStudentByWarden = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    const {
      hostelBlock,
      roomNumber,
      yearSemester,
      studentMobile,
      photoUrl,
      isActive,
      parentDetails,
    } = req.body;

    if (hostelBlock !== undefined) student.hostelBlock = String(hostelBlock).trim();
    if (roomNumber !== undefined) student.roomNumber = String(roomNumber).trim();
    if (yearSemester !== undefined) student.yearSemester = String(yearSemester).trim();
    if (studentMobile !== undefined) student.studentMobile = normalizeMobile(studentMobile);
    if (photoUrl !== undefined) student.photoUrl = String(photoUrl).trim();
    if (typeof isActive === 'boolean') student.isActive = isActive;

    if (parentDetails && typeof parentDetails === 'object') {
      student.parentDetails = {
        ...student.parentDetails.toObject(),
        ...parentDetails,
        primaryEmail: parentDetails.primaryEmail
          ? String(parentDetails.primaryEmail).trim().toLowerCase()
          : student.parentDetails.primaryEmail,
      };
    }

    await student.save();

    const safeStudent = student.toObject();
    delete safeStudent.password;

    res.json({
      success: true,
      message: 'Student record updated.',
      student: safeStudent,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerStudent,
  getStudents,
  getPendingStudents,
  approveStudentRegistration,
  rejectStudentRegistration,
  updateStudentByWarden,
};