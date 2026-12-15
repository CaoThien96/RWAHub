const express = require('express');
const router = express.Router();
const db = require('../models/database');

// GET /api/users/:userId/watchlist
router.get('/:userId/watchlist', (req, res) => {
  try {
    const { userId } = req.params;

    const user = db.users.get(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const assetIds = db.getWatchlist(userId);
    const assets = assetIds
      .map((assetId) => db.getAssetById(assetId))
      .filter(Boolean);

    res.json({ assets });
  } catch (error) {
    console.error('Error fetching watchlist:', error);
    res.status(500).json({ error: 'Failed to fetch watchlist' });
  }
});

module.exports = router;
