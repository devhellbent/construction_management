import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import OrganizationDetail from '../components/OrganizationDetail';
import Notification from '../components/Notification';
import organizationService from '../services/organizationService';

const OrganizationDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const fetchOrganization = async () => {
      try {
        setIsLoading(true);
        const org = await organizationService.getOrganization(id);
        setOrganization(org);
      } catch (error) {
        console.error('Error fetching organization:', error);
        setNotification({
          type: 'error',
          message: error.message || 'Failed to load organization. Please try again.',
        });
        
        // Redirect to organizations list if not found
        if (error.message === 'Organization not found') {
          setTimeout(() => {
            navigate('/organizations');
          }, 2000);
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchOrganization();
    }
  }, [id, navigate]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="px-4 py-6 sm:px-0">
          <nav className="flex" aria-label="Breadcrumb">
            <ol className="flex items-center space-x-4">
              <li>
                <div>
                  <a href="/organizations" className="text-gray-400 hover:text-gray-500">
                    Organizations
                  </a>
                </div>
              </li>
              <li>
                <div className="flex items-center">
                  <svg className="flex-shrink-0 h-5 w-5 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="ml-4 text-sm font-medium text-gray-500">
                    {organization?.name || 'Loading...'}
                  </span>
                </div>
              </li>
            </ol>
          </nav>
        </div>

        {/* Content */}
        <div className="px-4 sm:px-0">
          <OrganizationDetail
            organization={organization}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <Notification
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );
};

export default OrganizationDetailPage;
