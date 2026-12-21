const express = require('express');
const {
  registerStudent,
  getStudents,
  getPendingStudents,
  approveStudentRegistration,
  rejectStudentRegistration,
  updateStudentByWarden,
} = require('../controllers/wardenController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/students', protect, authorizeRoles('warden'), registerStudent);
router.get('/students', protect, authorizeRoles('warden'), getStudents);
router.get('/students/pending', protect, authorizeRoles('warden'), getPendingStudents);
router.patch('/students/:id/approve', protect, authorizeRoles('warden'), approveStudentRegistration);
router.patch('/students/:id/reject', protect, authorizeRoles('warden'), rejectStudentRegistration);
router.patch('/students/:id', protect, authorizeRoles('warden'), updateStudentByWarden);

module.exports = router;