import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';

// Import pages
import OrganizationsListPage from './pages/OrganizationsListPage';
import OrganizationCreatePage from './pages/OrganizationCreatePage';
import OrganizationDetailPage from './pages/OrganizationDetailPage';
import OrganizationEditPage from './pages/OrganizationEditPage';

// Get environment variables with fallbacks
const getEnvVar = (key, defaultValue) => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  return defaultValue;
};

function App() {
  const [backendStatus, setBackendStatus] = useState('checking');
  const backendUrl = getEnvVar('REACT_APP_BACKEND_URL', 'http://localhost:4041');
  const appName = getEnvVar('REACT_APP_NAME', 'Construction Management System');
  const appVersion = getEnvVar('REACT_APP_VERSION', '1.0.0');
  const nodeEnv = getEnvVar('NODE_ENV', 'development');

  useEffect(() => {
    // Check backend health on component mount
    const checkBackendHealth = async () => {
      try {
        const response = await axios.get(`${backendUrl}/health`);
        if (response.data.status === 'ok') {
          setBackendStatus('connected');
        } else {
          setBackendStatus('error');
        }
      } catch (error) {
        console.error('Backend health check failed:', error);
        setBackendStatus('disconnected');
      }
    };

    checkBackendHealth();
  }, [backendUrl]);

  const getStatusColor = () => {
    switch (backendStatus) {
      case 'connected': return 'text-green-600';
      case 'disconnected': return 'text-red-600';
      case 'error': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusText = () => {
    switch (backendStatus) {
      case 'connected': return '✓ Backend Connected';
      case 'disconnected': return '✗ Backend Disconnected';
      case 'error': return '⚠ Backend Error';
      default: return '🔄 Checking Backend...';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl font-bold text-gray-900">
                  {appName}
                </h1>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                <a
                  href="/organizations"
                  className="border-indigo-500 text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                >
                  Organizations
                </a>
              </div>
            </div>
            <div className="flex items-center">
              <div className={`text-sm font-medium ${getStatusColor()}`}>
                {getStatusText()}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        <Routes>
          {/* Redirect root to organizations */}
          <Route path="/" element={<Navigate to="/organizations" replace />} />
          
          {/* Organization routes */}
          <Route path="/organizations" element={<OrganizationsListPage />} />
          <Route path="/organizations/create" element={<OrganizationCreatePage />} />
          <Route path="/organizations/:id" element={<OrganizationDetailPage />} />
          <Route path="/organizations/:id/edit" element={<OrganizationEditPage />} />
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/organizations" replace />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">
              {appName} v{appVersion}
            </div>
            <div className="text-xs text-gray-400">
              Backend: {backendUrl} | Env: {nodeEnv}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
