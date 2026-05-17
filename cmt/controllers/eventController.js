const Event = require('../models/Event');

exports.getAllEvents = async (req, res) => {
    try {
        const events = await Event.findAll();
        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.createEvent = async (req, res) => {
    try {
        const { title, description, date, venue, seats } = req.body;
        if (!title || !description || !date || !venue || !seats) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        const insertId = await Event.create(title, description, date, venue, seats);
        res.status(201).json({ message: 'Event created successfully', id: insertId });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getEventById = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        res.status(200).json(event);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getEventAttendees = async (req, res) => {
    try {
        const eventId = req.params.id;
        const attendees = await Event.getAttendees(eventId);
        res.status(200).json(attendees);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching attendees', error: error.message });
    }
};
