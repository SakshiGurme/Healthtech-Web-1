const Prescription = require('../models/Prescription');

const getPrescriptions = async (req, res) => {
    try {
        const { status } = req.query; // 'active' or 'expired'
        let query = { patient_id: req.user._id };

        const now = new Date();
        if (status === 'active') {
            query.valid_until = { $gte: now };
        } else if (status === 'expired') {
            query.valid_until = { $lt: now };
        }

        const prescriptions = await Prescription.find(query)
            .populate('doctor_id', 'name specialty')
            .sort({ date: -1 });

        const formatted = prescriptions.map(rx => ({
            id: rx._id,
            doctor_name: rx.doctor_id ? rx.doctor_id.name : 'Unknown',
            specialty: rx.doctor_id ? rx.doctor_id.specialty : '',
            date: rx.date,
            valid_until: rx.valid_until,
            diagnosis: rx.diagnosis,
            medicines: rx.medicines,
            general_notes: rx.general_notes,
            status: rx.valid_until >= now ? 'active' : 'expired'
        }));

        res.json({ prescriptions: formatted });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching prescriptions' });
    }
};

const getPrescriptionById = async (req, res) => {
    try {
        const rx = await Prescription.findOne({ _id: req.params.id, patient_id: req.user._id })
            .populate('doctor_id', 'name specialty');
            
        if (!rx) {
            return res.status(404).json({ message: 'Prescription not found' });
        }

        const now = new Date();
        res.json({
            id: rx._id,
            doctor_name: rx.doctor_id ? rx.doctor_id.name : 'Unknown',
            specialty: rx.doctor_id ? rx.doctor_id.specialty : '',
            date: rx.date,
            valid_until: rx.valid_until,
            diagnosis: rx.diagnosis,
            medicines: rx.medicines,
            general_notes: rx.general_notes,
            status: rx.valid_until >= now ? 'active' : 'expired'
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching prescription details' });
    }
};

module.exports = {
    getPrescriptions,
    getPrescriptionById
};
