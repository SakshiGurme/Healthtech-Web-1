const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getRecords, getRecordById, uploadRecord, deleteRecord } = require('../controllers/recordController');
const { protect } = require('../middleware/authMiddleware');

// Configure Multer Storage
const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, path.join(__dirname, '..', 'uploads'));
    },
    filename(req, file, cb) {
        cb(null, `${req.user._id}_${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

router.route('/')
    .get(protect, getRecords)
    .post(protect, upload.single('file'), uploadRecord);

router.route('/:id')
    .get(protect, getRecordById)
    .delete(protect, deleteRecord);

module.exports = router;
