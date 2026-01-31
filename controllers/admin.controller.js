import AuditLog from '../models/auditLog.model.js';
import EmergencyShare from '../models/emergencyShare.model.js';

// @desc    Get all active emergency shares (Admin only)
// @route   GET /api/admin/active-shares
// @access  Admin
const getActiveShares = async (req, res) => {
  try {
    const activeShares = await EmergencyShare.find({
      isActive: true,
      expiresAt: { $gt: new Date() },
    }).populate('user', 'name');

    res.status(200).json(activeShares);
  } catch (error) {
    console.error('Error getting active shares:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all audit logs (Admin only)
// @route   GET /api/admin/audit-logs
// @access  Admin
const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find({})
      .populate('user', 'name')
      .populate('targetUser', 'name')
      .sort({ createdAt: -1 })
      .limit(100); // Limit to last 100 logs for performance

    res.json(logs);
  } catch (error) {
    console.error('Error getting audit logs:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export { getActiveShares, getAuditLogs };