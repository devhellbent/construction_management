import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import OrganizationList from '../components/OrganizationList';
import Pagination from '../components/Pagination';
import Notification from '../components/Notification';
import ConfirmDialog from '../components/ConfirmDialog';
import organizationService from '../services/organizationService';

const OrganizationsListPage = () => {
  const [organizations, setOrganizations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage] = useState(20);
  const [notification, setNotification] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const fetchOrganizations = async (page = 1) => {
    try {
      setIsLoading(true);
      const offset = (page - 1) * itemsPerPage;
      const response = await organizationService.listOrganizations({
        limit: itemsPerPage,
        offset,
      });
      
      setOrganizations(response.rows);
      setTotalCount(response.count);
      setCurrentPage(page);
    } catch (error) {
      console.error('Error fetching organizations:', error);
      setNotification({
        type: 'error',
        message: error.message || 'Failed to load organizations. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const handlePageChange = (page) => {
    fetchOrganizations(page);
  };

  const handleDelete = (organization) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Archive Organization',
      message: `Are you sure you want to archive "${organization.name}"? This action can be undone later.`,
      confirmText: 'Archive',
      cancelText: 'Cancel',
      type: 'warning',
      onConfirm: async () => {
        try {
          await organizationService.deleteOrganization(organization.id);
          setNotification({
            type: 'success',
            message: `"${organization.name}" has been archived successfully.`,
          });
          // Refresh the list
          fetchOrganizations(currentPage);
        } catch (error) {
          console.error('Error deleting organization:', error);
          setNotification({
            type: 'error',
            message: error.message || 'Failed to archive organization. Please try again.',
          });
        } finally {
          setConfirmDialog(null);
        }
      },
      onCancel: () => setConfirmDialog(null),
    });
  };

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="px-4 py-6 sm:px-0">
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                Organizations
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Manage your organizations and their settings
              </p>
            </div>
            <div className="mt-4 flex md:mt-0 md:ml-4">
              <Link
                to="/organizations/create"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <svg className="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                New Organization
              </Link>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 sm:px-0">
          <OrganizationList
            organizations={organizations}
            isLoading={isLoading}
            onDelete={handleDelete}
          />
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalCount}
                itemsPerPage={itemsPerPage}
                onPageChange={handlePageChange}
              />
            </div>
          )}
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

      {/* Confirm Dialog */}
      {confirmDialog && (
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          title={confirmDialog.title}
          message={confirmDialog.message}
          confirmText={confirmDialog.confirmText}
          cancelText={confirmDialog.cancelText}
          type={confirmDialog.type}
          onConfirm={confirmDialog.onConfirm}
          onCancel={confirmDialog.onCancel}
        />
      )}
    </div>
  );
};

export default OrganizationsListPage;
