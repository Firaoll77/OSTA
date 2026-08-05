const express = require('express');
const Message = require('../models/message');
const router = express.Router();

// POST /contact - Submit a new contact message
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    // Create new message
    const newMessage = new Message({
      name,
      email,
      subject,
      message
    });

    await newMessage.save();

    res.status(201).json({
      message: 'Message sent successfully',
      id: newMessage._id
    });

  } catch (error) {
    console.error('Error saving contact message:', error);
    res.status(500).json({
      message: 'Failed to send message. Please try again.'
    });
  }
});

// GET /contact - Get all contact messages (admin only)
router.get('/', async (req, res) => {
  try {
    const messages = await Message.find()
      .sort({ createdAt: -1 })
      .lean();

    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      message: 'Failed to fetch messages'
    });
  }
});

// PUT /contact/:id/read - Mark message as read (admin only)
router.put('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    
    const message = await Message.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({
        message: 'Message not found'
      });
    }

    res.json({
      message: 'Message marked as read',
      data: message
    });

  } catch (error) {
    console.error('Error updating message:', error);
    res.status(500).json({
      message: 'Failed to update message'
    });
  }
});

// DELETE /contact/:id - Delete a message (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const message = await Message.findByIdAndDelete(id);

    if (!message) {
      return res.status(404).json({
        message: 'Message not found'
      });
    }

    res.json({
      message: 'Message deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({
      message: 'Failed to delete message'
    });
  }
});

module.exports = router;
