import UrgentRequest from '../models/urgentRequest.model.js';
import User from '../models/user.model.js';
import { createNotification } from '../services/notification.service.js';

// @desc    Create a new urgent request
// @route   POST /api/urgent-requests
// @access  Private
export const createUrgentRequest = async (req, res) => {
  const { title, description, urgency, location } = req.body;
  const requester = req.user.id;

  try {
    const newRequest = new UrgentRequest({
      requester,
      title,
      description,
      urgency,
      location,
      history: [{ status: 'pending', updatedBy: requester }],
    });

    await newRequest.save();

    // For high-priority requests, notify all admins
    if (urgency === 'high' || urgency === 'critical') {
      const admins = await User.find({ role: 'admin' });
      for (const admin of admins) {
        await createNotification({
          userId: admin._id,
          type: 'URGENT_REQUEST', // This type needs to be added to the enum
          message: `A new '${urgency}' priority request has been created: "${title}"`,
          link: '/urgent-help', // A new page for this feature
        });
      }
    }

    res.status(201).json(newRequest);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all active urgent requests
// @route   GET /api/urgent-requests
// @access  Private
export const getUrgentRequests = async (req, res) => {
  try {
    const requests = await UrgentRequest.find({
      status: { $in: ['pending', 'acknowledged', 'in_progress'] },
    })
      .populate('requester', 'name')
      .populate('responder', 'name')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update the status of an urgent request
// @route   PUT /api/urgent-requests/:id/status
// @access  Private
export const updateUrgentRequestStatus = async (req, res) => {
  const { status } = req.body;
  const userId = req.user.id;

  try {
    const request = await UrgentRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Basic authorization: only requester, responder, or admin can update
    const isAdmin = req.user.role === 'admin';
    const isRequester = request.requester.toString() === userId;
    const isResponder = request.responder?.toString() === userId;

    if (!isAdmin && !isRequester && !isResponder) {
      return res.status(403).json({ message: 'Not authorized to update this request' });
    }

    // If a user is responding, assign them
    if (status === 'acknowledged' && !request.responder) {
      request.responder = userId;
    }

    request.status = status;
    request.history.push({ status, updatedBy: userId });

    await request.save();

    // Populate for the response
    const populatedRequest = await UrgentRequest.findById(request._id)
      .populate('requester', 'name')
      .populate('responder', 'name');

    res.json(populatedRequest);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};