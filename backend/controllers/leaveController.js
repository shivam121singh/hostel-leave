const User = require('../models/User');
const LeaveRequest = require('../models/LeaveRequest');
const {
  generateRawToken,
  hashToken,
  getTokenExpiry,
  generatePassId,
} = require('../utils/tokenUtils');
const {
  sendParentApprovalEmail,
  sendWardenApprovalEmail,
  sendStudentFinalDecisionEmail,
} = require('../services/emailService');
const { buildParentWhatsAppLinks, buildWhatsAppLink } = require('../services/whatsappService');

const getClientUrl = () => (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');

const buildVerifyUrl = (rawToken, gate) =>
  `${getClientUrl()}/verify-leave/${rawToken}?gate=${gate}`;

const buildWardenWhatsAppUrl = (leave, verifyUrl) => {
  const snap = leave.contactSnapshot;
  const text = [
    `Galgotias Hostel — Warden Approval (${leave.passId})`,
    `Parent Verified ✓`,
    `Student: ${snap.studentName} (${snap.admissionNumber})`,
    `Room: ${snap.hostelBlock || ''} ${snap.roomNumber || ''}`.trim(),
    `Destination: ${leave.destination}`,
    `Review Link (24h): ${verifyUrl}`,
  ].join('\n');

  return buildWhatsAppLink('', text);
};

// @desc    Student submits Home Leave or Night Outpass request
// @route   POST /api/leaves
// @access  Private (student)
const createLeaveRequest = async (req, res, next) => {
  try {
    const {
      leaveType,
      destination,
      reason,
      departureAt,
      expectedReturnAt,
      emergencyContact,
    } = req.body;

    if (!['home_leave', 'night_outpass'].includes(leaveType)) {
      return res.status(400).json({
        success: false,
        message: 'Leave type must be home_leave or night_outpass.',
      });
    }

    if (!destination || !reason || !departureAt || !expectedReturnAt) {
      return res.status(400).json({
        success: false,
        message: 'Destination, reason, departure time, and expected return time are required.',
      });
    }

    const depDate = new Date(departureAt);
    const retDate = new Date(expectedReturnAt);
    if (Number.isNaN(depDate.getTime()) || Number.isNaN(retDate.getTime()) || retDate <= depDate) {
      return res.status(400).json({
        success: false,
        message: 'Expected return must be after departure.',
      });
    }

    const student = await User.findById(req.user._id);
    if (!student || !student.parentDetails?.primaryEmail) {
      return res.status(400).json({
        success: false,
        message: 'Locked parent contact details are missing. Contact the Hostel Warden.',
      });
    }

    // Generate unique Pass ID with collision retry
    let passId = generatePassId();
    while (await LeaveRequest.exists({ passId })) {
      passId = generatePassId();
    }

    // Gate 1 single-use token (raw returned only in outbound links)
    const rawParentToken = generateRawToken();

    const leave = await LeaveRequest.create({
      passId,
      student: student._id,
      leaveType,
      destination: String(destination).trim(),
      reason: String(reason).trim(),
      departureAt: depDate,
      expectedReturnAt: retDate,
      emergencyContact: emergencyContact ? String(emergencyContact).trim() : '',
      contactSnapshot: {
        studentName: student.fullName,
        admissionNumber: student.admissionNumber,
        hostelBlock: student.hostelBlock,
        roomNumber: student.roomNumber,
        studentMobile: student.studentMobile,
        photoUrl: student.photoUrl,
        fatherName: student.parentDetails.fatherName,
        primaryParentEmail: student.parentDetails.primaryEmail,
        primaryParentMobile: student.parentDetails.primaryMobile,
        secondaryParentMobile: student.parentDetails.secondaryMobile,
      },
      overallStatus: 'pending_parent',
      parentApproval: {
        status: 'pending',
        tokenHash: hashToken(rawParentToken),
        tokenExpiresAt: getTokenExpiry(),
        tokenUsed: false,
        method: 'none',
      },
      wardenApproval: {
        status: 'pending',
        method: 'none',
      },
    });

    const parentVerifyUrl = buildVerifyUrl(rawParentToken, 'parent');
    const whatsappLinks = buildParentWhatsAppLinks({ leave, verifyUrl: parentVerifyUrl });

    res.status(201).json({
      success: true,
      message: 'Leave request submitted. Parent approval email is being sent.',
      leave,
      notifications: {
        email: { queued: true },
        ...whatsappLinks,
        parentVerifyUrl,
      },
    });

    // Fire-and-forget in background so form submission responds immediately
    sendParentApprovalEmail({
      leave,
      verifyUrl: parentVerifyUrl,
    }).catch((err) => console.error('[Email] Parent approval email failed:', err.message));
  } catch (error) {
    next(error);
  }
};

// @desc    Student views their own requests
// @route   GET /api/leaves/my
// @access  Private (student)
const getMyLeaves = async (req, res, next) => {
  try {
    const leaves = await LeaveRequest.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: leaves.length, leaves });
  } catch (error) {
    next(error);
  }
};

