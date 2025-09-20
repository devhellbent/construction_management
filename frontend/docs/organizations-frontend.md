# Organizations Frontend Documentation

## Overview

The Organizations frontend provides a complete user interface for managing organizations in the construction management system. It includes list, create, edit, and detail views with full CRUD functionality.

## Local Development Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Backend server running on http://localhost:6666

### Installation and Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your backend URL
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

The frontend will start on `http://localhost:3333`

### Environment Configuration

Key environment variables in `.env`:

```bash
# Backend API Configuration
REACT_APP_BACKEND_URL=http://localhost:4041
REACT_APP_API_BASE_URL=http://localhost:6666/api

# Application Configuration
REACT_APP_NAME=Construction Management System
REACT_APP_VERSION=1.0.0

# Development Configuration
REACT_APP_DEBUG=true
```

## Pages and Navigation

### Available Routes

- `/` - Redirects to `/organizations`
- `/organizations` - Organizations list page
- `/organizations/create` - Create new organization
- `/organizations/:id` - Organization detail page
- `/organizations/:id/edit` - Edit organization

### Navigation Flow

1. **List Page** (`/organizations`)
   - Shows paginated list of organizations
   - Actions: View, Edit, Archive
   - Empty state with "Create Organization" CTA

2. **Create Page** (`/organizations/create`)
   - Form with validation
   - Success: Redirect to detail page
   - Error: Show inline validation messages

3. **Detail Page** (`/organizations/:id`)
   - Read-only view of organization
   - Actions: Edit, Back to List
   - Shows all organization data

4. **Edit Page** (`/organizations/:id/edit`)
   - Pre-filled form with current data
   - Success: Redirect to detail page
   - Error: Show inline validation messages

## Components

### OrganizationList
- **Purpose**: Display paginated list of organizations
- **Features**: 
  - Responsive table/card layout
  - Status indicators (Active/Inactive)
  - Action buttons (View, Edit, Archive)
  - Empty state with CTA
  - Loading skeleton

### OrganizationForm
- **Purpose**: Reusable form for create/edit operations
- **Features**:
  - Client-side validation
  - Real-time error display
  - Loading states
  - Accessible form controls
  - Metadata JSON editor

### OrganizationDetail
- **Purpose**: Read-only organization information display
- **Features**:
  - Organized information sections
  - Status indicators
  - Action buttons
  - Responsive layout

### Reusable UI Components

#### Pagination
- **Features**: Page navigation, item count display, responsive design
- **Usage**: Used by OrganizationList for pagination

#### Notification
- **Features**: Success/error/warning/info messages, auto-dismiss, manual close
- **Usage**: Global notifications for user feedback

#### ConfirmDialog
- **Features**: Confirmation dialogs, loading states, different types
- **Usage**: Archive confirmation in OrganizationList

## API Integration

### OrganizationService

The `organizationService` handles all API communication:

```javascript
// Create organization
await organizationService.createOrganization({
  name: 'Test Organization',
  code: 'TEST',
  metadata: { description: 'Test org' }
});

// List organizations
const result = await organizationService.listOrganizations({
  limit: 20,
  offset: 0,
  is_active: true,
  search: 'test'
});

// Get organization
const org = await organizationService.getOrganization(1);

// Update organization
const updated = await organizationService.updateOrganization(1, {
  name: 'Updated Name',
  is_active: false
});

// Delete organization
await organizationService.deleteOrganization(1);
```

### Error Handling

- **409 Conflicts**: Handled with field-specific error messages
- **Network Errors**: User-friendly error messages with retry options
- **Validation Errors**: Inline validation with real-time feedback

## Form Validation

### Client-Side Validation Rules

- **Name**: Required, 2-255 characters
- **Code**: Required, uppercase letters/numbers/underscores only, max 100 characters
- **Metadata**: Optional JSON object

### Server-Side Error Handling

