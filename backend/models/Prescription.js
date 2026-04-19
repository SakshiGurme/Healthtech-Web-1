const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
    name: { type: String, required: true },
    strength: { type: String },
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
    duration: { type: String, required: true },
    instructions: { type: String }
}, { _id: false });

const prescriptionSchema = new mongoose.Schema({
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
    date: {
        type: Date,
        default: Date.now
    },
    valid_until: {
        type: Date,
        required: true
    },
    diagnosis: {
        type: String,
        required: true
    },
    general_notes: {
        type: String
    },
    medicines: [medicineSchema]
}, { timestamps: true });

module.exports = mongoose.model('Prescription', prescriptionSchema);
