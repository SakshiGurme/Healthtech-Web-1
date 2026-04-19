const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
    patient_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Please add a record title']
    },
    type: {
        type: String,
        required: [true, 'Please add a record type']
    },
    date: {
        type: Date,
        required: [true, 'Please add the record date']
    },
    source: {
        type: String
    },
    notes: {
        type: String
    },
    file_url: {
        type: String
    },
    file_name: {
        type: String
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
