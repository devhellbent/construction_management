const mysql = require('mysql2/promise');
require('dotenv').config();

// Database connection configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'construction_management',
  multipleStatements: true,
  charset: 'utf8mb4'
};

let pool;

// Initialize connection pool
const initPool = () => {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
  }
  return pool;
};

// Execute a parameterized query
const query = async (sql, params = []) => {
  try {
    const connection = await initPool();
    const [rows] = await connection.execute(sql, params);
    return rows;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

// Execute multiple statements (for migrations)
const queryMulti = async (sql, params = []) => {
  try {
    const connection = await initPool();
    const [rows] = await connection.query(sql, params);
    return rows;
  } catch (error) {
    console.error('Database multi-query error:', error);
    throw error;
  }
};

// Transaction wrapper
const withTransaction = async (callback) => {
  const connection = await initPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Test database connection
const testConnection = async () => {
  try {
    const connection = await initPool();
    await connection.execute('SELECT 1');
    console.log('Database connection successful');
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
};

module.exports = {
  query,
  queryMulti,
  withTransaction,
  testConnection,
  initPool
};