// @desc    Warden lists leave requests (optionally filtered by status or leaveType)
// @route   GET /api/leaves/warden
// @access  Private (warden)
const getWardenLeaves = async (req, res, next) => {
  try {
    const { status = '', leaveType = '' } = req.query;
    const filter = {};

    if (status) filter.overallStatus = status;
    if (leaveType) filter.leaveType = leaveType;

    const leaves = await LeaveRequest.find(filter)
      .populate(
        'student',
        'fullName admissionNumber courseBranch yearSemester hostelBlock roomNumber email studentMobile photoUrl parentDetails'
      )
      .sort({ createdAt: -1 });

    res.json({ success: true, count: leaves.length, leaves });
  } catch (error) {
    next(error);
  }
};

// @desc    Inspect single-use token metadata before deciding
// @route   GET /api/leaves/verify/:token
// @access  Public (token-gated)
const inspectVerifyToken = async (req, res, next) => {
  try {
    const tokenHash = hashToken(req.params.token);

    const parentMatch = await LeaveRequest.findOne({
      'parentApproval.tokenHash': tokenHash,
    }).select('+parentApproval.tokenExpiresAt +parentApproval.tokenUsed');

    if (parentMatch) {
      const expired = new Date() > new Date(parentMatch.parentApproval.tokenExpiresAt);
      const used = Boolean(parentMatch.parentApproval.tokenUsed);
      return res.json({
        success: true,
        gate: 'parent',
        valid: !expired && !used && parentMatch.overallStatus === 'pending_parent',
        expired,
        used,
        leave: parentMatch,
      });
    }

    const wardenMatch = await LeaveRequest.findOne({
      'wardenApproval.tokenHash': tokenHash,
    }).select('+wardenApproval.tokenExpiresAt +wardenApproval.tokenUsed');

    if (wardenMatch) {
      const expired = new Date() > new Date(wardenMatch.wardenApproval.tokenExpiresAt);
      const used = Boolean(wardenMatch.wardenApproval.tokenUsed);
      return res.json({
        success: true,
        gate: 'warden',
        valid:
          !expired &&
          !used &&
          wardenMatch.overallStatus === 'pending_warden' &&
          wardenMatch.parentApproval.status === 'approved',
        expired,
        used,
        leave: wardenMatch,
      });
    }

    return res.status(404).json({
      success: false,
      message: 'Verification link is invalid or does not exist.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    One-tap Parent or Warden decision via single-use token
// @route   POST /api/leaves/verify/:token
// @access  Public (token-gated)
const decideByToken = async (req, res, next) => {
  try {
    const { decision, remarks = '', method = 'email_link' } = req.body;
    if (!['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: 'Decision must be approved or rejected.',
      });
    }

    const tokenHash = hashToken(req.params.token);
    const now = new Date();

    // 1. Try Gate 1: Parent Token
    const parentLeave = await LeaveRequest.findOne({
      'parentApproval.tokenHash': tokenHash,
    }).select('+parentApproval.tokenExpiresAt +parentApproval.tokenUsed');

    if (parentLeave) {
      if (parentLeave.parentApproval.tokenUsed || parentLeave.overallStatus !== 'pending_parent') {
        return res.status(409).json({
          success: false,
          message: 'This parent approval link has already been used.',
        });
      }
      if (now > new Date(parentLeave.parentApproval.tokenExpiresAt)) {
        return res.status(410).json({
          success: false,
          message: 'This parent approval link has expired (24-hour limit).',
        });
      }

      parentLeave.parentApproval.status = decision;
      parentLeave.parentApproval.tokenUsed = true;
      parentLeave.parentApproval.decidedAt = now;
      parentLeave.parentApproval.method = ['email_link', 'whatsapp_link'].includes(method)
        ? method
        : 'email_link';
      parentLeave.parentApproval.remarks = String(remarks).trim();

      const studentDoc = await User.findById(parentLeave.student).select('email');

      if (decision === 'rejected') {
        parentLeave.overallStatus = 'rejected';
        await parentLeave.save();

        res.json({
          success: true,
          gate: 'parent',
          decision: 'rejected',
          message: 'Parent rejection recorded. Request closed.',
          leave: parentLeave,
        });

        if (studentDoc?.email) {
          sendStudentFinalDecisionEmail({
            leave: parentLeave,
            studentEmail: studentDoc.email,
          }).catch((err) => console.error('[Email] Student rejection email failed:', err.message));
        }

        return;
      }

      // Parent Approved -> Unlock Gate 2 (Warden) & generate Warden single-use token
      const rawWardenToken = generateRawToken();
      parentLeave.overallStatus = 'pending_warden';
      parentLeave.wardenApproval.status = 'pending';
      parentLeave.wardenApproval.tokenHash = hashToken(rawWardenToken);
      parentLeave.wardenApproval.tokenExpiresAt = getTokenExpiry();
      parentLeave.wardenApproval.tokenUsed = false;

      await parentLeave.save();

      const wardenVerifyUrl = buildVerifyUrl(rawWardenToken, 'warden');

      res.json({
        success: true,
        gate: 'parent',
        decision: 'approved',
        message: 'Parent Verified ✓. Request sent to Chief Warden for final approval.',
        leave: parentLeave,
        notifications: {
          wardenEmail: { queued: true },
          wardenWhatsAppUrl: buildWardenWhatsAppUrl(parentLeave, wardenVerifyUrl),
        },
      });

      sendWardenApprovalEmail({
        leave: parentLeave,
        verifyUrl: wardenVerifyUrl,
      }).catch((err) => console.error('[Email] Warden approval email failed:', err.message));

      return;
    }

    // 2. Try Gate 2: Warden Token
    const wardenLeave = await LeaveRequest.findOne({
      'wardenApproval.tokenHash': tokenHash,
    }).select('+wardenApproval.tokenExpiresAt +wardenApproval.tokenUsed');

    if (wardenLeave) {
      if (wardenLeave.parentApproval.status !== 'approved') {
        return res.status(409).json({
          success: false,
          message: 'Parent verification is required before Warden approval.',
        });
      }
      if (wardenLeave.wardenApproval.tokenUsed || wardenLeave.overallStatus !== 'pending_warden') {
        return res.status(409).json({
          success: false,
          message: 'This Warden approval link has already been used.',
        });
      }
      if (now > new Date(wardenLeave.wardenApproval.tokenExpiresAt)) {
        return res.status(410).json({
          success: false,
          message: 'This Warden approval link has expired (24-hour limit).',
        });
      }

      wardenLeave.wardenApproval.status = decision;
      wardenLeave.wardenApproval.tokenUsed = true;
      wardenLeave.wardenApproval.decidedAt = now;
      wardenLeave.wardenApproval.method = ['email_link', 'whatsapp_link'].includes(method)
        ? method
        : 'email_link';
      wardenLeave.wardenApproval.remarks = String(remarks).trim();
      wardenLeave.overallStatus = decision === 'approved' ? 'approved' : 'rejected';

      await wardenLeave.save();

      const studentDoc = await User.findById(wardenLeave.student).select('email');

      res.json({
        success: true,
        gate: 'warden',
        decision,
        message:
          decision === 'approved'
            ? 'Warden Approved ✓. Digital Gate Pass is now active.'
            : 'Leave request rejected by Warden.',
        leave: wardenLeave,
      });

      if (studentDoc?.email) {
        sendStudentFinalDecisionEmail({
          leave: wardenLeave,
          studentEmail: studentDoc.email,
        }).catch((err) => console.error('[Email] Student final decision email failed:', err.message));
      }

      return;
    }

    return res.status(404).json({
      success: false,
      message: 'Verification link is invalid.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticated Warden approves/rejects from dashboard (requires Parent Verified)
// @route   PATCH /api/leaves/:id/warden-decision
// @access  Private (warden)
const wardenDashboardDecision = async (req, res, next) => {
  try {
    const { decision, remarks = '' } = req.body;
    if (!['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: 'Decision must be approved or rejected.',
      });
    }

    const leave = await LeaveRequest.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found.' });
    }

    if (leave.parentApproval.status !== 'approved') {
      return res.status(409).json({
        success: false,
        message: 'Locked: Parent must approve this request before Warden final approval.',
      });
    }

    if (leave.overallStatus !== 'pending_warden') {
      return res.status(409).json({
        success: false,
        message: `Request is already finalized (${leave.overallStatus}).`,
      });
    }

    leave.wardenApproval.status = decision;
    leave.wardenApproval.tokenUsed = true;
    leave.wardenApproval.decidedAt = new Date();
    leave.wardenApproval.method = 'dashboard';
    leave.wardenApproval.remarks = String(remarks).trim();
    leave.overallStatus = decision === 'approved' ? 'approved' : 'rejected';

    await leave.save();

    const studentDoc = await User.findById(leave.student).select('email');

    res.json({
      success: true,
      message: decision === 'approved' ? 'Gate Pass approved.' : 'Leave request rejected.',
      leave,
    });

    if (studentDoc?.email) {
      sendStudentFinalDecisionEmail({
        leave,
        studentEmail: studentDoc.email,
      }).catch((err) => console.error('[Email] Student final decision email failed:', err.message));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Public Gate Guard lookup by Pass ID (no sensitive parent email/tokens)
// @route   GET /api/leaves/pass/:passId
// @access  Public
const verifyGatePass = async (req, res, next) => {
  try {
    const passId = String(req.params.passId || '').trim().toUpperCase();
    const leave = await LeaveRequest.findOne({ passId }).select(
      'passId leaveType destination departureAt expectedReturnAt overallStatus contactSnapshot parentApproval.status parentApproval.decidedAt parentApproval.method wardenApproval.status wardenApproval.decidedAt wardenApproval.method'
    );

    if (!leave) {
      return res.status(404).json({
        success: false,
        authentic: false,
        message: 'No leave record found for this Pass ID.',
      });
    }

    const snap = leave.contactSnapshot || {};
    res.json({
      success: true,
      authentic: leave.overallStatus === 'approved',
      pass: {
        passId: leave.passId,
        leaveType: leave.leaveType,
        overallStatus: leave.overallStatus,
        destination: leave.destination,
        departureAt: leave.departureAt,
        expectedReturnAt: leave.expectedReturnAt,
        studentName: snap.studentName,
        admissionNumber: snap.admissionNumber,
        hostelBlock: snap.hostelBlock,
        roomNumber: snap.roomNumber,
        studentMobile: snap.studentMobile,
        photoUrl: snap.photoUrl,
        parentVerified: leave.parentApproval?.status === 'approved',
        parentVerifiedAt: leave.parentApproval?.decidedAt,
        parentMethod: leave.parentApproval?.method,
        wardenApproved: leave.wardenApproval?.status === 'approved',
        wardenApprovedAt: leave.wardenApproval?.decidedAt,
        wardenMethod: leave.wardenApproval?.method,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createLeaveRequest,
  getMyLeaves,
  getWardenLeaves,
  inspectVerifyToken,
  decideByToken,
  wardenDashboardDecision,
  verifyGatePass,
};