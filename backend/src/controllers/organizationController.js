const organizationRepository = require('../repositories/organizationRepository');

class OrganizationController {
  /**
   * Create a new organization
   */
  async createOrganization(req, res) {
    try {
      const { name, code, metadata } = req.body;

      // Validation
      if (!name || !code) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'Name and code are required'
        });
      }

      if (name.length < 2 || name.length > 255) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'Name must be between 2 and 255 characters'
        });
      }

      if (!/^[A-Z0-9_]+$/.test(code)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'Code must contain only uppercase letters, numbers, and underscores'
        });
      }

      if (code.length > 100) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'Code must be 100 characters or less'
        });
      }

      // Check if code already exists
      const existingOrg = await organizationRepository.getOrganizationByCode(code);
      if (existingOrg) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'Organization code already exists'
        });
      }

      const organization = await organizationRepository.createOrganization({
        name,
        code,
        metadata
      });

      res.status(201).json(organization);
    } catch (error) {
      console.error('Error creating organization:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to create organization'
      });
    }
  }

  /**
   * Get list of organizations
   */
  async listOrganizations(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 20;
      const offset = parseInt(req.query.offset) || 0;
      const filter = {};

      if (req.query.is_active !== undefined) {
        filter.is_active = req.query.is_active === 'true';
      }

      if (req.query.search) {
        filter.search = req.query.search;
      }

      const result = await organizationRepository.listOrganizations({
        limit: Math.min(limit, 100), // Cap at 100
        offset,
        filter
      });

      res.json(result);
    } catch (error) {
      console.error('Error listing organizations:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to list organizations'
      });
    }
  }

  /**
   * Get organization by ID
   */
  async getOrganizationById(req, res) {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'Invalid organization ID'
        });
      }

      const organization = await organizationRepository.getOrganizationById(id);
      
      if (!organization) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Organization not found'
        });
      }

      res.json(organization);
    } catch (error) {
      console.error('Error getting organization:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to get organization'
      });
    }
  }

  /**
   * Update organization
   */
  async updateOrganization(req, res) {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'Invalid organization ID'
        });
      }

      const updates = {};
      const { name, code, is_active, metadata } = req.body;

      if (name !== undefined) {
        if (name.length < 2 || name.length > 255) {
          return res.status(400).json({
            error: 'Validation failed',
            message: 'Name must be between 2 and 255 characters'
          });
        }
        updates.name = name;
      }

      if (code !== undefined) {
        if (!/^[A-Z0-9_]+$/.test(code)) {
          return res.status(400).json({
            error: 'Validation failed',
            message: 'Code must contain only uppercase letters, numbers, and underscores'
          });
        }

        if (code.length > 100) {
          return res.status(400).json({
            error: 'Validation failed',
            message: 'Code must be 100 characters or less'
          });
        }

        // Check if code already exists (excluding current org)
        const codeExists = await organizationRepository.codeExists(code, id);
        if (codeExists) {
          return res.status(409).json({
            error: 'Conflict',
            message: 'Organization code already exists'
          });
        }

        updates.code = code;
      }

      if (is_active !== undefined) {
        updates.is_active = Boolean(is_active);
      }

      if (metadata !== undefined) {
        updates.metadata = metadata;
      }

      const organization = await organizationRepository.updateOrganization(id, updates);
      
      if (!organization) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Organization not found'
        });
      }

      res.json(organization);
    } catch (error) {
      console.error('Error updating organization:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to update organization'
      });
    }
  }

  /**
   * Soft delete organization
   */
  async deleteOrganization(req, res) {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'Invalid organization ID'
        });
      }

      const success = await organizationRepository.softDeleteOrganization(id);
      
      if (!success) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Organization not found'
        });
      }

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting organization:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to delete organization'
      });
    }
  }
}

module.exports = new OrganizationController();
