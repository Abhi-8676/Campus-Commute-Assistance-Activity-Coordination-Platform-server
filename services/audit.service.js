import AuditLog from '../models/auditLog.model.js';

export const logAction = async ({ user, action, targetUser, targetResource, details }) => {
  try {
    await AuditLog.create({
      user,
      action,
      targetUser,
      targetResource,
      details
    });
  } catch (error) {
    // In a real app, you might have a more robust logging system for audit failures.
    console.error('Failed to create audit log:', error);
  }
};