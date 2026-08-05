const express = require('express');
const Settings = require('../models/settings');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all settings (public endpoint for application status)
router.get('/', async (req, res) => {
  try {
    const settings = await Settings.find().lean();
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.key] = setting.value;
    });
    res.json(settingsObj);
  } catch (e) {
    res.status(500).json({ error: 'failed_to_get_settings' });
  }
});

// Get specific setting by key
router.get('/:key', async (req, res) => {
  try {
    const setting = await Settings.findOne({ key: req.params.key });
    if (!setting) {
      return res.status(404).json({ error: 'setting_not_found' });
    }
    res.json({ key: setting.key, value: setting.value });
  } catch (e) {
    res.status(500).json({ error: 'failed_to_get_setting' });
  }
});

// Update or create setting (admin only)
router.put('/:key', auth, async (req, res) => {
  if (!['admin', 'osta'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const { value, description } = req.body;
    
    const setting = await Settings.findOneAndUpdate(
      { key: req.params.key },
      { 
        value, 
        description: description || '',
        updatedBy: req.user._id
      },
      { 
        new: true, 
        upsert: true,
        runValidators: true
      }
    );

    res.json({
      key: setting.key,
      value: setting.value,
      description: setting.description,
      updatedAt: setting.updatedAt
    });
  } catch (e) {
    res.status(500).json({ error: 'failed_to_update_setting' });
  }
});

// Initialize default settings
router.post('/init', auth, async (req, res) => {
  if (!['admin', 'osta'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const defaultSettings = [
      {
        key: 'applications_open',
        value: true,
        description: 'Whether applications are currently open for submission'
      },
      {
        key: 'application_deadline',
        value: '2025-09-30T23:59:59.999Z',
        description: 'Application submission deadline'
      }
    ];

    for (const defaultSetting of defaultSettings) {
      await Settings.findOneAndUpdate(
        { key: defaultSetting.key },
        { 
          ...defaultSetting,
          updatedBy: req.user._id
        },
        { 
          upsert: true,
          runValidators: true
        }
      );
    }

    res.json({ message: 'Default settings initialized' });
  } catch (e) {
    res.status(500).json({ error: 'failed_to_initialize_settings' });
  }
});

module.exports = router;
