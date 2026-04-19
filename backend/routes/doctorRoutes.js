const express = require('express');
const router = express.Router();
const { getDoctors, getSpecialties, getDoctorById, getDoctorSlots } = require('../controllers/doctorController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getDoctors);
router.get('/specialties', protect, getSpecialties);
router.get('/:id', protect, getDoctorById);
router.get('/:id/slots', protect, getDoctorSlots);

module.exports = router;
