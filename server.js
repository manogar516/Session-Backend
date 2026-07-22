const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const Entry = require('./models/Entry');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined in the environment variables.');
  process.exit(1);
}

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB Atlas successfully');
  })
  .catch((err) => {
    console.error('❌ MongoDB Atlas Connection Error:', err.message);
  });

// API Routes

/**
 * @route   POST /api/entries
 * @desc    Validate and save incoming text entry to MongoDB
 * @access  Public
 */
app.post('/api/entries', async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: "content" field is required and cannot be empty.'
      });
    }

    const newEntry = new Entry({
      content: content.trim()
    });

    const savedEntry = await newEntry.save();

    return res.status(201).json({
      success: true,
      message: 'Text entry saved successfully!',
      data: savedEntry
    });
  } catch (error) {
    console.error('Error saving entry:', error);
    return res.status(500).json({
      success: false,
      message: 'Server Error: Failed to save entry to MongoDB.',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/entries
 * @desc    Fetch all entries from MongoDB, sorted by newest first
 * @access  Public
 */
app.get('/api/entries', async (req, res) => {
  try {
    const entries = await Entry.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: entries.length,
      data: entries
    });
  } catch (error) {
    console.error('Error fetching entries:', error);
    return res.status(500).json({
      success: false,
      message: 'Server Error: Failed to fetch entries from MongoDB.',
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/entries/:id
 * @desc    Delete a specific entry (bonus feature)
 * @access  Public
 */
app.delete('/api/entries/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedEntry = await Entry.findByIdAndDelete(id);

    if (!deletedEntry) {
      return res.status(404).json({
        success: false,
        message: 'Entry not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Entry deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server Error: Failed to delete entry.',
      error: error.message
    });
  }
});

// Fallback to index.html for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
