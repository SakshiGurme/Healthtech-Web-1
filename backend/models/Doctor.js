const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    name: { type: String, required: true },
    specialty: { type: String, required: true },
    experience: { type: Number, required: true },
    rating: { type: Number, default: 4.0 },
    reviews: { type: Number, default: 0 },
    license_no: { type: String },
    fee: { type: Number, required: true },
    availability: { type: String, default: 'Mon-Fri, 9AM-5PM' },
    bio: { type: String },
    tags: [{ type: String }],
    locationType: { type: String, enum: ['Online', 'In-clinic', 'Both'], default: 'Both' }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
