import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OrganizationForm from '../components/OrganizationForm';
import Notification from '../components/Notification';
import organizationService from '../services/organizationService';

const OrganizationCreatePage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  const handleSubmit = async (formData) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const newOrganization = await organizationService.createOrganization(formData);
      
      setNotification({
        type: 'success',
        message: `"${newOrganization.name}" has been created successfully.`,
      });
      
      // Redirect to the new organization's detail page after a short delay
      setTimeout(() => {
        navigate(`/organizations/${newOrganization.id}`);
      }, 1500);
      
    } catch (error) {
      console.error('Error creating organization:', error);
      
      if (error.code === 'CONFLICT') {
        setError({
          field: 'code',
          message: 'This code is already taken — please choose another.',
        });
      } else {
        setError({
          message: error.message || 'Failed to create organization. Please try again.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="px-4 py-6 sm:px-0">
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex-1 min-w-0">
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
                      <span className="ml-4 text-sm font-medium text-gray-500">Create</span>
                    </div>
                  </li>
                </ol>
              </nav>
              <h2 className="mt-2 text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                Create Organization
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Add a new organization to your system
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 sm:px-0">
          <div className="bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <OrganizationForm
                onSubmit={handleSubmit}
                isLoading={isLoading}
                error={error}
              />
            </div>
          </div>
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

export default OrganizationCreatePage;
