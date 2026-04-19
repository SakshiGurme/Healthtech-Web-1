const MedicalRecord = require('../models/MedicalRecord');
const fs = require('fs');
const path = require('path');

const getRecords = async (req, res) => {
    try {
        const { type, search } = req.query;
        let query = { patient_id: req.user._id };

        if (type) {
            query.type = type;
        }
        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        const records = await MedicalRecord.find(query).sort({ date: -1 });
        
        const formatted = records.map(r => ({
            id: r._id,
            title: r.title,
            type: r.type,
            date: r.date,
            source: r.source,
            notes: r.notes,
            file_url: r.file_url,
            file_name: r.file_name,
            created_at: r.createdAt
        }));

        res.json({ records: formatted });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching records' });
    }
};

const getRecordById = async (req, res) => {
    try {
        const record = await MedicalRecord.findOne({ _id: req.params.id, patient_id: req.user._id });
        if (!record) {
            return res.status(404).json({ message: 'Record not found' });
        }
        
        res.json({
            id: record._id,
            title: record.title,
            type: record.type,
            date: record.date,
            source: record.source,
            notes: record.notes,
            file_url: record.file_url,
            file_name: record.file_name,
            created_at: record.createdAt
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching record' });
    }
};

const uploadRecord = async (req, res) => {
    try {
        const { title, type, date, source, notes } = req.body;
        
        let file_url = '';
        let file_name = '';

        if (req.file) {
            // Path will be accessible via standard express static route: /uploads/filename
            file_url = `http://localhost:${process.env.PORT || 5000}/uploads/${req.file.filename}`;
            file_name = req.file.originalname;
        }

        const record = await MedicalRecord.create({
            patient_id: req.user._id,
            title,
            type,
            date,
            source,
            notes,
            file_url,
            file_name
        });

        res.status(201).json({ message: 'Record uploaded successfully', record });
    } catch (error) {
        res.status(500).json({ message: 'Error uploading record', error: error.message });
    }
};

const deleteRecord = async (req, res) => {
    try {
        const record = await MedicalRecord.findOne({ _id: req.params.id, patient_id: req.user._id });
        if (!record) {
            return res.status(404).json({ message: 'Record not found' });
        }

        // Remove file from filesystem if it exists
        if (record.file_url) {
            const fileName = record.file_url.split('/uploads/')[1];
            if (fileName) {
                const filePath = path.join(__dirname, '..', 'uploads', fileName);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            }
        }

        await record.deleteOne();
        res.json({ message: 'Record deleted completely' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting record' });
    }
};

module.exports = {
    getRecords,
    getRecordById,
    uploadRecord,
    deleteRecord
};
