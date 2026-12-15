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

// POST /api/users/:userId/watchlist/:assetId
router.post('/:userId/watchlist/:assetId', (req, res) => {
  try {
    const { userId, assetId } = req.params;

    const user = db.users.get(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const asset = db.getAssetById(assetId);
    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    const added = db.addToWatchlist(userId, assetId);
    if (!added) {
      return res.status(409).json({ error: 'Asset already in watchlist' });
    }

    res.status(201).json({ message: 'Asset added to watchlist', asset });
  } catch (error) {
    console.error('Error adding to watchlist:', error);
    res.status(500).json({ error: 'Failed to add to watchlist' });
  }
});

// DELETE /api/users/:userId/watchlist/:assetId
router.delete('/:userId/watchlist/:assetId', (req, res) => {
  try {
    const { userId, assetId } = req.params;

    const user = db.users.get(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const removed = db.removeFromWatchlist(userId, assetId);
    if (!removed) {
      return res.status(404).json({ error: 'Asset not in watchlist' });
    }

    res.status(200).json({ message: 'Asset removed from watchlist' });
  } catch (error) {
    console.error('Error removing from watchlist:', error);
    res.status(500).json({ error: 'Failed to remove from watchlist' });
  }
});

module.exports = router;
