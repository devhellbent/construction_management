import React, { useState, useEffect } from 'react';

const OrganizationForm = ({ 
  initialData = {}, 
  onSubmit, 
  isLoading = false, 
  error = null,
  className = '' 
}) => {
  const [formData, setFormData] = useState({
    name: initialData.name || '',
    code: initialData.code || '',
    is_active: initialData.is_active !== undefined ? initialData.is_active : true,
    metadata: initialData.metadata || null,
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Update form data when initialData changes
  useEffect(() => {
    setFormData({
      name: initialData.name || '',
      code: initialData.code || '',
      is_active: initialData.is_active !== undefined ? initialData.is_active : true,
      metadata: initialData.metadata || null,
    });
  }, [initialData]);

  // Clear field-specific errors when server error changes
  useEffect(() => {
    if (error?.field) {
      setErrors(prev => ({ ...prev, [error.field]: error.message }));
    }
  }, [error]);

  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case 'name':
        if (!value.trim()) {
          newErrors.name = 'Organization name is required';
        } else if (value.trim().length < 2) {
          newErrors.name = 'Name must be at least 2 characters long';
        } else if (value.trim().length > 255) {
          newErrors.name = 'Name must be 255 characters or less';
        } else {
          delete newErrors.name;
        }
        break;

      case 'code':
        if (!value.trim()) {
          newErrors.code = 'Organization code is required';
        } else if (!/^[A-Z0-9_]+$/.test(value)) {
          newErrors.code = 'Code must contain only uppercase letters, numbers, and underscores';
        } else if (value.trim().length > 100) {
          newErrors.code = 'Code must be 100 characters or less';
        } else {
          delete newErrors.code;
        }
        break;

      default:
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;

    setFormData(prev => ({
      ...prev,
      [name]: fieldValue
    }));

    // Validate field if it has been touched
    if (touched[name]) {
      validateField(name, fieldValue);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Mark all fields as touched
    const allTouched = Object.keys(formData).reduce((acc, key) => {
      acc[key] = true;
      return acc;
    }, {});
    setTouched(allTouched);

    // Validate all fields
    const isNameValid = validateField('name', formData.name);
    const isCodeValid = validateField('code', formData.code);

    if (isNameValid && isCodeValid) {
      // Prepare data for submission
      const submitData = {
        name: formData.name.trim(),
        code: formData.code.trim(),
        is_active: formData.is_active,
      };

      // Include metadata if it's not null/empty
      if (formData.metadata) {
        submitData.metadata = formData.metadata;
      }

      onSubmit(submitData);
    }
  };

  const isFormValid = Object.keys(errors).length === 0 && 
                     formData.name.trim() && 
                     formData.code.trim();

  return (
    <form onSubmit={handleSubmit} className={`space-y-6 ${className}`}>
      {/* Name Field */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
          Organization Name *
        </label>
        <div className="mt-1">
          <input
            type="text"
            name="name"
            id="name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
              errors.name ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''
            }`}
            placeholder="Enter organization name"
            aria-describedby={errors.name ? 'name-error' : undefined}
            aria-invalid={errors.name ? 'true' : 'false'}
          />
          {errors.name && (
            <p id="name-error" className="mt-2 text-sm text-red-600" role="alert">
              {errors.name}
            </p>
          )}
        </div>
      </div>

      {/* Code Field */}
      <div>
        <label htmlFor="code" className="block text-sm font-medium text-gray-700">
          Organization Code *
        </label>
        <div className="mt-1">
          <input
            type="text"
            name="code"
            id="code"
            value={formData.code}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm uppercase ${
              errors.code ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''
            }`}
            placeholder="Enter organization code (e.g., ACME)"
            aria-describedby={errors.code ? 'code-error' : undefined}
            aria-invalid={errors.code ? 'true' : 'false'}
            style={{ textTransform: 'uppercase' }}
          />
          <p className="mt-1 text-sm text-gray-500">
            Use uppercase letters, numbers, and underscores only
          </p>
          {errors.code && (
            <p id="code-error" className="mt-2 text-sm text-red-600" role="alert">
              {errors.code}
            </p>
          )}
        </div>
      </div>

      {/* Active Status Field */}
      <div>
        <div className="flex items-center">
          <input
            type="checkbox"
            name="is_active"
            id="is_active"
            checked={formData.is_active}
            onChange={handleChange}
            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
          />
          <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
            Organization is active
          </label>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Inactive organizations are archived but not deleted
        </p>
      </div>

      {/* Metadata Field (Optional) */}
      <div>
        <label htmlFor="metadata" className="block text-sm font-medium text-gray-700">
          Additional Information
        </label>
        <div className="mt-1">
          <textarea
            name="metadata"
            id="metadata"
            rows={3}
            value={formData.metadata ? JSON.stringify(formData.metadata, null, 2) : ''}
            onChange={(e) => {
              try {
                const parsed = e.target.value ? JSON.parse(e.target.value) : null;
                setFormData(prev => ({ ...prev, metadata: parsed }));
              } catch {
                // Invalid JSON, keep the raw value for editing
                setFormData(prev => ({ ...prev, metadata: e.target.value }));
              }
            }}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="Enter additional information as JSON (optional)"
          />
          <p className="mt-1 text-sm text-gray-500">
            Optional JSON data for additional organization information
          </p>
        </div>
      </div>

      {/* General Error Message */}
      {error && !error.field && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Error
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Submit Button */}
      <div className="flex justify-end space-x-3">
        <button
          type="submit"
          disabled={!isFormValid || isLoading}
          className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
            !isFormValid || isLoading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {initialData.id ? 'Updating...' : 'Creating...'}
            </>
          ) : (
            initialData.id ? 'Update Organization' : 'Create Organization'
          )}
        </button>
      </div>
    </form>
  );
};

export default OrganizationForm;
