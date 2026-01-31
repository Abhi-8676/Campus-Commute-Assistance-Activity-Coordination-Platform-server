import mongoose from 'mongoose';

const historyEntrySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

const urgentRequestSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'acknowledged', 'in_progress', 'resolved', 'cancelled'],
      default: 'pending',
    },
    location: { type: String },
    responder: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    history: [historyEntrySchema],
  },
  { timestamps: true }
);

const UrgentRequest = mongoose.model('UrgentRequest', urgentRequestSchema);
export default UrgentRequest;