const request = require('supertest');
const app = require('../src/server/server');
const db = require('../src/server/models/database');

describe('Watchlist API Endpoints', () => {
  beforeEach(() => {
    db.watchlists.clear();
  });

  describe('GET /api/users/:userId/watchlist', () => {
    it('should return empty watchlist for demo user', async () => {
      const res = await request(app)
        .get('/api/users/1/watchlist')
        .expect(200);

      expect(res.body).toHaveProperty('assets');
      expect(Array.isArray(res.body.assets)).toBe(true);
      expect(res.body.assets).toHaveLength(0);
    });

    it('should return 404 for non-existent user', async () => {
      await request(app)
        .get('/api/users/missing/watchlist')
        .expect(404);
    });
  });

  describe('POST /api/users/:userId/watchlist/:assetId', () => {
    it('should add asset to watchlist', async () => {
      const res = await request(app)
        .post('/api/users/1/watchlist/1')
        .expect(201);

      expect(res.body).toHaveProperty('message');
      expect(res.body).toHaveProperty('asset');
      expect(res.body.asset).toHaveProperty('id', '1');
    });

    it('should return 404 for non-existent user', async () => {
      await request(app)
        .post('/api/users/missing/watchlist/1')
        .expect(404);
    });

    it('should return 404 for non-existent asset', async () => {
      await request(app)
        .post('/api/users/1/watchlist/nonexistent')
        .expect(404);
    });

    it('should return 409 for duplicate favorite', async () => {
      await request(app)
        .post('/api/users/1/watchlist/1')
        .expect(201);

      await request(app)
        .post('/api/users/1/watchlist/1')
        .expect(409);
    });
  });

  describe('DELETE /api/users/:userId/watchlist/:assetId', () => {
    it('should remove asset from watchlist', async () => {
      await request(app)
        .post('/api/users/1/watchlist/1')
        .expect(201);

      const res = await request(app)
        .delete('/api/users/1/watchlist/1')
        .expect(200);

      expect(res.body).toHaveProperty('message');
    });

    it('should return 404 when asset is not in watchlist', async () => {
      await request(app)
        .delete('/api/users/1/watchlist/1')
        .expect(404);
    });

    it('should return 404 for non-existent user', async () => {
      await request(app)
        .delete('/api/users/missing/watchlist/1')
        .expect(404);
    });
  });
});
