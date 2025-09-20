# Construction Management System - Backend

A Node.js + Express.js backend API for construction management with MySQL database support.

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Setup

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials and other settings
   ```

3. **Run migrations:**
   ```bash
   npm run migrate
   ```

4. **Run seed data (optional):**
   ```bash
   npm run seed
   ```

5. **Start development server:**
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:6666`

## Available Scripts

- `npm run dev` - Start development server with nodemon
- `npm run start` - Start production server
- `npm run migrate` - Run database migrations
- `npm run seed` - Run database seed files
- `npm test` - Run test suite

## Health Check

Test the server health:
```bash
curl http://localhost:6666/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456
}
```

## Database Migrations

Migrations are stored in the `migrations/` directory as `.sql` files. The migration runner:

- Creates an `applied_migrations` tracking table
- Executes unapplied migration files in alphabetical order
- Supports multi-statement SQL files
- Records applied migrations with checksums

### Running Migrations

```bash
# Run all pending migrations
npm run migrate

# Or run directly
node scripts/migrate.js
```

### Creating Migrations

1. Create a new `.sql` file in `migrations/` directory
2. Use descriptive filename with timestamp: `001_create_users_table.sql`
3. Write your SQL statements
4. Run `npm run migrate` to apply

## Database Seeds

Seed files are stored in `migrations/seeds/` directory. Use seeds for:

- Initial admin user creation
- Default organization setup
- Reference data (roles, permissions, etc.)

### Running Seeds

```bash
# Run all seed files
npm run seed

# Or run directly
node scripts/seed.js
```

## Project Structure

```
backend/
├── src/                    # Source code
│   ├── app.js             # Main application entry point
│   └── db.js              # Database connection helper
├── migrations/             # Database migration files
│   └── seeds/             # Database seed files
├── scripts/               # Utility scripts
│   ├── migrate.js         # Migration runner
│   └── seed.js            # Seed runner
├── uploads/               # File upload storage
├── tests/                 # Test files
├── docs/                  # Documentation
├── .env.example           # Environment variables template
└── package.json           # Dependencies and scripts
```

## Environment Variables

See `.env.example` for all required environment variables:

- Database connection settings
- JWT secrets and configuration
- File upload settings
- Email configuration
- Server settings

## Development

The backend follows these conventions:

- Express.js for web framework
- MySQL2 for database connectivity
- JWT for authentication
- bcryptjs for password hashing
- Helmet for security headers
- CORS for cross-origin requests

## Testing

Run the test suite:
```bash
npm test
```

## API Documentation

API documentation will be available at `/docs` (Swagger) once implemented.

## Contributing

1. Follow the PR template in `.github/pull_request_template.md`
2. Ensure all tests pass
3. Run migrations before submitting
4. Include acceptance criteria in PR description
