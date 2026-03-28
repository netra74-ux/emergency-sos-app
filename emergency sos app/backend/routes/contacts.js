const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const User = require('../models/User');

// POST /api/contacts/add
router.post('/add', authMiddleware, async (req, res) => {
  try {
    const { name, phone } = req.body;
    const userId = req.userData.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.contacts.push({ name, phone });
    await user.save();

    res.status(200).json({ message: 'Contact added successfully', contacts: user.contacts });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add contact', error: error.message });
  }
});

// GET /api/contacts
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.userData.userId;
    const user = await User.findById(userId).select('contacts');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json(user.contacts);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch contacts', error: error.message });
  }
});

// DELETE /api/contacts/:contactId
router.delete('/:contactId', authMiddleware, async (req, res) => {
  try {
    const userId = req.userData.userId;
    const contactId = req.params.contactId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.contacts = user.contacts.filter(contact => contact._id.toString() !== contactId);
    await user.save();

    res.status(200).json({ message: 'Contact deleted successfully', contacts: user.contacts });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete contact', error: error.message });
  }
});

module.exports = router;
