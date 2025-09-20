# Construction Management System - Frontend

A React.js frontend application for construction management with Tailwind CSS styling.

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Setup

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your backend URL and other settings
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

The frontend will start on `http://localhost:3333`

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build production bundle
- `npm run test` - Run test suite
- `npm start` - Alias for `npm run dev`

## Environment Variables

See `.env.example` for all required environment variables:

- `REACT_APP_BACKEND_URL` - Backend API base URL
- `REACT_APP_API_BASE_URL` - API endpoint base URL
- `REACT_APP_NAME` - Application name
- `REACT_APP_VERSION` - Application version

## Features

- **Health Check Integration**: Automatically checks backend connectivity
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Tailwind CSS**: Modern utility-first CSS framework
- **React Router**: Client-side routing support
- **Axios**: HTTP client for API communication

## Project Structure

```
frontend/
├── src/                   # Source code
│   ├── App.js            # Main application component
│   ├── index.js          # Application entry point
│   └── index.css         # Global styles with Tailwind
├── public/               # Static assets
│   └── index.html        # HTML template
├── dev-scripts/          # Development scripts
├── .env.example          # Environment variables template
├── webpack.config.js     # Webpack configuration
├── tailwind.config.js    # Tailwind CSS configuration
└── package.json          # Dependencies and scripts
```

## Development

The frontend follows these conventions:

- React.js for UI framework
- Tailwind CSS for styling
- Webpack for bundling
- Axios for HTTP requests
- React Router for navigation

## Backend Integration

The frontend automatically checks backend health on startup:

1. Makes a GET request to `${REACT_APP_BACKEND_URL}/health`
2. Displays connection status in the UI
3. Shows appropriate status indicators

## Testing

Run the test suite:
```bash
npm test
```

## Building for Production

Create a production build:
```bash
npm run build
```

The built files will be in the `dist/` directory.

## Contributing

1. Follow the PR template in `.github/pull_request_template.md`
2. Ensure all tests pass
3. Test backend connectivity
4. Include acceptance criteria in PR description
