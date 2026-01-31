import TravelAnnouncement from '../models/travelAnnouncement.model.js';
import CarpoolOffer from '../models/carpool.model.js';
import ItemRequest from '../models/itemRequest.model.js';
import { createNotification } from '../services/notification.service.js';

/**
 * Creates a new travel announcement and triggers match finding.
 */
export const createTravelAnnouncement = async (req, res) => {
  try {
    const { userId, origin, destination, travelDateTime, travelMode } = req.body;

    if (!userId || !origin || !destination || !travelDateTime) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const newAnnouncement = new TravelAnnouncement({
      userId,
      origin,
      destination,
      travelDateTime,
      travelMode
    });

    await newAnnouncement.save();

    // After saving, find matches and notify users.
    await findMatchesAndNotify(newAnnouncement);
    await findCarpoolMatchesAndNotify(newAnnouncement);
    await findItemRequestMatchesAndNotify(newAnnouncement);

    res.status(201).json(newAnnouncement);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * Finds matching travel announcements and triggers notifications.
 */
const findMatchesAndNotify = async (newAnnouncement) => {
  const timeWindow = 30 * 60 * 1000; // 30 minutes
  const lowerBound = new Date(newAnnouncement.travelDateTime.getTime() - timeWindow);
  const upperBound = new Date(newAnnouncement.travelDateTime.getTime() + timeWindow);

  const matches = await TravelAnnouncement.find({
    _id: { $ne: newAnnouncement._id },
    userId: { $ne: newAnnouncement.userId },
    origin: newAnnouncement.origin,
    destination: newAnnouncement.destination,
    travelDateTime: { $gte: lowerBound, $lte: upperBound }
  }).populate('userId', 'name');

  if (matches.length > 0) {
    // Notify the user who posted the new announcement
    await createNotification({
      userId: newAnnouncement.userId,
      type: 'TRAVEL_MATCH',
      message: `We found ${matches.length} travel plan(s) matching your trip from ${newAnnouncement.origin} to ${newAnnouncement.destination}.`,
      link: '/travel',
    });

    // Notify the users of the matching announcements
    for (const match of matches) {
      await createNotification({
        userId: match.userId._id,
        type: 'TRAVEL_MATCH',
        message: `A new travel plan from ${newAnnouncement.origin} to ${newAnnouncement.destination} matches your trip.`,
        link: '/travel',
      });
    }
  }
};

/**
 * Finds matching carpool offers and triggers notifications for the traveler.
 */
const findCarpoolMatchesAndNotify = async travelAnnouncement => {
  const timeWindow = 2 * 60 * 60 * 1000; // 2 hours
  const lowerBound = new Date(travelAnnouncement.travelDateTime.getTime() - timeWindow);
  const upperBound = new Date(travelAnnouncement.travelDateTime.getTime() + timeWindow);

  const matchingCarpools = await CarpoolOffer.find({
    origin: travelAnnouncement.origin,
    destination: travelAnnouncement.destination,
    departureTime: { $gte: lowerBound, $lte: upperBound },
    driverId: { $ne: travelAnnouncement.userId }, // Don't match with self
  });

  if (matchingCarpools.length > 0) {
    await createNotification({
      userId: travelAnnouncement.userId,
      type: 'CARPOOL_MATCH',
      message: `We found ${matchingCarpools.length} carpool(s) matching your trip from ${travelAnnouncement.origin} to ${travelAnnouncement.destination}.`,
      link: '/carpool',
    });
  }
};

/**
 * Finds matching item requests for people who could help.
 */
const findItemRequestMatchesAndNotify = async travelAnnouncement => {
  // Find item requests where the location matches the traveler's destination
  const matchingRequests = await ItemRequest.find({
    location: travelAnnouncement.destination,
    status: 'pending',
    requesterId: { $ne: travelAnnouncement.userId },
  });

  if (matchingRequests.length > 0) {
    await createNotification({
      userId: travelAnnouncement.userId,
      type: 'ITEM_REQUEST_MATCH',
      message: `You could help with ${matchingRequests.length} item request(s) at your destination, ${travelAnnouncement.destination}.`,
      link: '/errands',
    });
  }
};

export const getTravelAnnouncements = async (req, res) => {
    try {
        const announcements = await TravelAnnouncement.find().populate('userId', 'name').sort({ travelDateTime: -1 });
        res.status(200).json(announcements);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
