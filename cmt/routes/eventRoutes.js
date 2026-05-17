const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');

const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

router.get('/', eventController.getAllEvents);
router.get('/:id', eventController.getEventById);
router.get('/:id/attendees', authMiddleware, adminMiddleware, eventController.getEventAttendees);
router.post('/', authMiddleware, adminMiddleware, eventController.createEvent);

module.exports = router;
