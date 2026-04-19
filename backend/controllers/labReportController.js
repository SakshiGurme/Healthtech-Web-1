const LabReport = require('../models/LabReport');

const getReports = async (req, res) => {
    try {
        const { status, from, to, search } = req.query;
        let query = { patient_id: req.user._id };

        if (status) {
            query.status = status;
        }

        if (search) {
            query.test_name = { $regex: search, $options: 'i' };
        }

        if (from || to) {
            query.date = {};
            if (from) query.date.$gte = new Date(from);
            // Include entire end date by setting to end of day if 'to' is provided
            if (to) {
                const toDate = new Date(to);
                toDate.setHours(23, 59, 59, 999);
                query.date.$lte = toDate;
            }
        }

        const reports = await LabReport.find(query)
            .populate('doctor_id', 'name specialty')
            .sort({ date: -1 });

        const formatted = reports.map(r => ({
            id: r._id,
            test_name: r.test_name,
            doctor_name: r.doctor_id ? r.doctor_id.name : 'Unknown',
            date: r.date,
            status: r.status,
            results: r.results
        }));

        res.json({ reports: formatted });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching lab reports' });
    }
};

const getReportById = async (req, res) => {
    try {
        const report = await LabReport.findOne({ _id: req.params.id, patient_id: req.user._id })
            .populate('doctor_id', 'name specialty');
            
        if (!report) {
            return res.status(404).json({ message: 'Lab report not found' });
        }

        res.json({
            id: report._id,
            test_name: report.test_name,
            doctor_name: report.doctor_id ? report.doctor_id.name : 'Unknown',
            date: report.date,
            status: report.status,
            lab_name: report.lab_name,
            sample_type: report.sample_type,
            remarks: report.remarks,
            file_url: report.file_url,
            results: report.results
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching lab report details' });
    }
};

module.exports = {
    getReports,
    getReportById
};
