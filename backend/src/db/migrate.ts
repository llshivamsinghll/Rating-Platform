import pool from './index';

const createTables = async () => {
  const client = await pool.connect();
  
  try {
    console.log('Starting database migration...');

    // Create ENUM type for roles
    await client.query(`
      DO $$ BEGIN
        CREATE TYPE user_role AS ENUM ('SYSTEM_ADMIN', 'NORMAL_USER', 'STORE_OWNER');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(60) NOT NULL CHECK (CHAR_LENGTH(name) >= 3 AND CHAR_LENGTH(name) <= 60),
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        address VARCHAR(400),
        role user_role DEFAULT 'NORMAL_USER',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Alter existing table to update constraints
    await client.query(`
      ALTER TABLE users ALTER COLUMN address TYPE VARCHAR(400);
    `).catch(() => {
      // Ignore error if already correct type
    });

    // Update name column length and add check constraint
    await client.query(`
      ALTER TABLE users ALTER COLUMN name TYPE VARCHAR(60);
    `).catch(() => {
      // Ignore error if already correct type
    });
    
    // Drop old constraint if exists
    await client.query(`
      ALTER TABLE users DROP CONSTRAINT IF EXISTS users_name_length_check;
    `).catch(() => {
      // Ignore error if constraint doesn't exist
    });
    
    // Add updated constraint
    await client.query(`
      DO $$ BEGIN
        ALTER TABLE users ADD CONSTRAINT users_name_length_check 
        CHECK (CHAR_LENGTH(name) >= 3 AND CHAR_LENGTH(name) <= 60);
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `).catch(() => {
      // Ignore error if constraint already exists
    });

    // Create stores table
    await client.query(`
      CREATE TABLE IF NOT EXISTS stores (
        id SERIAL PRIMARY KEY,
        name VARCHAR(60) NOT NULL CHECK (CHAR_LENGTH(name) >= 3 AND CHAR_LENGTH(name) <= 60),
        email VARCHAR(255) UNIQUE NOT NULL,
        address VARCHAR(400),
        owner_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Alter existing stores table
    await client.query(`
      ALTER TABLE stores ALTER COLUMN address TYPE VARCHAR(400);
    `).catch(() => {
      // Ignore error if constraint doesn't exist
    });

    // Update name column length and add check constraint
    await client.query(`
      ALTER TABLE stores ALTER COLUMN name TYPE VARCHAR(60);
    `).catch(() => {
      // Ignore error if already correct type
    });
    
    // Drop old constraint if exists
    await client.query(`
      ALTER TABLE stores DROP CONSTRAINT IF EXISTS stores_name_length_check;
    `).catch(() => {
      // Ignore error if constraint doesn't exist
    });
    
    // Add updated constraint
    await client.query(`
      DO $$ BEGIN
        ALTER TABLE stores ADD CONSTRAINT stores_name_length_check 
        CHECK (CHAR_LENGTH(name) >= 3 AND CHAR_LENGTH(name) <= 60);
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `).catch(() => {
      // Ignore error if constraint already exists
    });

    // Create ratings table
    await client.query(`
      CREATE TABLE IF NOT EXISTS ratings (
        id SERIAL PRIMARY KEY,
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        store_id INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, store_id)
      );
    `);

    // Create indexes for better performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
      CREATE INDEX IF NOT EXISTS idx_stores_owner ON stores(owner_id);
      CREATE INDEX IF NOT EXISTS idx_ratings_user ON ratings(user_id);
      CREATE INDEX IF NOT EXISTS idx_ratings_store ON ratings(store_id);
    `);

    console.log('Database migration completed successfully!');
    console.log('Tables created: users, stores, ratings');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run migration
createTables()
  .then(() => {
    console.log('Migration script finished');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration error:', error);
    process.exit(1);
  });
