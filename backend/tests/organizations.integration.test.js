const request = require('supertest');
const app = require('../src/app');
const { query } = require('../src/db');

describe('Organizations API Integration Tests', () => {
  beforeEach(async () => {
    // Clean up test data before each test
    await query('DELETE FROM audit_logs WHERE table_name = "organizations"');
    await query('DELETE FROM organizations WHERE id > 1'); // Keep default org
  });

  afterAll(async () => {
    // Clean up after all tests
    await query('DELETE FROM audit_logs WHERE table_name = "organizations"');
    await query('DELETE FROM organizations WHERE id > 1');
  });

  describe('POST /admin/organizations', () => {
    it('should create a new organization successfully', async () => {
      const orgData = {
        name: 'Test Organization',
        code: 'TESTORG'
      };

      const response = await request(app)
        .post('/admin/organizations')
        .send(orgData)
        .expect(201);

      expect(response.body).toMatchObject({
        name: 'Test Organization',
        code: 'TESTORG',
        is_active: true
      });
      expect(response.body.id).toBeDefined();
      expect(response.body.created_at).toBeDefined();
    });

    it('should create organization with metadata', async () => {
      const orgData = {
        name: 'Test Org with Metadata',
        code: 'METADATA',
        metadata: { description: 'Test organization', type: 'test' }
      };

      const response = await request(app)
        .post('/admin/organizations')
        .send(orgData)
        .expect(201);

      expect(response.body.metadata).toEqual({
        description: 'Test organization',
        type: 'test'
      });
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/admin/organizations')
        .send({ name: 'Test' })
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
      expect(response.body.message).toBe('Name and code are required');
    });

    it('should return 400 for invalid name length', async () => {
      const response = await request(app)
        .post('/admin/organizations')
        .send({ name: 'A', code: 'SHORT' })
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
      expect(response.body.message).toBe('Name must be between 2 and 255 characters');
    });

    it('should return 400 for invalid code format', async () => {
      const response = await request(app)
        .post('/admin/organizations')
        .send({ name: 'Test Org', code: 'invalid-code' })
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
      expect(response.body.message).toBe('Code must contain only uppercase letters, numbers, and underscores');
    });

    it('should return 409 for duplicate code', async () => {
      // First create an organization
      await request(app)
        .post('/admin/organizations')
        .send({ name: 'First Org', code: 'DUPLICATE' })
        .expect(201);

      // Try to create another with same code
      const response = await request(app)
        .post('/admin/organizations')
        .send({ name: 'Second Org', code: 'DUPLICATE' })
        .expect(409);

      expect(response.body.error).toBe('Conflict');
      expect(response.body.message).toBe('Organization code already exists');
    });
  });

  describe('GET /admin/organizations', () => {
    beforeEach(async () => {
      // Create test organizations
      await query(`
        INSERT INTO organizations (name, code, is_active) VALUES
        ('Active Org 1', 'ACTIVE1', TRUE),
        ('Active Org 2', 'ACTIVE2', TRUE),
        ('Inactive Org', 'INACTIVE', FALSE)
      `);
    });

    it('should return list of organizations with pagination', async () => {
      const response = await request(app)
        .get('/admin/organizations?limit=10&offset=0')
        .expect(200);

      expect(response.body).toHaveProperty('count');
      expect(response.body).toHaveProperty('rows');
      expect(Array.isArray(response.body.rows)).toBe(true);
      expect(response.body.count).toBeGreaterThanOrEqual(3);
    });

    it('should filter by is_active status', async () => {
      const response = await request(app)
        .get('/admin/organizations?is_active=true')
        .expect(200);

      const activeOrgs = response.body.rows.filter(org => org.is_active);
      expect(activeOrgs).toHaveLength(response.body.rows.length);
    });

    it('should filter by search term', async () => {
      const response = await request(app)
        .get('/admin/organizations?search=Active')
        .expect(200);

      expect(response.body.rows.length).toBeGreaterThan(0);
      response.body.rows.forEach(org => {
        expect(org.name.toLowerCase()).toContain('active');
      });
    });

    it('should respect limit parameter', async () => {
      const response = await request(app)
        .get('/admin/organizations?limit=2')
        .expect(200);

      expect(response.body.rows.length).toBeLessThanOrEqual(2);
    });
  });

  describe('GET /admin/organizations/:id', () => {
    let testOrgId;

    beforeEach(async () => {
      const result = await query(`
        INSERT INTO organizations (name, code) VALUES ('Test Org', 'TESTID')
      `);
      testOrgId = result.insertId;
    });

    it('should return organization by ID', async () => {
      const response = await request(app)
        .get(`/admin/organizations/${testOrgId}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: testOrgId,
        name: 'Test Org',
        code: 'TESTID',
        is_active: true
      });
    });

    it('should return 404 for non-existent organization', async () => {
      const response = await request(app)
        .get('/admin/organizations/99999')
        .expect(404);

      expect(response.body.error).toBe('Not found');
      expect(response.body.message).toBe('Organization not found');
    });

    it('should return 400 for invalid ID format', async () => {
      const response = await request(app)
        .get('/admin/organizations/invalid')
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
      expect(response.body.message).toBe('Invalid organization ID');
    });
  });

  describe('PUT /admin/organizations/:id', () => {
    let testOrgId;

    beforeEach(async () => {
      const result = await query(`
        INSERT INTO organizations (name, code) VALUES ('Original Org', 'ORIGINAL')
      `);
      testOrgId = result.insertId;
    });

    it('should update organization successfully', async () => {
      const updateData = {
        name: 'Updated Org',
        is_active: false
      };

      const response = await request(app)
        .put(`/admin/organizations/${testOrgId}`)
        .send(updateData)
        .expect(200);

      expect(response.body).toMatchObject({
        id: testOrgId,
        name: 'Updated Org',
        code: 'ORIGINAL',
        is_active: false
      });
    });

    it('should update code successfully', async () => {
      const updateData = {
        code: 'UPDATED'
      };

      const response = await request(app)
        .put(`/admin/organizations/${testOrgId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.code).toBe('UPDATED');
    });

    it('should return 404 for non-existent organization', async () => {
      const response = await request(app)
        .put('/admin/organizations/99999')
        .send({ name: 'Updated' })
        .expect(404);

      expect(response.body.error).toBe('Not found');
      expect(response.body.message).toBe('Organization not found');
    });

    it('should return 409 for duplicate code', async () => {
      // Create another organization
      await query(`
        INSERT INTO organizations (name, code) VALUES ('Other Org', 'OTHER')
      `);

      const response = await request(app)
        .put(`/admin/organizations/${testOrgId}`)
        .send({ code: 'OTHER' })
        .expect(409);

      expect(response.body.error).toBe('Conflict');
      expect(response.body.message).toBe('Organization code already exists');
    });
  });

  describe('DELETE /admin/organizations/:id', () => {
    let testOrgId;

    beforeEach(async () => {
      const result = await query(`
        INSERT INTO organizations (name, code) VALUES ('To Delete', 'DELETE')
      `);
      testOrgId = result.insertId;
    });

    it('should soft delete organization successfully', async () => {
      await request(app)
        .delete(`/admin/organizations/${testOrgId}`)
        .expect(204);

      // Verify organization is soft deleted
      const org = await query('SELECT is_active FROM organizations WHERE id = ?', [testOrgId]);
      expect(org[0].is_active).toBe(false);
    });

    it('should return 404 for non-existent organization', async () => {
      const response = await request(app)
        .delete('/admin/organizations/99999')
        .expect(404);

      expect(response.body.error).toBe('Not found');
      expect(response.body.message).toBe('Organization not found');
    });

    it('should return 400 for invalid ID format', async () => {
      const response = await request(app)
        .delete('/admin/organizations/invalid')
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
      expect(response.body.message).toBe('Invalid organization ID');
    });
  });
});
