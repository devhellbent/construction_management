const { query, withTransaction } = require('../db');

class OrganizationRepository {
  /**
   * Create a new organization
   * @param {Object} data - Organization data
   * @param {string} data.name - Organization name
   * @param {string} data.code - Organization code (unique)
   * @param {Object} data.metadata - Optional metadata
   * @returns {Promise<Object>} Created organization
   */
  async createOrganization({ name, code, metadata = null }) {
    const sql = `
      INSERT INTO organizations (name, code, metadata)
      VALUES (?, ?, ?)
    `;
    
    const result = await query(sql, [name, code, JSON.stringify(metadata)]);
    
    // Log audit trail
    await this.logAudit('organizations', result.insertId, 'INSERT', null, {
      name,
      code,
      metadata
    });
    
    return this.getOrganizationById(result.insertId);
  }

  /**
   * Get organization by ID
   * @param {number} id - Organization ID
   * @returns {Promise<Object|null>} Organization or null
   */
  async getOrganizationById(id) {
    const sql = `
      SELECT id, name, code, is_active, created_at, updated_at, metadata
      FROM organizations
      WHERE id = ?
    `;
    
    const rows = await query(sql, [id]);
    return rows.length > 0 ? this.parseOrganization(rows[0]) : null;
  }

  /**
   * Get organization by code
   * @param {string} code - Organization code
   * @returns {Promise<Object|null>} Organization or null
   */
  async getOrganizationByCode(code) {
    const sql = `
      SELECT id, name, code, is_active, created_at, updated_at, metadata
      FROM organizations
      WHERE code = ?
    `;
    
    const rows = await query(sql, [code]);
    return rows.length > 0 ? this.parseOrganization(rows[0]) : null;
  }

  /**
   * List organizations with pagination and filtering
   * @param {Object} options - Query options
   * @param {number} options.limit - Number of records to return
   * @param {number} options.offset - Number of records to skip
   * @param {Object} options.filter - Filter options
   * @returns {Promise<Object>} Object with count and rows
   */
  async listOrganizations({ limit = 20, offset = 0, filter = {} } = {}) {
    let whereClause = '';
    const params = [];
    
    // Build WHERE clause based on filters
    if (filter.is_active !== undefined) {
      whereClause += ' WHERE is_active = ?';
      params.push(filter.is_active);
    }
    
    if (filter.search) {
      const searchCondition = whereClause ? ' AND' : ' WHERE';
      whereClause += `${searchCondition} (name LIKE ? OR code LIKE ?)`;
      params.push(`%${filter.search}%`, `%${filter.search}%`);
    }

    // Get total count
    const countSql = `SELECT COUNT(*) as count FROM organizations${whereClause}`;
    const countResult = await query(countSql, params);
    const totalCount = countResult[0].count;

    // Get paginated results
    const listSql = `
      SELECT id, name, code, is_active, created_at, updated_at, metadata
      FROM organizations
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;
    
    const rows = await query(listSql, [...params, limit, offset]);
    const organizations = rows.map(row => this.parseOrganization(row));

    return {
      count: totalCount,
      rows: organizations
    };
  }

  /**
   * Update organization
   * @param {number} id - Organization ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<Object|null>} Updated organization or null
   */
  async updateOrganization(id, updates) {
    const allowedFields = ['name', 'code', 'is_active', 'metadata'];
    const updateFields = [];
    const params = [];

    // Build dynamic update query
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        updateFields.push(`${key} = ?`);
        params.push(key === 'metadata' ? JSON.stringify(value) : value);
      }
    }

    if (updateFields.length === 0) {
      return this.getOrganizationById(id);
    }

    // Get old values for audit log
    const oldOrg = await this.getOrganizationById(id);
    if (!oldOrg) {
      return null;
    }

    const sql = `
      UPDATE organizations
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    
    params.push(id);
    await query(sql, params);

    // Log audit trail
    await this.logAudit('organizations', id, 'UPDATE', oldOrg, updates);

    return this.getOrganizationById(id);
  }

  /**
   * Soft delete organization (set is_active = false)
   * @param {number} id - Organization ID
   * @returns {Promise<boolean>} Success status
   */
  async softDeleteOrganization(id) {
    const oldOrg = await this.getOrganizationById(id);
    if (!oldOrg) {
      return false;
    }

    const sql = `
      UPDATE organizations
      SET is_active = FALSE, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    
    await query(sql, [id]);

    // Log audit trail
    await this.logAudit('organizations', id, 'DELETE', oldOrg, null);

    return true;
  }

  /**
   * Check if organization code exists
   * @param {string} code - Organization code
   * @param {number} excludeId - ID to exclude from check
   * @returns {Promise<boolean>} True if code exists
   */
  async codeExists(code, excludeId = null) {
    let sql = 'SELECT id FROM organizations WHERE code = ?';
    const params = [code];
    
    if (excludeId) {
      sql += ' AND id != ?';
      params.push(excludeId);
    }
    
    const rows = await query(sql, params);
    return rows.length > 0;
  }

  /**
   * Parse organization row from database
   * @param {Object} row - Raw database row
   * @returns {Object} Parsed organization
   */
  parseOrganization(row) {
    return {
      id: row.id,
      name: row.name,
      code: row.code,
      is_active: Boolean(row.is_active),
      created_at: row.created_at,
      updated_at: row.updated_at,
      metadata: row.metadata ? JSON.parse(row.metadata) : null
    };
  }

  /**
   * Log audit trail entry
   * @param {string} tableName - Table name
   * @param {number} recordId - Record ID
   * @param {string} action - Action performed
   * @param {Object} oldValues - Old values
   * @param {Object} newValues - New values
   */
  async logAudit(tableName, recordId, action, oldValues, newValues) {
    const sql = `
      INSERT INTO audit_logs (table_name, record_id, action, old_values, new_values)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    await query(sql, [
      tableName,
      recordId,
      action,
      oldValues ? JSON.stringify(oldValues) : null,
      newValues ? JSON.stringify(newValues) : null
    ]);
  }
}

module.exports = new OrganizationRepository();
