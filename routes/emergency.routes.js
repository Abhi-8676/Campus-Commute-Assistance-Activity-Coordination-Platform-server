import express from 'express';
import { startSharing, updateLocation, stopSharing, getSharedLocation } from '../controllers/emergency.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Route to start a new location share session
router.post('/share', protect, startSharing);

// Route to update the location for a share session
router.put('/share/:shareId', protect, updateLocation);

// Route to stop a share session
router.post('/stop/:shareId', protect, stopSharing);

// Route for authorized users to view a shared location
router.get('/view/:shareId', protect, getSharedLocation);

export default router;