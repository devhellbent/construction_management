-- Seed default organization and admin user
-- This seed creates the initial organization and admin user for system setup

-- Insert default organization (idempotent)
INSERT IGNORE INTO organizations (id, name, code, is_active, metadata) 
VALUES (1, 'Default Organization', 'DEFAULT', TRUE, '{"description": "Default organization for system setup", "type": "system"}');

-- Create users table if it doesn't exist (for admin user)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role ENUM('superadmin', 'org_admin', 'manager', 'staff') DEFAULT 'staff',
    org_id INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (org_id) REFERENCES organizations(id),
    INDEX idx_users_email (email),
    INDEX idx_users_org_id (org_id),
    INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default admin user (idempotent)
-- Password is 'admin123' hashed with bcrypt (cost 10)
INSERT IGNORE INTO users (id, email, password_hash, first_name, last_name, role, org_id, is_active)
VALUES (1, 'admin@default.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'System', 'Administrator', 'superadmin', 1, TRUE);

-- Log the seed operation
INSERT INTO audit_logs (table_name, record_id, action, new_values)
VALUES ('organizations', 1, 'INSERT', '{"source": "seed", "description": "Default organization created"}');

INSERT INTO audit_logs (table_name, record_id, action, new_values)
VALUES ('users', 1, 'INSERT', '{"source": "seed", "description": "Default admin user created"}');
