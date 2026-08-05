const express = require('express');
const auth = require('../middleware/auth');
const Application = require('../models/application');

const router = express.Router();

// GET /admin/stats - admin/osto only
router.get('/stats', auth, async (req, res) => {
  if (!['admin','osta'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  try {
    const statuses = ['draft','submitted','under_review','approved','rejected','requested_more_docs','in_progress','completed'];
    const pipeline = [
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ];
    const agg = await Application.aggregate(pipeline);
    const byStatus = Object.fromEntries(statuses.map(s => [s, 0]));
    for (const row of agg) {
      if (byStatus[row._id] !== undefined) byStatus[row._id] = row.count;
    }
    const pending = (byStatus.submitted || 0) + (byStatus.under_review || 0) + (byStatus.requested_more_docs || 0);
    res.json({ ok: true, byStatus, pending });
  } catch (e) {
    console.error('admin stats error', e);
    res.status(500).json({ error: 'failed_to_get_stats' });
  }
});

module.exports = router;
