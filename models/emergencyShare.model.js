import mongoose from 'mongoose';

const emergencyShareSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  // For simplicity, this can be extended to share with roles like 'admin'
  sharedWith: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
  },
  expiresAt: {
    type: Date,
    required: true,
    // TTL index to automatically delete documents after they expire
    index: { expires: '1m' },
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

emergencyShareSchema.index({ location: '2dsphere' });

const EmergencyShare = mongoose.model('EmergencyShare', emergencyShareSchema);

export default EmergencyShare;