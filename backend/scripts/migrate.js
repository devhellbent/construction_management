#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { query, queryMulti } = require('../src/db');

// Ensure migrations tracking table exists
const ensureMigrationsTable = async () => {
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS applied_migrations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      filename VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      checksum VARCHAR(64)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;
  
  try {
    await query(createTableSQL);
    console.log('✓ Migrations tracking table ready');
  } catch (error) {
    console.error('✗ Failed to create migrations table:', error.message);
    process.exit(1);
  }
};

// Get list of migration files
const getMigrationFiles = () => {
  const migrationsDir = path.join(__dirname, '../migrations');
  
  if (!fs.existsSync(migrationsDir)) {
    console.log('No migrations directory found');
    return [];
  }
  
  return fs.readdirSync(migrationsDir)
    .filter(file => file.endsWith('.sql'))
    .sort();
};

// Get applied migrations
const getAppliedMigrations = async () => {
  try {
    const applied = await query('SELECT filename FROM applied_migrations ORDER BY applied_at');
    return applied.map(row => row.filename);
  } catch (error) {
    console.error('Error fetching applied migrations:', error.message);
    return [];
  }
};

// Calculate file checksum
const calculateChecksum = (content) => {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(content).digest('hex');
};

// Apply a single migration
const applyMigration = async (filename) => {
  const filePath = path.join(__dirname, '../migrations', filename);
  const content = fs.readFileSync(filePath, 'utf8');
  const checksum = calculateChecksum(content);
  
  try {
    console.log(`Applying migration: ${filename}`);
    
    // Execute migration SQL
    await queryMulti(content);
    
    // Record applied migration
    await query(
      'INSERT INTO applied_migrations (filename, checksum) VALUES (?, ?)',
      [filename, checksum]
    );
    
    console.log(`✓ Applied: ${filename}`);
    return true;
  } catch (error) {
    console.error(`✗ Failed to apply ${filename}:`, error.message);
    return false;
  }
};

// Main migration runner
const runMigrations = async () => {
  console.log('🔄 Starting migration process...\n');
  
  try {
    // Ensure tracking table exists
    await ensureMigrationsTable();
    
    // Get migration files and applied migrations
    const migrationFiles = getMigrationFiles();
    const appliedMigrations = await getAppliedMigrations();
    
    console.log(`Found ${migrationFiles.length} migration files`);
    console.log(`${appliedMigrations.length} migrations already applied\n`);
    
    if (migrationFiles.length === 0) {
      console.log('No migrations to run');
      return;
    }
    
    // Find unapplied migrations
    const unappliedMigrations = migrationFiles.filter(
      file => !appliedMigrations.includes(file)
    );
    
    if (unappliedMigrations.length === 0) {
      console.log('All migrations are up to date');
      return;
    }
    
    console.log(`Running ${unappliedMigrations.length} unapplied migrations:\n`);
    
    // Apply each unapplied migration
    let successCount = 0;
    for (const filename of unappliedMigrations) {
      const success = await applyMigration(filename);
      if (success) {
        successCount++;
      } else {
        console.log(`\nMigration process stopped due to error`);
        break;
      }
    }
    
    console.log(`\n✅ Migration process completed: ${successCount}/${unappliedMigrations.length} migrations applied`);
    
  } catch (error) {
    console.error('Migration process failed:', error.message);
    process.exit(1);
  }
};

// Run migrations if this script is executed directly
if (require.main === module) {
  runMigrations()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { runMigrations };
