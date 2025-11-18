import pool from './index';
import bcrypt from 'bcrypt';

const seedDatabase = async () => {
  const client = await pool.connect();

  try {
    console.log('Starting database seed...');

    // Hash password helper
    const hashPassword = async (password: string) => {
      return await bcrypt.hash(password, 10);
    };

    // Create System Admin
    const adminResult = await client.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email`,
      [
        'Admin User',
        'admin@ratings.com',
        await hashPassword('Admin@123'),
        '123 Admin Street, Admin City, AdminState - 100001',
        'SYSTEM_ADMIN',
      ]
    );
    if (adminResult.rows.length > 0) {
      console.log('Created admin:', adminResult.rows[0].email);
    }

    // Create Store Owners
    const owner1Result = await client.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email`,
      [
        'John Smith',
        'owner1@store.com',
        await hashPassword('Owner@123'),
        '456 Store Avenue, Business District, CityName - 200002',
        'STORE_OWNER',
      ]
    );

    const owner2Result = await client.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email`,
      [
        'Sarah Johnson',
        'owner2@store.com',
        await hashPassword('Owner@456'),
        '789 Commerce Road, Shopping Center, TownName - 300003',
        'STORE_OWNER',
      ]
    );
    console.log('Created store owners');

    // Get owner IDs
    const owner1Id = owner1Result.rows[0]?.id;
    const owner2Id = owner2Result.rows[0]?.id;

    // Create Stores (only if owners were created)
    if (owner1Id) {
      await client.query(
        `INSERT INTO stores (name, email, address, owner_id)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (email) DO NOTHING`,
        [
          'Best Store',
          'contact@beststore.com',
          '456 Store Avenue, Business District, CityName - 200002',
          owner1Id,
        ]
      );
    }

    if (owner2Id) {
      await client.query(
        `INSERT INTO stores (name, email, address, owner_id)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (email) DO NOTHING`,
        [
          'Great Shop',
          'info@greatshop.com',
          '789 Commerce Road, Shopping Center, TownName - 300003',
          owner2Id,
        ]
      );
    }
    console.log('Created stores');

    // Create Normal Users
    const user1Result = await client.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      [
        'Michael Brown',
        'user1@example.com',
        await hashPassword('User@123'),
        '111 User Lane, Residential Area, UserCity - 400004',
        'NORMAL_USER',
      ]
    );

    const user2Result = await client.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      [
        'Emily Davis',
        'user2@example.com',
        await hashPassword('User@456'),
        '222 Customer Street, Suburb Area, UserTown - 500005',
        'NORMAL_USER',
      ]
    );

    const user3Result = await client.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      [
        'David Wilson',
        'user3@example.com',
        await hashPassword('User@789'),
        '333 Buyer Boulevard, Downtown District, MegaCity - 600006',
        'NORMAL_USER',
      ]
    );
    console.log('Created normal users');

    // Get store IDs
    const storesResult = await client.query('SELECT id FROM stores ORDER BY id LIMIT 2');
    const store1Id = storesResult.rows[0]?.id;
    const store2Id = storesResult.rows[1]?.id;

    // Create Ratings (if users and stores exist)
    if (user1Result.rows[0] && store1Id) {
      await client.query(
        `INSERT INTO ratings (user_id, store_id, rating)
         VALUES ($1, $2, $3), ($1, $4, $5)
         ON CONFLICT (user_id, store_id) DO NOTHING`,
        [user1Result.rows[0].id, store1Id, 5, store2Id, 3]
      );
    }

    if (user2Result.rows[0] && store1Id) {
      await client.query(
        `INSERT INTO ratings (user_id, store_id, rating)
         VALUES ($1, $2, $3), ($1, $4, $5)
         ON CONFLICT (user_id, store_id) DO NOTHING`,
        [user2Result.rows[0].id, store1Id, 4, store2Id, 4]
      );
    }

    if (user3Result.rows[0] && store1Id) {
      await client.query(
        `INSERT INTO ratings (user_id, store_id, rating)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, store_id) DO NOTHING`,
        [user3Result.rows[0].id, store1Id, 5]
      );
    }
    console.log('Created ratings');

    console.log('\nDatabase seeded successfully!');
    console.log('\nSample accounts:');
    console.log('   Admin: admin@ratings.com / Admin@123');
    console.log('   Store Owner 1: owner1@store.com / Owner@123');
    console.log('   Store Owner 2: owner2@store.com / Owner@456');
    console.log('   User 1: user1@example.com / User@123');
    console.log('   User 2: user2@example.com / User@456');
    console.log('   User 3: user3@example.com / User@789');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run seed
seedDatabase()
  .then(() => {
    console.log('Seed script finished');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seed error:', error);
    process.exit(1);
  });
