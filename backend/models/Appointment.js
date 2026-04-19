const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    patient_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    time: { type: String, required: true }, // Format: HH:MM AM/PM
    type: { type: String, enum: ['in-clinic', 'online'], required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['upcoming', 'past', 'cancelled'], default: 'upcoming' },
    cancel_reason: { type: String },
    cancelled_at: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
