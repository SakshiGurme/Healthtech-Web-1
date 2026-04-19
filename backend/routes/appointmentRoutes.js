const express = require('express');
const router = express.Router();
const { bookAppointment, getAppointments, rescheduleAppointment, cancelAppointment, getAppointmentSummary } = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, bookAppointment);
router.get('/', protect, getAppointments);
router.put('/:id', protect, rescheduleAppointment);
router.delete('/:id', protect, cancelAppointment);
router.get('/:id/summary', protect, getAppointmentSummary);

module.exports = router;
