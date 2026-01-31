import express from 'express';
import {
  createItemRequest,
  getItemRequests,
  acceptItemRequest,
} from '../controllers/itemRequest.controller.js';

const router = express.Router();

router.post('/item-requests', createItemRequest);
router.get('/item-requests', getItemRequests);
router.put('/item-requests/:id/accept', acceptItemRequest);

export default router;