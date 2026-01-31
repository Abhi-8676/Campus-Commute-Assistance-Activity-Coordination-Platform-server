import mongoose from 'mongoose';

const subRequestSchema = new mongoose.Schema({
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: { type: [String], required: true },
  status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' }
});

const groupOrderSchema = new mongoose.Schema({
  ordererId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  platform: { type: String, required: true, enum: ['Zomato', 'Swiggy', 'Blinkit', 'Other'] },
  storeName: String,
  status: { type: String, enum: ['open', 'locked', 'completed'], default: 'open' },
  subRequests: [subRequestSchema]
}, { timestamps: true });

const GroupOrder = mongoose.model('GroupOrder', groupOrderSchema);
export default GroupOrder;