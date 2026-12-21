const express = require('express');
const {
  loginStudent,
  loginWarden,
  bootstrapWarden,
  registerStudent,
  confirmParentRegistration,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/student/login', loginStudent);
router.post('/student/register', registerStudent);
router.get('/confirm-parent/:token', confirmParentRegistration);
router.post('/warden/login', loginWarden);
router.post('/bootstrap-warden', bootstrapWarden);
router.get('/me', protect, getMe);

module.exports = router;