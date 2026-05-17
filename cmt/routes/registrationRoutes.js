const express = require('express');
const router = express.Router();
const registrationController = require('../controllers/registrationController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/', authMiddleware, registrationController.registerForEvent);
router.get('/me', authMiddleware, registrationController.getMyRegistrations);
router.delete('/:eventId', authMiddleware, registrationController.cancelRegistration);

module.exports = router;
