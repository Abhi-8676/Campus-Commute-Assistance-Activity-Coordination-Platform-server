import express from 'express';
import {
  createGroupOrder,
  getGroupOrders,
  requestOnGroupOrder,
  manageGroupOrderRequest
} from '../controllers/groupOrder.controller.js';

const router = express.Router();

router.post('/group-orders', createGroupOrder);
router.get('/group-orders', getGroupOrders);
router.post('/group-orders/:orderId/request', requestOnGroupOrder);
router.put('/group-orders/:orderId/sub-requests/:subRequestId', manageGroupOrderRequest);

export default router;