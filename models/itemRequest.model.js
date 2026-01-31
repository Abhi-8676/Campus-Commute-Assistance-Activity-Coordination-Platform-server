import mongoose from 'mongoose';

const itemRequestSchema = new mongoose.Schema({
  requesterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  itemDescription: {
    type: String,
    required: true,
  },
  requestType: {
    type: String,
    enum: ['borrow', 'purchase', 'errand'],
    required: true,
  },
  location: {
    type: String,
  },
  status: {
    type: String,
    enum: ['open', 'accepted', 'completed', 'cancelled'],
    default: 'open',
  },
  fulfillerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, { timestamps: true });

const ItemRequest = mongoose.model('ItemRequest', itemRequestSchema);

export default ItemRequest;