- **Duplicate Code**: Shows "This code is already taken — please choose another"
- **Validation Errors**: Field-specific error messages
- **Network Errors**: Generic error message with retry option

## Responsive Design

### Breakpoints Tested

- **360px (Mobile)**: Card layout, stacked navigation, touch-friendly buttons
- **768px (Tablet)**: Hybrid layout, improved spacing
- **1024px (Desktop)**: Full table layout, optimal spacing

### Mobile-First Approach

- Touch-friendly interface
- Optimized for thumb navigation
- Readable text sizes
- Accessible form controls

## Accessibility Features

### WCAG AA Compliance

- **Color Contrast**: Sufficient contrast ratios for all text and buttons
- **Keyboard Navigation**: All interactive elements reachable via keyboard
- **Screen Reader Support**: Proper ARIA labels and semantic HTML
- **Focus Management**: Clear focus indicators

### Semantic HTML

- Proper heading hierarchy (h1, h2, h3)
- Form labels associated with inputs
- Button roles and states
- List structures for navigation

### ARIA Attributes

- `aria-label` for icon buttons
- `aria-describedby` for form validation
- `aria-invalid` for error states
- `role="alert"` for error messages

## Testing

### Unit Tests

- Component validation logic
- Service method functionality
- Error handling scenarios

### E2E Test Scenarios

1. **Create Organization (Happy Path)**
   - Navigate to create page
   - Fill form with valid data
   - Submit and verify redirect to detail page

2. **Create Organization with Duplicate Code**
   - Fill form with existing code
   - Submit and verify error message
   - Change code and resubmit

3. **Edit Organization**
   - Navigate to edit page
   - Modify values
   - Submit and verify changes

4. **Delete Organization**
   - Click archive button
   - Confirm deletion
   - Verify removal from list

## Example cURL Sequences and UI Mapping

### Create Organization

**cURL Command:**
```bash
curl -X POST http://localhost:6666/admin/organizations \
  -H "Content-Type: application/json" \
  -d '{"name": "Acme Constructions", "code": "ACME"}'
```

**UI Flow:**
1. User navigates to `/organizations/create`
2. Fills form with "Acme Constructions" and "ACME"
3. Clicks "Create Organization"
4. Success notification appears
5. Redirects to `/organizations/1` (detail page)

### List Organizations

**cURL Command:**
```bash
curl http://localhost:6666/admin/organizations?limit=20&offset=0
```

**UI Flow:**
1. User navigates to `/organizations`
2. Sees paginated list with organization cards/rows
3. Can use pagination controls
4. Can click "View", "Edit", or "Archive" actions

### Update Organization

**cURL Command:**
```bash
curl -X PUT http://localhost:6666/admin/organizations/1 \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Acme", "is_active": false}'
```

**UI Flow:**
1. User navigates to `/organizations/1/edit`
2. Form pre-filled with current data
3. User modifies name and unchecks "Active"
4. Clicks "Update Organization"
5. Success notification appears
6. Redirects to `/organizations/1` (detail page)

## Security Considerations

### Authentication

- JWT token stored in localStorage (when implemented)
- Automatic token inclusion in API requests
- Token refresh handling (future implementation)

### Input Sanitization

- Client-side validation prevents invalid data submission
- Server-side validation provides additional security
- XSS prevention through React's built-in escaping

### API Security

- All admin endpoints require authentication (noted in documentation)
- HTTPS enforcement in production
- CORS configuration for cross-origin requests

## Performance Considerations

### Bundle Size Optimization

- Modular component structure
- Lazy loading for heavy components (future implementation)
- Tree shaking for unused code elimination

### API Optimization

- Pagination to limit data transfer
- Caching strategies (future implementation)
- Request deduplication

## Future Enhancements

### Planned Features

- Advanced search and filtering
- Bulk operations
- Export functionality
- Audit trail display
- Real-time updates

### Technical Improvements

- State management with Redux/Zustand
- Service worker for offline support
- Advanced caching strategies
- Performance monitoring
