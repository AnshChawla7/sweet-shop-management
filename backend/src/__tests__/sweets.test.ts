import request from 'supertest';
import { initializeDatabase, closeDatabase } from '../database/database';
import app from '../index';
import { AuthService } from '../services/authService';
import * as fs from 'fs';

const TEST_DB_PATH = './test_sweet_shop.db';

let userToken: string;
let adminToken: string;
let adminUser: any;

beforeAll(() => {
  process.env.DB_PATH = TEST_DB_PATH;
  process.env.JWT_SECRET = 'test-secret-key';
  initializeDatabase(TEST_DB_PATH);
});

afterAll(() => {
  closeDatabase();
  if (fs.existsSync(TEST_DB_PATH)) {
    fs.unlinkSync(TEST_DB_PATH);
  }
});

beforeEach(async () => {
  const db = require('../database/database').default;
  // Clear tables
  db.prepare('DELETE FROM sweets').run();
  db.prepare('DELETE FROM users').run();

  // Create regular user
  const userResult = await AuthService.register({
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
  });
  userToken = userResult.token;

  // Create admin user
  const adminResult = await AuthService.register({
    username: 'admin',
    email: 'admin@example.com',
    password: 'admin123',
  });
  adminToken = adminResult.token;
  adminUser = adminResult.user;

  // Update admin user role
  const db = require('../database/database').default;
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run('admin', adminUser.id);
});

