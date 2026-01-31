import Notification from '../models/notification.model.js';

/**
 * Creates a notification if a similar unread one doesn't already exist.
 * This helps prevent spamming users with duplicate notifications.
 */
export const createNotification = async ({
  userId,
  type,
  message,
  link,
}) => {
  try {
    const existingNotification = await Notification.findOne({
      user: userId,
      message,
      read: false,
    });

    if (existingNotification) {
      return;
    }

    await Notification.create({ user: userId, type, message, link });
  } catch (error) {
    console.error('Failed to create notification:', error);
  }
};