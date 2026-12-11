const { pool } = require('../config/postgrase');

const createTables = async () => {
  const queryText = `
    -- 1. Subscription Table (पहले इसलिए क्योंकि users और purchases इस पर निर्भर हैं)
    CREATE TABLE IF NOT EXISTS subscriptions (
      id SERIAL PRIMARY KEY,
      subscription_name VARCHAR(150) NOT NULL,
      feature_benefits JSONB,
      subscription_description TEXT,
      amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
      access_keys TEXT,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- 2. Mastertable
    CREATE TABLE IF NOT EXISTS masters (
      id SERIAL PRIMARY KEY,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100),
      auth_username VARCHAR(100) UNIQUE NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      mobile VARCHAR(20),
      password VARCHAR(255) NOT NULL,
      online_status BOOLEAN DEFAULT FALSE,
      delete_status BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- 3. User Table
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100),
      auth_username VARCHAR(100) UNIQUE NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      mobile VARCHAR(20),
      password VARCHAR(255) NOT NULL,
      suspend_status BOOLEAN DEFAULT FALSE,
      subscription_id INTEGER REFERENCES subscriptions(id) ON DELETE SET NULL,
      online_status BOOLEAN DEFAULT FALSE,
      delete_status BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- 4. Role Table
    CREATE TABLE IF NOT EXISTS roles (
      id SERIAL PRIMARY KEY,
      role_name VARCHAR(100) NOT NULL,
      role_access JSONB,
      owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      active_status BOOLEAN DEFAULT TRUE,
      creator_id INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- 5. Sub User Table
    CREATE TABLE IF NOT EXISTS sub_users (
      id SERIAL PRIMARY KEY,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100),
      auth_username VARCHAR(100) UNIQUE NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      mobile VARCHAR(20),
      password VARCHAR(255) NOT NULL,
      online_status BOOLEAN DEFAULT FALSE,
      delete_status BOOLEAN DEFAULT FALSE,
      owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      role_id INTEGER REFERENCES roles(id) ON DELETE SET NULL,
      suspend_status BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- 6. Project Table
    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      project_name VARCHAR(150) NOT NULL,
      project_description TEXT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      deadline TIMESTAMP,
      complete_status VARCHAR(50) DEFAULT 'pending',
      creator_id INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- 7. Tasks Table
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      task_name VARCHAR(200) NOT NULL,
      task_description TEXT,
      project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
      assign_id INTEGER REFERENCES sub_users(id) ON DELETE SET NULL,
      deadline TIMESTAMP,
      complete_status VARCHAR(50) DEFAULT 'pending',
      creator_id INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- 8. Chat Storage Table
    CREATE TABLE IF NOT EXISTS chat_storage (
      id SERIAL PRIMARY KEY,
      sender_id INTEGER NOT NULL,
      receiver_id INTEGER NOT NULL,
      messages TEXT,
      files JSONB,
      creator_id INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- 9. Notification Table
    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      sender_id INTEGER,
      receiver_id INTEGER NOT NULL,
      messages TEXT NOT NULL,
      files JSONB,
      is_check BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- 10. Purchase Table
    CREATE TABLE IF NOT EXISTS purchases (
      id SERIAL PRIMARY KEY,
      subscription_id INTEGER REFERENCES subscriptions(id) ON DELETE SET NULL,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      expire_date TIMESTAMP,
      starting_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      access_keys TEXT,
      is_active BOOLEAN DEFAULT TRUE,
      paying_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
      suspend_plan_status BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  try {
    await pool.query(queryText);
    console.log('All 10 tables created successfully!');
  } catch (err) {
    console.error('Error creating tables:', err.message);
    throw err;
  }
};


if (require.main === module) {
  createTables()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = createTables;