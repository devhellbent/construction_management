import axios from 'axios';

// Get environment variables with fallbacks
const getEnvVar = (key, defaultValue) => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  return defaultValue;
};

const API_BASE_URL = getEnvVar('REACT_APP_API_BASE_URL', 'http://localhost:4041/api');

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token (when implemented)
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors
    if (!error.response) {
      throw new Error('Network error - please check your connection and try again');
    }
    
    // Handle HTTP errors
    const { status, data } = error.response;
    const errorMessage = data?.message || data?.error || 'An unexpected error occurred';
    
    throw new Error(errorMessage);
  }
);

class OrganizationService {
  /**
   * Create a new organization
   * @param {Object} payload - Organization data
   * @param {string} payload.name - Organization name
   * @param {string} payload.code - Organization code
   * @param {Object} payload.metadata - Optional metadata
   * @returns {Promise<Object>} Created organization
   */
  async createOrganization(payload) {
    try {
      const response = await apiClient.post('/admin/organizations', payload);
      return response.data;
    } catch (error) {
      // Handle 409 conflict specifically
      if (error.response?.status === 409) {
        const conflictError = new Error('Organization code already exists');
        conflictError.code = 'CONFLICT';
        conflictError.field = 'code';
        throw conflictError;
      }
      throw error;
    }
  }

  /**
   * Get list of organizations with pagination
   * @param {Object} params - Query parameters
   * @param {number} params.limit - Number of records to return
   * @param {number} params.offset - Number of records to skip
   * @param {boolean} params.is_active - Filter by active status
   * @param {string} params.search - Search term
   * @returns {Promise<Object>} Object with count and rows
   */
  async listOrganizations({ limit = 20, offset = 0, is_active, search } = {}) {
    const params = { limit, offset };
    
    if (is_active !== undefined) {
      params.is_active = is_active;
    }
    
    if (search) {
      params.search = search;
    }

    try {
      const response = await apiClient.get('/admin/organizations', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get organization by ID
   * @param {number} id - Organization ID
   * @returns {Promise<Object>} Organization data
   */
  async getOrganization(id) {
    try {
      const response = await apiClient.get(`/admin/organizations/${id}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Organization not found');
      }
      throw error;
    }
  }

  /**
   * Update organization
   * @param {number} id - Organization ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<Object>} Updated organization
   */
  async updateOrganization(id, updates) {
    try {
      const response = await apiClient.put(`/admin/organizations/${id}`, updates);
      return response.data;
    } catch (error) {
      // Handle 409 conflict specifically
      if (error.response?.status === 409) {
        const conflictError = new Error('Organization code already exists');
        conflictError.code = 'CONFLICT';
        conflictError.field = 'code';
        throw conflictError;
      }
      throw error;
    }
  }

  /**
   * Delete organization (soft delete)
   * @param {number} id - Organization ID
   * @returns {Promise<void>}
   */
  async deleteOrganization(id) {
    try {
      await apiClient.delete(`/admin/organizations/${id}`);
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Organization not found');
      }
      throw error;
    }
  }

  /**
   * Retry logic for transient failures
   * @param {Function} fn - Function to retry
   * @param {number} maxRetries - Maximum number of retries
   * @returns {Promise<any>}
   */
  async withRetry(fn, maxRetries = 1) {
    let lastError;
    
    for (let i = 0; i <= maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        
        // Don't retry on client errors (4xx) or auth errors
        if (error.response?.status >= 400 && error.response?.status < 500) {
          throw error;
        }
        
        // Don't retry on last attempt
        if (i === maxRetries) {
          throw error;
        }
        
        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
      }
    }
    
    throw lastError;
  }
}

// Create singleton instance
const organizationService = new OrganizationService();

export default organizationService;
