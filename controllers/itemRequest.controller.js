import ItemRequest from '../models/itemRequest.model.js';

// Create a new item request
export const createItemRequest = async (req, res) => {
  try {
    const { requesterId, itemDescription, requestType, location } = req.body;
    if (!requesterId || !itemDescription || !requestType) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const newItemRequest = new ItemRequest({
      requesterId,
      itemDescription,
      requestType,
      location,
    });
    await newItemRequest.save();
    await newItemRequest.populate('requesterId', 'name');
    res.status(201).json(newItemRequest);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all open item requests
export const getItemRequests = async (req, res) => {
  try {
    const requests = await ItemRequest.find({ status: 'open' })
      .populate('requesterId', 'name') // Assumes User model has a 'name' field
      .sort({ createdAt: -1 });
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Accept an item request
export const acceptItemRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { fulfillerId } = req.body; // The user who is accepting the request

    if (!fulfillerId) {
        return res.status(400).json({ message: 'Fulfiller ID is required' });
    }

    const request = await ItemRequest.findById(id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.status !== 'open') {
      return res.status(400).json({ message: 'Request is not open for acceptance' });
    }

    if (request.requesterId.toString() === fulfillerId) {
        return res.status(400).json({ message: 'You cannot accept your own request' });
    }

    request.status = 'accepted';
    request.fulfillerId = fulfillerId;
    await request.save();

    await request.populate('requesterId', 'name');
    await request.populate('fulfillerId', 'name');

    res.status(200).json(request);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};