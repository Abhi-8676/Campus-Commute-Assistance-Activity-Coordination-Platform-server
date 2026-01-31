import Carpool from '../models/carpool.model.js';

// Create a new carpool offer
export const createCarpoolOffer = async (req, res) => {
  try {
    const { driverId, origin, destination, departureTime, seatsAvailable, modeOfTravel } = req.body;
    const newOffer = new Carpool({ driverId, origin, destination, departureTime, seatsAvailable, modeOfTravel });
    await newOffer.save();
    await newOffer.populate('driverId', 'name');
    res.status(201).json(newOffer);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all open carpool offers
export const getCarpoolOffers = async (req, res) => {
  try {
    const offers = await Carpool.find({ departureTime: { $gt: new Date() }, seatsAvailable: { $gt: 0 } })
      .populate('driverId', 'name')
      .populate('passengers.userId', 'name')
      .sort({ departureTime: 1 });
    res.status(200).json(offers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Request to join a carpool
export const requestToJoinCarpool = async (req, res) => {
  try {
    const { carpoolId } = req.params;
    const { userId } = req.body; // ID of the user requesting
    const carpool = await Carpool.findById(carpoolId);
    if (!carpool) return res.status(404).json({ message: 'Carpool not found' });
    if (carpool.driverId.toString() === userId) return res.status(400).json({ message: 'You cannot join your own carpool' });
    if (carpool.passengers.some(p => p.userId.toString() === userId)) return res.status(400).json({ message: 'You have already sent a request' });

    carpool.passengers.push({ userId });
    await carpool.save();
    await carpool.populate('driverId', 'name');
    await carpool.populate('passengers.userId', 'name');
    res.status(200).json(carpool);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Manage a carpool join request (accept/decline)
export const manageCarpoolRequest = async (req, res) => {
  try {
    const { carpoolId, passengerId } = req.params;
    const { status } = req.body; // 'accepted' or 'declined'
    const carpool = await Carpool.findById(carpoolId);
    if (!carpool) return res.status(404).json({ message: 'Carpool not found' });

    const passenger = carpool.passengers.id(passengerId);
    if (!passenger) return res.status(404).json({ message: 'Passenger request not found' });

    if (status === 'accepted') {
      if (carpool.seatsAvailable < 1) return res.status(400).json({ message: 'No seats available' });
      passenger.status = 'accepted';
      carpool.seatsAvailable -= 1;
    } else if (status === 'declined') {
      passenger.status = 'declined';
    } else {
      return res.status(400).json({ message: 'Invalid status' });
    }

    await carpool.save();
    await carpool.populate('driverId', 'name');
    await carpool.populate('passengers.userId', 'name');
    res.status(200).json(carpool);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};