describe('Sweets API', () => {
  describe('GET /api/sweets', () => {
    it('should get all sweets', async () => {
      const db = require('../database/database').default;
      // Create some test sweets
      db.prepare(
        'INSERT INTO sweets (name, category, price, quantity) VALUES (?, ?, ?, ?)'
      ).run('Chocolate Bar', 'Chocolate', 2.50, 10);
      db.prepare(
        'INSERT INTO sweets (name, category, price, quantity) VALUES (?, ?, ?, ?)'
      ).run('Gummy Bears', 'Gummies', 1.50, 20);

      const response = await request(app)
        .get('/api/sweets')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(2);
    });

    it('should require authentication', async () => {
      const response = await request(app).get('/api/sweets');
      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/sweets/search', () => {
    beforeEach(() => {
      const db = require('../database/database').default;
      db.prepare(
        'INSERT INTO sweets (name, category, price, quantity) VALUES (?, ?, ?, ?)'
      ).run('Chocolate Bar', 'Chocolate', 2.50, 10);
      db.prepare(
        'INSERT INTO sweets (name, category, price, quantity) VALUES (?, ?, ?, ?)'
      ).run('Gummy Bears', 'Gummies', 1.50, 20);
      db.prepare(
        'INSERT INTO sweets (name, category, price, quantity) VALUES (?, ?, ?, ?)'
      ).run('Dark Chocolate', 'Chocolate', 3.00, 15);
    });

    it('should search sweets by name', async () => {
      const response = await request(app)
        .get('/api/sweets/search?q=Chocolate')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(2);
      expect(response.body[0].name).toContain('Chocolate');
    });

    it('should filter sweets by category', async () => {
      const response = await request(app)
        .get('/api/sweets/search?category=Chocolate')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(2);
      expect(response.body.every((s: any) => s.category === 'Chocolate')).toBe(true);
    });

    it('should filter sweets by price range', async () => {
      const response = await request(app)
        .get('/api/sweets/search?minPrice=2.0&maxPrice=2.75')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(1);
      expect(response.body[0].name).toBe('Chocolate Bar');
    });
  });

  describe('POST /api/sweets', () => {
    it('should create a new sweet (admin only)', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'New Sweet',
          category: 'Candy',
          price: 1.00,
          quantity: 5,
        });

      expect(response.status).toBe(201);
      expect(response.body.name).toBe('New Sweet');
      expect(response.body.category).toBe('Candy');
      expect(response.body.price).toBe(1.00);
      expect(response.body.quantity).toBe(5);
    });

    it('should reject creation by non-admin user', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'New Sweet',
          category: 'Candy',
          price: 1.00,
        });

      expect(response.status).toBe(403);
    });

    it('should reject creation with missing required fields', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'New Sweet',
        });

      expect(response.status).toBe(400);
    });

    it('should reject creation with negative price', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'New Sweet',
          category: 'Candy',
          price: -1.00,
        });

      expect(response.status).toBe(400);
    });
  });

  describe('PUT /api/sweets/:id', () => {
    let sweetId: number;

    beforeEach(() => {
      const db = require('../database/database').default;
      const result = db
        .prepare('INSERT INTO sweets (name, category, price, quantity) VALUES (?, ?, ?, ?)')
        .run('Test Sweet', 'Candy', 1.00, 10);
      sweetId = result.lastInsertRowid as number;
    });

    it('should update a sweet (admin only)', async () => {
      const response = await request(app)
        .put(`/api/sweets/${sweetId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Sweet',
          price: 2.00,
        });

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Updated Sweet');
      expect(response.body.price).toBe(2.00);
    });

    it('should reject update by non-admin user', async () => {
      const response = await request(app)
        .put(`/api/sweets/${sweetId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Updated Sweet',
        });

      expect(response.status).toBe(403);
    });

    it('should return 404 for non-existent sweet', async () => {
      const response = await request(app)
        .put('/api/sweets/9999')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Sweet',
        });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/sweets/:id', () => {
    let sweetId: number;

    beforeEach(() => {
      const db = require('../database/database').default;
      const result = db
        .prepare('INSERT INTO sweets (name, category, price, quantity) VALUES (?, ?, ?, ?)')
        .run('Test Sweet', 'Candy', 1.00, 10);
      sweetId = result.lastInsertRowid as number;
    });

    it('should delete a sweet (admin only)', async () => {
      const response = await request(app)
        .delete(`/api/sweets/${sweetId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toContain('deleted successfully');
    });

    it('should reject deletion by non-admin user', async () => {
      const response = await request(app)
        .delete(`/api/sweets/${sweetId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(403);
    });

    it('should return 404 for non-existent sweet', async () => {
      const response = await request(app)
        .delete('/api/sweets/9999')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(404);
    });
  });

  describe('POST /api/sweets/:id/purchase', () => {
    let sweetId: number;

    beforeEach(() => {
      const db = require('../database/database').default;
      const result = db
        .prepare('INSERT INTO sweets (name, category, price, quantity) VALUES (?, ?, ?, ?)')
        .run('Test Sweet', 'Candy', 1.00, 10);
      sweetId = result.lastInsertRowid as number;
    });

    it('should purchase a sweet and decrease quantity', async () => {
      const response = await request(app)
        .post(`/api/sweets/${sweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.quantity).toBe(9);
    });

    it('should reject purchase when quantity is zero', async () => {
      const db = require('../database/database').default;
      db.prepare('UPDATE sweets SET quantity = 0 WHERE id = ?').run(sweetId);

      const response = await request(app)
        .post(`/api/sweets/${sweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('out of stock');
    });

    it('should return 404 for non-existent sweet', async () => {
      const response = await request(app)
        .post('/api/sweets/9999/purchase')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(404);
    });
  });

  describe('POST /api/sweets/:id/restock', () => {
    let sweetId: number;

    beforeEach(() => {
      const db = require('../database/database').default;
      const result = db
        .prepare('INSERT INTO sweets (name, category, price, quantity) VALUES (?, ?, ?, ?)')
        .run('Test Sweet', 'Candy', 1.00, 10);
      sweetId = result.lastInsertRowid as number;
    });

    it('should restock a sweet (admin only)', async () => {
      const response = await request(app)
        .post(`/api/sweets/${sweetId}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          quantity: 5,
        });

      expect(response.status).toBe(200);
      expect(response.body.quantity).toBe(15);
    });

    it('should reject restock by non-admin user', async () => {
      const response = await request(app)
        .post(`/api/sweets/${sweetId}/restock`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          quantity: 5,
        });

      expect(response.status).toBe(403);
    });

    it('should reject restock with invalid quantity', async () => {
      const response = await request(app)
        .post(`/api/sweets/${sweetId}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          quantity: -5,
        });

      expect(response.status).toBe(400);
    });
  });
});
