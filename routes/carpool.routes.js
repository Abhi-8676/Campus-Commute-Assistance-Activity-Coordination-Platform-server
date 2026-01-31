import express from 'express';
import {
  createCarpoolOffer,
  getCarpoolOffers,
  requestToJoinCarpool,
  manageCarpoolRequest
} from '../controllers/carpool.controller.js';

const router = express.Router();

router.post('/carpools', createCarpoolOffer);
router.get('/carpools', getCarpoolOffers);
router.post('/carpools/:carpoolId/request', requestToJoinCarpool);
router.put('/carpools/:carpoolId/passengers/:passengerId', manageCarpoolRequest);

export default router;