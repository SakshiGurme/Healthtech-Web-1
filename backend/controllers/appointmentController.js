const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

const bookAppointment = async (req, res) => {
    try {
        const { doctor_id, date, time, type, reason } = req.body;

        if (!doctor_id || !date || !time || !reason) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        const doctor = await Doctor.findById(doctor_id);
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        // Check if slot is taken
        const existing = await Appointment.findOne({ doctor_id, date, time, status: { $ne: 'cancelled' } });
        if (existing) {
            return res.status(400).json({ message: 'Time slot is already booked' });
        }

        const appointment = await Appointment.create({
            patient_id: req.user._id,
            doctor_id,
            date,
            time,
            type: type || 'in-clinic',
            reason,
            status: 'upcoming'
        });

        res.status(201).json(appointment);
    } catch (error) {
        res.status(500).json({ message: 'Failed to book appointment', error: error.message });
    }
};

const getAppointments = async (req, res) => {
    try {
        const status = req.query.status || 'upcoming';
        const appointments = await Appointment.find({ patient_id: req.user._id, status })
            .populate('doctor_id', 'name specialty')
            .sort({ date: 1, time: 1 });

        const formatted = appointments.map(a => ({
            id: a._id,
            date: a.date,
            time: a.time,
            type: a.type,
            status: a.status,
            reason: a.reason,
            cancel_reason: a.cancel_reason,
            cancelled_at: a.cancelled_at,
            doctor_name: a.doctor_id ? `Dr. ${a.doctor_id.name}` : 'Unknown',
            specialty: a.doctor_id ? a.doctor_id.specialty : ''
        }));

        res.json({ appointments: formatted });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching appointments' });
    }
};

const rescheduleAppointment = async (req, res) => {
    try {
        const { date, time, reason } = req.body;
        const appointment = await Appointment.findOne({ _id: req.params.id, patient_id: req.user._id });
        
        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
        if (appointment.status !== 'upcoming') return res.status(400).json({ message: 'Can only reschedule upcoming appointments' });
        
        // Check slot availability (could expand this logic further in full app)
        const conflict = await Appointment.findOne({ doctor_id: appointment.doctor_id, date, time, status: { $ne: 'cancelled' } });
        if (conflict && conflict._id.toString() !== appointment._id.toString()) {
            return res.status(400).json({ message: 'Time slot occupied' });
        }

        if (!date || !time) {
            return res.status(400).json({ message: 'Date and time are required' });
        }
        
        appointment.date = date;
        appointment.time = time;
        if (reason) appointment.reason = reason;
        
        await appointment.save();
        res.json({ message: 'Appointment rescheduled successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error rescheduling' });
    }
};

const cancelAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findOne({ _id: req.params.id, patient_id: req.user._id });
        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
        
        appointment.status = 'cancelled';
        appointment.cancel_reason = req.query.reason || 'User cancelled via portal';
        appointment.cancelled_at = new Date();
        await appointment.save();
        
        res.json({ message: 'Appointment cancelled' });
    } catch (error) {
        res.status(500).json({ message: 'Error cancelling' });
    }
};

const getAppointmentSummary = async (req, res) => {
    try {
        // Mock summary since we don't have a full medical notes feature
        res.json({ diagnosis: 'Recovering well. Continue prescribed rest and medication.' });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching summary' });
    }
};

module.exports = {
    bookAppointment,
    getAppointments,
    rescheduleAppointment,
    cancelAppointment,
    getAppointmentSummary
};
