const Registration = require('../models/Registration');
const User = require('../models/User');
const Event = require('../models/Event');
const emailService = require('../utils/emailService');

exports.registerForEvent = async (req, res) => {
    try {
        const userId = req.user.id;
        const { eventId, studentId, collegeName, department, year } = req.body;

        if (!eventId || !studentId || !collegeName || !department || !year) {
            return res.status(400).json({ message: 'All registration form fields are required' });
        }

        const registrationId = await Registration.registerUserForEvent(userId, eventId, studentId, collegeName, department, year);

        // Send confirmation email asynchronously (no await to prevent blocking the response)
        (async () => {
            try {
                const user = await User.findById(userId);
                const event = await Event.findById(eventId);
                
                if (user && event) {
                    await emailService.sendRegistrationEmail(
                        user.email,
                        user.name,
                        event,
                        { studentId, collegeName, department, year }
                    );
                }
            } catch (err) {
                console.error("Failed to send registration confirmation email asynchronously:", err);
            }
        })();

        res.status(201).json({ message: 'Successfully registered for event', registrationId });
    } catch (error) {
        if (error.message === 'Already registered for this event' || error.message === 'No seats available') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getMyRegistrations = async (req, res) => {
    try {
        const userId = req.user.id;
        const registrations = await Registration.getUserRegistrations(userId);
        res.status(200).json(registrations);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.cancelRegistration = async (req, res) => {
    try {
        const userId = req.user.id;
        const eventId = req.params.eventId;
        
        const success = await Registration.cancelRegistration(userId, eventId);
        if (!success) {
            return res.status(400).json({ message: 'Cancellation failed or already cancelled' });
        }
        res.status(200).json({ message: 'Successfully cancelled registration' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
