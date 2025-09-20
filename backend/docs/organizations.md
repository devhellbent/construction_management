# Organizations API Documentation

## Overview

The Organizations API provides CRUD operations for managing organizations in the construction management system. Organizations serve as the foundational entity for multi-tenant support.

## Database Schema

### organizations Table

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique organization identifier |
| name | VARCHAR(255) | NOT NULL | Organization name |
| code | VARCHAR(100) | UNIQUE, NOT NULL | Short tenant code (uppercase letters, numbers, underscores only) |
| is_active | BOOLEAN | DEFAULT TRUE | Organization status |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Creation timestamp |
| updated_at | TIMESTAMP | NULL ON UPDATE CURRENT_TIMESTAMP | Last update timestamp |
| metadata | JSON | NULL | Additional organization data |

### Indexes

- `idx_organizations_code` - Index on code column for fast lookups
- `idx_organizations_active` - Index on is_active for filtering
- `idx_organizations_created_at` - Index on created_at for sorting

## API Endpoints

### Create Organization

**POST** `/admin/organizations`

Creates a new organization.

#### Request Body

```json
{
  "name": "Acme Constructions",
  "code": "ACME",
  "metadata": {
    "description": "Construction company",
    "type": "contractor"
  }
}
```

#### Response

**201 Created**
```json
{
  "id": 1,
  "name": "Acme Constructions",
  "code": "ACME",
  "is_active": true,
  "created_at": "2025-09-20T12:00:00.000Z",
  "updated_at": null,
  "metadata": {
    "description": "Construction company",
    "type": "contractor"
  }
}
```

#### Validation Rules

- `name`: Required, 2-255 characters
- `code`: Required, uppercase letters/numbers/underscores only, max 100 characters, must be unique
- `metadata`: Optional JSON object

#### Error Responses

- **400 Bad Request**: Validation failed
- **409 Conflict**: Organization code already exists

### List Organizations

**GET** `/admin/organizations`

Retrieves a paginated list of organizations.

#### Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| limit | integer | 20 | Number of records to return (max 100) |
| offset | integer | 0 | Number of records to skip |
| is_active | boolean | - | Filter by active status |
| search | string | - | Search in name and code |

#### Response

**200 OK**
```json
{
  "count": 1,
  "rows": [
    {
      "id": 1,
      "name": "Acme Constructions",
      "code": "ACME",
      "is_active": true,
      "created_at": "2025-09-20T12:00:00.000Z",
      "updated_at": null,
      "metadata": {
        "description": "Construction company",
        "type": "contractor"
      }
    }
  ]
}
```

### Get Organization by ID

**GET** `/admin/organizations/:id`

Retrieves a single organization by ID.

#### Response

**200 OK**
```json
{
  "id": 1,
  "name": "Acme Constructions",
  "code": "ACME",
  "is_active": true,
  "created_at": "2025-09-20T12:00:00.000Z",
  "updated_at": null,
  "metadata": {
    "description": "Construction company",
    "type": "contractor"
  }
}
```

#### Error Responses

- **400 Bad Request**: Invalid organization ID
- **404 Not Found**: Organization not found

### Update Organization

**PUT** `/admin/organizations/:id`

Updates an existing organization.

#### Request Body

```json
{
  "name": "Updated Acme Constructions",
  "is_active": true,
  "metadata": {
    "description": "Updated description",
    "type": "contractor"
  }
}
```

#### Response

**200 OK**
```json
{
  "id": 1,
  "name": "Updated Acme Constructions",
  "code": "ACME",
  "is_active": true,
  "created_at": "2025-09-20T12:00:00.000Z",
  "updated_at": "2025-09-20T12:30:00.000Z",
  "metadata": {
    "description": "Updated description",
    "type": "contractor"
  }
}
```

#### Error Responses

- **400 Bad Request**: Validation failed or invalid ID
- **404 Not Found**: Organization not found
- **409 Conflict**: Organization code already exists

### Delete Organization

**DELETE** `/admin/organizations/:id`

Soft deletes an organization (sets `is_active` to false).

#### Response

**204 No Content**

#### Error Responses

- **400 Bad Request**: Invalid organization ID
- **404 Not Found**: Organization not found

## Sample cURL Commands

### Create Organization

```bash
curl -X POST http://localhost:6666/admin/organizations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Organization",
    "code": "TESTORG",
    "metadata": {
      "description": "Test organization",
      "type": "test"
    }
  }'
```

### List Organizations

```bash
curl http://localhost:6666/admin/organizations?limit=10&offset=0
```

### Get Organization by ID

```bash
curl http://localhost:6666/admin/organizations/1
```

### Update Organization

```bash
curl -X PUT http://localhost:6666/admin/organizations/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Organization",
    "is_active": true
  }'
```

### Delete Organization

```bash
curl -X DELETE http://localhost:6666/admin/organizations/1
```

## Migration Information

- **Migration File**: `001_create_organizations.sql`
- **Tables Created**: `organizations`, `audit_logs`
- **Seed Data**: Default organization with code "DEFAULT" and admin user

## Security Notes

- All admin endpoints should be protected with authentication middleware
- Input validation prevents SQL injection
- Audit logging tracks all changes
- Soft delete preserves data integrity

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": "Error Type",
  "message": "Detailed error message"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `204` - No Content (for deletes)
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `409` - Conflict (duplicate data)
- `500` - Internal Server Error
