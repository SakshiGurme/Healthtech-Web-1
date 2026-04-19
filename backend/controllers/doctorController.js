const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

const getDoctors = async (req, res) => {
    try {
        const { search, specialty, location, sort } = req.query;

        let query = {};
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }
        if (specialty) {
            query.specialty = specialty;
        }
        if (location) {
            query.locationType = { $in: [location, 'Both'] }; // Both matches online & in-clinic
        }

        let doctorsFound = await Doctor.find(query);

        // Sort locally for slightly more complex handling if needed, or by simple field
        if (sort === 'rating') doctorsFound.sort((a, b) => b.rating - a.rating);
        else if (sort === 'fee_asc') doctorsFound.sort((a, b) => a.fee - b.fee);
        else if (sort === 'fee_desc') doctorsFound.sort((a, b) => b.fee - a.fee);
        else if (sort === 'experience') doctorsFound.sort((a, b) => b.experience - a.experience);
        // Map _id to id
        const mappedDoctors = doctorsFound.map(d => ({
            id: d._id,
            name: `Dr. ${d.name}`,
            specialty: d.specialty,
            experience: d.experience,
            rating: d.rating,
            reviews: d.reviews,
            fee: d.fee,
            availability: d.availability,
            tags: d.tags,
            locationType: d.locationType
        }));

        res.json({ doctors: mappedDoctors });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching doctors' });
    }
};

const getSpecialties = async (req, res) => {
    try {
        const specialties = await Doctor.distinct("specialty");
        const formatted = specialties.map(s => ({ name: s, id: s }));
        res.json(formatted);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching specialties' });
    }
};

const getDoctorById = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found' });
        }
        res.json({
            id: doctor._id,
            name: `Dr. ${doctor.name}`,
            specialty: doctor.specialty,
            experience: doctor.experience,
            rating: doctor.rating,
            reviews: doctor.reviews,
            fee: doctor.fee,
            license_no: doctor.license_no,
            bio: doctor.bio,
            availability: doctor.availability
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching doctor details' });
    }
};

const getDoctorSlots = async (req, res) => {
    try {
        const { date } = req.query; // YYYY-MM-DD
        const doctorId = req.params.id;

        if (!date) {
            return res.status(400).json({ message: 'Date is required' });
        }

        // Generate base slots
        const baseSlots = ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'];

        // Find booked appointments for this doctor on this date
        const bookedAppointments = await Appointment.find({ doctor_id: doctorId, date, status: { $ne: 'cancelled' } });
        const bookedTimes = bookedAppointments.map(a => a.time);

        const slots = baseSlots.map(time => ({
            time,
            available: !bookedTimes.includes(time)
        }));

        res.json({ slots });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching slots' });
    }
};

module.exports = {
    getDoctors,
    getSpecialties,
    getDoctorById,
    getDoctorSlots
};
