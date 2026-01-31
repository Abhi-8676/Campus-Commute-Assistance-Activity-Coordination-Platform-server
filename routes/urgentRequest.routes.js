import express from 'express';
import {
  createUrgentRequest,
  getUrgentRequests,
  updateUrgentRequestStatus,
} from '../controllers/urgentRequest.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.route('/urgent-requests').post(protect, createUrgentRequest).get(protect, getUrgentRequests);
router.route('/urgent-requests/:id/status').put(protect, updateUrgentRequestStatus);

export default router;