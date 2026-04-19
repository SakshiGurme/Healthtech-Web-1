const User = require('../models/User');

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        
        res.json({
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phoneNumber,
            dob: user.dateOfBirth,
            gender: user.gender,
            blood_group: user.bloodGroup,
            address: user.healthData?.address || '',
            allergies: user.healthData?.allergies || '',
            conditions: user.healthData?.conditions || '',
            weight: user.healthData?.weight || '',
            height: user.healthData?.height || ''
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching profile' });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { name, phone, address, blood_group, allergies, conditions } = req.body;
        
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (name) user.name = name;
        if (phone) user.phoneNumber = phone;
        if (blood_group) user.bloodGroup = blood_group;
        
        // Ensure healthData exists
        if (!user.healthData) user.healthData = {};
        
        if (address !== undefined) user.healthData.address = address;
        if (allergies !== undefined) user.healthData.allergies = allergies;
        if (conditions !== undefined) user.healthData.conditions = conditions;

        await user.save();
        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating profile', error: error.message });
    }
};

// Assuming they already have an updatePassword endpoint inside auth/profile, but if not we can add it later.
// Profile page has PUT /api/profile/password Body: { current_password, new_password }
const updatePassword = async (req, res) => {
    try {
        const { current_password, new_password } = req.body;
        const user = await User.findById(req.user._id).select('+password');
        
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (!(await user.matchPassword(current_password))) {
            return res.status(400).json({ message: 'Incorrect current password' });
        }

        user.password = new_password; // Handled by pre-save hook
        await user.save();

        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating password', error: error.message });
    }
};

module.exports = {
    getProfile,
    updateProfile,
    updatePassword
};
