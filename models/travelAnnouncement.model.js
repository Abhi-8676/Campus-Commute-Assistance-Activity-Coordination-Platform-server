import mongoose from 'mongoose';

const travelAnnouncementSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  origin: {
    type: String,
    required: true
  },
  destination: {
    type: String,
    required: true
  },
  travelDateTime: {
    type: Date,
    required: true
  },
  travelMode: {
    type: String,
    enum: ['car', 'bus', 'train', 'walk', 'other'],
    default: 'other'
  }
}, { timestamps: true });

const TravelAnnouncement = mongoose.model('TravelAnnouncement', travelAnnouncementSchema);

export default TravelAnnouncement;
