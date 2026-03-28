const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const SOSLog = require('../models/SOSLog');
const User = require('../models/User');
const twilio = require('twilio');

// Initialize Twilio client
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

// POST /api/sos/trigger
router.post('/trigger', authMiddleware, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const userId = req.userData.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Create SOS Log
    const newSOSLog = new SOSLog({
      userId,
      location: { latitude, longitude }
    });
    await newSOSLog.save();

    // Trigger Community Alerts (Mock)
    // In a real app, this would notify users within a certain radius
    console.log(`COMMUNITY ALERT: User ${user.name} triggered SOS at ${latitude}, ${longitude}`);

    // Send SMS alerts (Twilio)
    const googleMapsLink = `https://maps.google.com/?q=${latitude},${longitude}`;
    const message = `🚨 EMERGENCY! ${user.name} needs help.\nLocation: ${googleMapsLink}`;

    if (twilioClient) {
      const promises = user.contacts.map(contact => {
        return twilioClient.messages.create({
          body: message,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: contact.phone
        });
      });
      await Promise.all(promises);
    }

    res.status(200).json({ message: 'SOS alert triggered successfully', logId: newSOSLog._id });
  } catch (error) {
    res.status(500).json({ message: 'Failed to trigger SOS', error: error.message });
  }
});

// GET /api/sos/logs
router.get('/logs', authMiddleware, async (req, res) => {
  try {
    const userId = req.userData.userId;
    const logs = await SOSLog.find({ userId }).sort({ timestamp: -1 });
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch SOS logs', error: error.message });
  }
});

module.exports = router;
