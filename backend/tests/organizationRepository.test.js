const organizationRepository = require('../src/repositories/organizationRepository');
const { query } = require('../src/db');

// Mock the database module
jest.mock('../src/db', () => ({
  query: jest.fn(),
  withTransaction: jest.fn()
}));

describe('OrganizationRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createOrganization', () => {
    it('should create a new organization successfully', async () => {
      const mockOrgData = {
        name: 'Test Organization',
        code: 'TESTORG',
        metadata: { description: 'Test org' }
      };

      const mockInsertResult = { insertId: 1 };
      const mockOrg = {
        id: 1,
        name: 'Test Organization',
        code: 'TESTORG',
        is_active: true,
        created_at: '2025-09-20T12:00:00.000Z',
        updated_at: null,
        metadata: '{"description": "Test org"}' // JSON string for mock
      };

      query.mockResolvedValueOnce(mockInsertResult); // INSERT query
      query.mockResolvedValueOnce([]); // Audit log query
      query.mockResolvedValueOnce([mockOrg]); // SELECT query

      const result = await organizationRepository.createOrganization(mockOrgData);

      expect(result).toEqual({
        id: 1,
        name: 'Test Organization',
        code: 'TESTORG',
        is_active: true,
        created_at: '2025-09-20T12:00:00.000Z',
        updated_at: null,
        metadata: { description: 'Test org' }
      });
      expect(query).toHaveBeenCalledTimes(3);
    });

    it('should handle creation with minimal data', async () => {
      const mockOrgData = {
        name: 'Minimal Org',
        code: 'MINIMAL'
      };

      const mockInsertResult = { insertId: 2 };
      const mockOrg = {
        id: 2,
        name: 'Minimal Org',
        code: 'MINIMAL',
        is_active: true,
        created_at: '2025-09-20T12:00:00.000Z',
        updated_at: null,
        metadata: null
      };

      query.mockResolvedValueOnce(mockInsertResult);
      query.mockResolvedValueOnce([]);
      query.mockResolvedValueOnce([mockOrg]);

      const result = await organizationRepository.createOrganization(mockOrgData);

      expect(result).toEqual({
        id: 2,
        name: 'Minimal Org',
        code: 'MINIMAL',
        is_active: true,
        created_at: '2025-09-20T12:00:00.000Z',
        updated_at: null,
        metadata: null
      });
    });
  });

  describe('getOrganizationById', () => {
    it('should return organization when found', async () => {
      const mockOrg = {
        id: 1,
        name: 'Test Organization',
        code: 'TESTORG',
        is_active: true,
        created_at: '2025-09-20T12:00:00.000Z',
        updated_at: null,
        metadata: '{"description": "Test org"}'
      };

      query.mockResolvedValueOnce([mockOrg]);

      const result = await organizationRepository.getOrganizationById(1);

      expect(result).toEqual({
        id: 1,
        name: 'Test Organization',
        code: 'TESTORG',
        is_active: true,
        created_at: '2025-09-20T12:00:00.000Z',
        updated_at: null,
        metadata: { description: 'Test org' }
      });
    });

    it('should return null when organization not found', async () => {
      query.mockResolvedValueOnce([]);

      const result = await organizationRepository.getOrganizationById(999);

      expect(result).toBeNull();
    });
  });

  describe('getOrganizationByCode', () => {
    it('should return organization when found by code', async () => {
      const mockOrg = {
        id: 1,
        name: 'Test Organization',
        code: 'TESTORG',
        is_active: true,
        created_at: '2025-09-20T12:00:00.000Z',
        updated_at: null,
        metadata: null
      };

      query.mockResolvedValueOnce([mockOrg]);

      const result = await organizationRepository.getOrganizationByCode('TESTORG');

      expect(result).toEqual({
        id: 1,
        name: 'Test Organization',
        code: 'TESTORG',
        is_active: true,
        created_at: '2025-09-20T12:00:00.000Z',
        updated_at: null,
        metadata: null
      });
    });

    it('should return null when organization not found by code', async () => {
      query.mockResolvedValueOnce([]);

      const result = await organizationRepository.getOrganizationByCode('NOTFOUND');

      expect(result).toBeNull();
    });
  });

  describe('listOrganizations', () => {
    it('should return paginated list of organizations', async () => {
      const mockCountResult = [{ count: 2 }];
      const mockOrgs = [
        {
          id: 1,
          name: 'Org 1',
          code: 'ORG1',
          is_active: true,
          created_at: '2025-09-20T12:00:00.000Z',
          updated_at: null,
          metadata: null
        },
        {
          id: 2,
          name: 'Org 2',
          code: 'ORG2',
          is_active: true,
          created_at: '2025-09-20T11:00:00.000Z',
          updated_at: null,
          metadata: null
        }
      ];

      query.mockResolvedValueOnce(mockCountResult);
      query.mockResolvedValueOnce(mockOrgs);

      const result = await organizationRepository.listOrganizations({
        limit: 10,
        offset: 0
      });

      expect(result).toEqual({
        count: 2,
        rows: [
          {
            id: 1,
            name: 'Org 1',
            code: 'ORG1',
            is_active: true,
            created_at: '2025-09-20T12:00:00.000Z',
            updated_at: null,
            metadata: null
          },
          {
            id: 2,
            name: 'Org 2',
            code: 'ORG2',
            is_active: true,
            created_at: '2025-09-20T11:00:00.000Z',
            updated_at: null,
            metadata: null
          }
        ]
      });
    });

    it('should handle filtering by is_active', async () => {
      const mockCountResult = [{ count: 1 }];
      const mockOrgs = [{
        id: 1,
        name: 'Active Org',
        code: 'ACTIVE',
        is_active: true,
        created_at: '2025-09-20T12:00:00.000Z',
        updated_at: null,
        metadata: null
      }];

      query.mockResolvedValueOnce(mockCountResult);
      query.mockResolvedValueOnce(mockOrgs);

      const result = await organizationRepository.listOrganizations({
        limit: 10,
        offset: 0,
        filter: { is_active: true }
      });

      expect(result.count).toBe(1);
      expect(result.rows).toHaveLength(1);
    });
  });

  describe('updateOrganization', () => {
    it('should update organization successfully', async () => {
      const mockOldOrg = {
        id: 1,
        name: 'Old Name',
        code: 'OLDCODE',
        is_active: true,
        created_at: '2025-09-20T12:00:00.000Z',
        updated_at: null,
        metadata: null
      };

      const mockUpdatedOrg = {
        id: 1,
        name: 'New Name',
        code: 'NEWCODE',
        is_active: true,
        created_at: '2025-09-20T12:00:00.000Z',
        updated_at: '2025-09-20T12:30:00.000Z',
        metadata: null
      };

      query.mockResolvedValueOnce([mockOldOrg]); // Get old org
      query.mockResolvedValueOnce({ affectedRows: 1 }); // Update query
      query.mockResolvedValueOnce([]); // Audit log query
      query.mockResolvedValueOnce([mockUpdatedOrg]); // Get updated org

      const result = await organizationRepository.updateOrganization(1, {
        name: 'New Name',
        code: 'NEWCODE'
      });

      expect(result).toEqual(mockUpdatedOrg);
      expect(query).toHaveBeenCalledTimes(4);
    });

    it('should return null when organization not found', async () => {
      query.mockResolvedValueOnce([]); // Get old org returns empty

      const result = await organizationRepository.updateOrganization(999, {
        name: 'New Name'
      });

      expect(result).toBeNull();
    });
  });

  describe('softDeleteOrganization', () => {
    it('should soft delete organization successfully', async () => {
      const mockOrg = {
        id: 1,
        name: 'Test Organization',
        code: 'TESTORG',
        is_active: true,
        created_at: '2025-09-20T12:00:00.000Z',
        updated_at: null,
        metadata: null
      };

      query.mockResolvedValueOnce([mockOrg]); // Get org
      query.mockResolvedValueOnce({ affectedRows: 1 }); // Update query
      query.mockResolvedValueOnce([]); // Audit log query

      const result = await organizationRepository.softDeleteOrganization(1);

      expect(result).toBe(true);
      expect(query).toHaveBeenCalledTimes(3);
    });

    it('should return false when organization not found', async () => {
      query.mockResolvedValueOnce([]); // Get org returns empty

      const result = await organizationRepository.softDeleteOrganization(999);

      expect(result).toBe(false);
    });
  });

  describe('codeExists', () => {
    it('should return true when code exists', async () => {
      query.mockResolvedValueOnce([{ id: 1 }]);

      const result = await organizationRepository.codeExists('EXISTING');

      expect(result).toBe(true);
    });

    it('should return false when code does not exist', async () => {
      query.mockResolvedValueOnce([]);

      const result = await organizationRepository.codeExists('NOTEXISTING');

      expect(result).toBe(false);
    });

    it('should exclude specified ID from check', async () => {
      query.mockResolvedValueOnce([]);

      const result = await organizationRepository.codeExists('EXISTING', 1);

      expect(result).toBe(false);
    });
  });
});
