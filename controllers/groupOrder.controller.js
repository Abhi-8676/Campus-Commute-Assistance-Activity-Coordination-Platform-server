import GroupOrder from '../models/groupOrder.model.js';

// Create a new group order
export const createGroupOrder = async (req, res) => {
  try {
    const { ordererId, platform, storeName } = req.body;
    const newOrder = new GroupOrder({ ordererId, platform, storeName });
    await newOrder.save();
    await newOrder.populate('ordererId', 'name');
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all open group orders
export const getGroupOrders = async (req, res) => {
  try {
    const orders = await GroupOrder.find({ status: 'open' })
      .populate('ordererId', 'name')
      .populate('subRequests.requesterId', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error){
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add a sub-request to a group order
export const requestOnGroupOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { requesterId, items } = req.body;
    const order = await GroupOrder.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'open') return res.status(400).json({ message: 'Order is not open for requests' });

    order.subRequests.push({ requesterId, items });
    await order.save();
    await order.populate('ordererId', 'name');
    await order.populate('subRequests.requesterId', 'name');
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Manage a sub-request (accept/decline)
export const manageGroupOrderRequest = async (req, res) => {
  try {
    const { orderId, subRequestId } = req.params;
    const { status } = req.body; // 'accepted' or 'declined'
    const order = await GroupOrder.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const subRequest = order.subRequests.id(subRequestId);
    if (!subRequest) return res.status(404).json({ message: 'Sub-request not found' });

    if (status === 'accepted' || status === 'declined') {
      subRequest.status = status;
    } else {
      return res.status(400).json({ message: 'Invalid status' });
    }

    await order.save();
    await order.populate('ordererId', 'name');
    await order.populate('subRequests.requesterId', 'name');
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};