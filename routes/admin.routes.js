import express from 'express';
import { getActiveShares, getAuditLogs } from '../controllers/admin.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { admin } from '../middleware/admin.middleware.js';

const router = express.Router();

router.get('/active-shares', protect, admin, getActiveShares);
router.get('/audit-logs', protect, admin, getAuditLogs);

export default router;