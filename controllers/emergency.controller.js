import EmergencyShare from '../models/emergencyShare.model.js';
import { logAction } from '../services/audit.service.js';

// @desc    Start sharing location
// @route   POST /api/emergency/share
// @access  Private
const startSharing = async (req, res) => {
  const { latitude, longitude, sharedWithUserIds, durationMinutes = 60 } = req.body;
  const userId = req.user.id; // Assuming auth middleware sets req.user

  if (!latitude || !longitude) {
    return res.status(400).json({ message: 'Latitude and longitude are required.' });
  }

  try {
    const expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000);

    const newShare = new EmergencyShare({
      user: userId,
      sharedWith: sharedWithUserIds || [], // Can be an array of user IDs
      location: {
        coordinates: [longitude, latitude],
      },
      expiresAt,
    });

    const savedShare = await newShare.save();

    // Audit Log
    await logAction({
      user: userId,
      action: 'EMERGENCY_SHARE_STARTED',
      targetResource: savedShare._id,
    });

    res.status(201).json(savedShare);
  } catch (error) {
    console.error('Error starting location share:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update live location
// @route   PUT /api/emergency/share/:shareId
// @access  Private
const updateLocation = async (req, res) => {
  const { shareId } = req.params;
  const { latitude, longitude } = req.body;
  const userId = req.user.id;

  if (!latitude || !longitude) {
    return res.status(400).json({ message: 'Latitude and longitude are required.' });
  }

  try {
    const share = await EmergencyShare.findById(shareId);

    if (!share) {
      return res.status(404).json({ message: 'Share session not found.' });
    }

    if (share.user.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to update this share.' });
    }

    if (!share.isActive || new Date() > share.expiresAt) {
      return res.status(400).json({ message: 'This share session has expired or is inactive.' });
    }

    share.location.coordinates = [longitude, latitude];
    await share.save();

    res.status(200).json({ message: 'Location updated.' });
  } catch (error) {
    console.error('Error updating location:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Stop sharing location
// @route   POST /api/emergency/stop/:shareId
// @access  Private
const stopSharing = async (req, res) => {
  const { shareId } = req.params;
  const userId = req.user.id;

  try {
    const share = await EmergencyShare.findById(shareId);

    if (!share) {
      return res.status(404).json({ message: 'Share session not found.' });
    }

    if (share.user.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to stop this share.' });
    }

    share.isActive = false;
    await share.save();

    // Audit Log
    await logAction({
      user: userId,
      action: 'EMERGENCY_SHARE_STOPPED',
      targetResource: share._id,
    });

    res.status(200).json({ message: 'Location sharing stopped.' });
  } catch (error) {
    console.error('Error stopping location share:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get shared location
// @route   GET /api/emergency/view/:shareId
// @access  Private
const getSharedLocation = async (req, res) => {
  const { shareId } = req.params;
  const requestor = req.user; // The user making the request

  try {
    const share = await EmergencyShare.findById(shareId).populate('user', 'name role');

    if (!share) {
      return res.status(404).json({ message: 'Share session not found.' });
    }

    const isOwner = share.user._id.toString() === requestor.id;
    const isSharedWith = share.sharedWith.some(id => id.toString() === requestor.id);
    const isAdmin = requestor.role === 'admin';

    // Role-based visibility check
    if (!isOwner && !isSharedWith && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to view this location.' });
    }

    if (!share.isActive || new Date() > share.expiresAt) {
      return res.status(410).json({ message: 'This share session is no longer available.' });
    }

    // Audit Log for admin oversight (if viewer is not the owner)
    if (!isOwner) {
      await logAction({
        user: requestor.id,
        action: 'EMERGENCY_SHARE_VIEWED',
        targetUser: share.user._id,
        targetResource: share._id,
        details: { viewerRole: requestor.role }
      });
    }

    res.status(200).json(share);
  } catch (error) {
    console.error('Error getting shared location:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all active emergency shares (Admin only)
// @route   GET /api/emergency/shares/active
// @access  Admin
const getActiveShares = async (req, res) => {
  try {
    const activeShares = await EmergencyShare.find({
      isActive: true,
      expiresAt: { $gt: new Date() }
    }).populate('user', 'name');

    res.status(200).json(activeShares);
  } catch (error) {
    console.error('Error getting active shares:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export { startSharing, updateLocation, stopSharing, getSharedLocation };