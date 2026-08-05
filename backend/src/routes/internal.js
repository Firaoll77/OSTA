const express = require('express');
const University = require('../models/university');

const router = express.Router();

// Dev-only: list universities (used by scripts/flow.js)
router.get('/universities', async (req, res) => {
  const list = await University.find({}).select('-__v');
  res.json({ ok: true, universities: list });
});

module.exports = router;
