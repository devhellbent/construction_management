#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { query, queryMulti } = require('../src/db');

// Get list of seed files
const getSeedFiles = () => {
  const seedsDir = path.join(__dirname, '../migrations/seeds');
  
  if (!fs.existsSync(seedsDir)) {
    console.log('No seeds directory found');
    return [];
  }
  
  return fs.readdirSync(seedsDir)
    .filter(file => file.endsWith('.sql'))
    .sort();
};

// Execute a seed file
const executeSeedFile = async (filename) => {
  const filePath = path.join(__dirname, '../migrations/seeds', filename);
  const content = fs.readFileSync(filePath, 'utf8');
  
  try {
    console.log(`Executing seed: ${filename}`);
    
    // Execute seed SQL
    await queryMulti(content);
    
    console.log(`✓ Executed: ${filename}`);
    return true;
  } catch (error) {
    console.error(`✗ Failed to execute ${filename}:`, error.message);
    return false;
  }
};

// Main seed runner
const runSeeds = async () => {
  console.log('🌱 Starting seed process...\n');
  
  try {
    const seedFiles = getSeedFiles();
    
    if (seedFiles.length === 0) {
      console.log('No seed files found in migrations/seeds/');
      return;
    }
    
    console.log(`Found ${seedFiles.length} seed files\n`);
    
    // Execute each seed file
    let successCount = 0;
    for (const filename of seedFiles) {
      const success = await executeSeedFile(filename);
      if (success) {
        successCount++;
      } else {
        console.log(`\nSeed process stopped due to error`);
        break;
      }
    }
    
    console.log(`\n✅ Seed process completed: ${successCount}/${seedFiles.length} seeds executed`);
    
  } catch (error) {
    console.error('Seed process failed:', error.message);
    process.exit(1);
  }
};

// Run seeds if this script is executed directly
if (require.main === module) {
  runSeeds()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { runSeeds };
