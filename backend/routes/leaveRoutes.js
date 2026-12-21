const express = require('express');
const {
  createLeaveRequest,
  getMyLeaves,
  getWardenLeaves,
  inspectVerifyToken,
  decideByToken,
  wardenDashboardDecision,
  verifyGatePass,
} = require('../controllers/leaveController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Public one-tap token & Gate Guard endpoints
router.get('/verify/:token', inspectVerifyToken);
router.post('/verify/:token', decideByToken);
router.get('/pass/:passId', verifyGatePass);

// Student endpoints
router.post('/', protect, authorizeRoles('student'), createLeaveRequest);
router.get('/my', protect, authorizeRoles('student'), getMyLeaves);

// Warden endpoints
router.get('/warden', protect, authorizeRoles('warden'), getWardenLeaves);
router.patch('/:id/warden-decision', protect, authorizeRoles('warden'), wardenDashboardDecision);

module.exports = router;