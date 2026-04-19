const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const LabReport = require('../models/LabReport');
const Bill = require('../models/Bill');
const User = require('../models/User');

const getDashboardSummary = async (req, res) => {
    try {
        const userId = req.user._id;

        // 1. Get stats counts
        const upcoming_appointments_count = await Appointment.countDocuments({ patient_id: userId, status: 'upcoming' });
        const active_prescriptions_count = await Prescription.countDocuments({ patient_id: userId, status: 'active' });
        const lab_reports_count = await LabReport.countDocuments({ patient_id: userId });
        const pending_bills_count = await Bill.countDocuments({ patient_id: userId, status: 'pending' });

        // 2. Get top 3 upcoming appointments (populate doctor)
        const upcoming_appointments = await Appointment.find({ patient_id: userId, status: 'upcoming' })
            .sort({ date: 1, time: 1 })
            .limit(3)
            .populate('doctor_id', 'name specialty');
        
        // Format them for frontend
        const formatted_appointments = upcoming_appointments.map(app => ({
            id: app._id,
            date: app.date,
            time: app.time,
            type: app.type,
            status: app.status,
            doctor_name: app.doctor_id ? `Dr. ${app.doctor_id.name}` : 'Unknown',
            specialty: app.doctor_id ? app.doctor_id.specialty : ''
        }));

        // 3. Get active prescriptions
        const active_prescriptions = await Prescription.find({ patient_id: userId, status: 'active' })
            .sort({ date: -1 })
            .limit(3);

        // 4. Get recent labs
        const recent_labs = await LabReport.find({ patient_id: userId })
            .sort({ date: -1 })
            .limit(3);

        // 5. Health summary from user profile
        const user = await User.findById(userId);
        const health_summary = {
            blood_pressure: user.healthData?.bloodPressure || '—',
            blood_sugar: user.healthData?.bloodSugar || '—',
            heart_rate: user.healthData?.heartRate || '—',
            blood_group: user.bloodGroup || '—',
            weight: user.healthData?.weight || '—',
            height: user.healthData?.height || '—'
        };

        res.json({
            stats: {
                upcoming_appointments: upcoming_appointments_count,
                active_prescriptions: active_prescriptions_count,
                lab_reports: lab_reports_count,
                pending_bills: pending_bills_count
            },
            health_summary,
            upcoming_appointments: formatted_appointments,
            active_prescriptions,
            recent_labs: recent_labs.map(lab => ({
                test_name: lab.test_name,
                date: lab.date,
                status: lab.status
            }))
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching dashboard summary', error: error.message });
    }
};

module.exports = {
    getDashboardSummary
};
