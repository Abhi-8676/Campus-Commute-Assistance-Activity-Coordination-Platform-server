import express from 'express';
import { createTravelAnnouncement, getTravelAnnouncements } from '../controllers/travel.controller.js';

const router = express.Router();

// Route to post a new travel announcement
router.post('/travel-announcements', createTravelAnnouncement);

// Route to get all travel announcements
router.get('/travel-announcements', getTravelAnnouncements);

export default router;
