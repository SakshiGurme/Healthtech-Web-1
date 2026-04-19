const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
    parameter: { type: String, required: true },
    value: { type: String, required: true },
    unit: { type: String, required: true },
    reference_range: { type: String, required: true },
    flag: { type: String, enum: ['High', 'Low', 'Normal', ''] }
}, { _id: false });

const labReportSchema = new mongoose.Schema({
    patient_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    doctor_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    test_name: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['pending', 'ready'],
        default: 'pending'
    },
    lab_name: {
        type: String
    },
    sample_type: {
        type: String
    },
    remarks: {
        type: String
    },
    file_url: {
        type: String
    },
    results: [resultSchema]
}, { timestamps: true });

module.exports = mongoose.model('LabReport', labReportSchema);
