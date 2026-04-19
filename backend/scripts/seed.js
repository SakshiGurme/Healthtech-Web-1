const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const LabReport = require('../models/LabReport');
const Bill = require('../models/Bill');

dotenv.config({ path: __dirname + '/../.env' });

const doctors = [
    { name: 'Alice Smith', specialty: 'Cardiologist', experience: 12, rating: 4.8, reviews: 145, fee: 1200, license_no: 'MED123', bio: 'Expert in heart-related conditions with a holistic approach to cardiovascular health.', tags: ['Heart', 'BP'], locationType: 'Both' },
    { name: 'Bob Jones', specialty: 'Dermatologist', experience: 8, rating: 4.5, reviews: 89, fee: 800, license_no: 'MED456', bio: 'Specializing in skin, hair and nail diseases.', tags: ['Skin', 'Acne'], locationType: 'In-clinic' },
    { name: 'Charlie Ray', specialty: 'General Physician', experience: 15, rating: 4.9, reviews: 312, fee: 500, license_no: 'MED789', bio: 'Family doctor experienced in treating common viral and bacterial infections.', tags: ['Fever', 'Cough'], locationType: 'Both' },
    { name: 'Diana Prince', specialty: 'Pediatrician', experience: 10, rating: 4.7, reviews: 104, fee: 900, license_no: 'MED987', bio: 'Dedicated to children\'s health and vaccination.', tags: ['Child', 'Vaccine'], locationType: 'Online' }
];

const seedData = async () => {
    try {
        await connectDB();
        
        console.log('Clearing old data...');
        // Only clear the non-user data to not mess up authentication if the user already registered
        await Doctor.deleteMany();
        await Appointment.deleteMany();
        await Prescription.deleteMany();
        await LabReport.deleteMany();
        await Bill.deleteMany();

        console.log('Inserting Doctors...');
        const createdDoctors = await Doctor.insertMany(doctors);

        console.log('Finding user to attach records...');
        // Try getting sakshi's account or fallback to any user
        let user = await User.findOne({ email: 'sakshigurme@gmail.com' });
        if (!user) user = await User.findOne();
        
        
        if (user) {
            console.log('Seeding patient data...');
            // Insert 2 appointments
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const dateStr = tomorrow.toISOString().split('T')[0];

            await Appointment.create([
                { patient_id: user._id, doctor_id: createdDoctors[0]._id, date: dateStr, time: '10:00 AM', type: 'in-clinic', reason: 'Routine Checkup', status: 'upcoming' },
                { patient_id: user._id, doctor_id: createdDoctors[2]._id, date: dateStr, time: '02:00 PM', type: 'online', reason: 'Fever', status: 'upcoming' }
            ]);

            // Insert 1 prescription
            await Prescription.create({
                patient_id: user._id, doctor_id: createdDoctors[2]._id, doctor_name: createdDoctors[2].name,
                medicines: [ { name: 'Paracetamol', dosage: '500mg', frequency: 'Twice a day' } ],
                status: 'active'
            });

            // Insert 2 lab reports
            await LabReport.create([
                { patient_id: user._id, test_name: 'Complete Blood Count (CBC)', status: 'Normal' },
                { patient_id: user._id, test_name: 'Lipid Profile', status: 'High' }
            ]);

            // Insert 1 pending bill
            await Bill.create({ patient_id: user._id, amount: 1500, description: 'Consultation + Tests', status: 'pending' });

            // Update user health stats optionally
            user.healthData = { bloodPressure: '120/80', bloodSugar: '95', heartRate: '75', height: '175cm', weight: '70kg' };
            user.bloodGroup = 'O+';
            await user.save();
        } else {
            console.log('patient@demo.com user not found. Run backend, register the user on frontend, then re-run seed script for full dashboard data.');
        }

        console.log('Seeding successful!');
        process.exit();
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedData();
