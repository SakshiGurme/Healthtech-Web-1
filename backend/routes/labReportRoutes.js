const express = require('express');
const router = express.Router();
const { getReports, getReportById } = require('../controllers/labReportController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getReports);
router.get('/:id', protect, getReportById);

module.exports = router;
