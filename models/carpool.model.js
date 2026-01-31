import mongoose from 'mongoose';

const passengerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' }
});

const carpoolSchema = new mongoose.Schema({
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  departureTime: { type: Date, required: true },
  seatsAvailable: { type: Number, required: true, min: 1 },
  modeOfTravel: { type: String, default: 'Car' },
  passengers: [passengerSchema]
}, { timestamps: true });

const Carpool = mongoose.model('Carpool', carpoolSchema);
export default Carpool;