import pool from '../db';
import bcrypt from 'bcrypt';

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  address: string;
  role: 'SYSTEM_ADMIN' | 'NORMAL_USER' | 'STORE_OWNER';
}

export interface CreateStoreData {
  name: string;
  address: string;
  ownerEmail: string;
}

export interface ListUsersQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  name?: string;
  email?: string;
  address?: string;
  role?: string;
}

export interface ListStoresQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  name?: string;
  email?: string;
  address?: string;
}

export const adminService = {
  // Create new user (admin/store owner/normal user)
  async createUser(data: CreateUserData) {
    const { name, email, password, address, role } = data;

    // Check if user already exists
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);

    if (existingUser.rows.length > 0) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const result = await pool.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role, created_at, updated_at`,
      [name, email, hashedPassword, address, role]
    );

    const user = result.rows[0];

    // If user is a STORE_OWNER, automatically create a store for them
    if (role === 'STORE_OWNER') {
      const storeName = `${name}'s Store`;
      const storeEmail = email;
      const storeAddress = address || '';

      await pool.query(
        `INSERT INTO stores (name, email, address, owner_id)
         VALUES ($1, $2, $3, $4)`,
        [storeName, storeEmail, storeAddress, user.id]
      );
    }

    return user;
  },

  // Create new store
  async createStore(data: CreateStoreData) {
    const { name, address, ownerEmail } = data;

    // Find owner by email
    const owner = await pool.query('SELECT id, role FROM users WHERE email = $1', [ownerEmail]);

    if (owner.rows.length === 0) {
      throw new Error('Owner user not found with this email');
    }

    if (owner.rows[0].role !== 'STORE_OWNER') {
      throw new Error('User must have STORE_OWNER role');
    }

    const ownerId = owner.rows[0].id;

    // Check if owner already has a store
    const existingOwnerStore = await pool.query('SELECT id FROM stores WHERE owner_id = $1', [
      ownerId,
    ]);

    if (existingOwnerStore.rows.length > 0) {
      throw new Error('This owner already has a store. Each store owner can only have one store.');
    }

    // Use owner's email as store email
    const storeEmail = ownerEmail;

    // Insert store
    const result = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address, owner_id, created_at, updated_at`,
      [name, storeEmail, address, ownerId]
    );

    return result.rows[0];
  },

  // List all users with filters, sorting, and pagination
  async listUsers(query: ListUsersQuery) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      sortOrder = 'desc',
      search,
      name,
      email,
      address,
      role,
    } = query;

    const offset = (page - 1) * limit;
    const allowedSortFields = ['id', 'name', 'email', 'role', 'created_at', 'updated_at'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder === 'asc' ? 'ASC' : 'DESC';

    // Build WHERE clause
    const conditions: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    // Handle search parameter (searches in name and email)
    if (search) {
      conditions.push(`(name ILIKE $${paramCount} OR email ILIKE $${paramCount})`);
      values.push(`%${search}%`);
      paramCount++;
    }

    if (name) {
      conditions.push(`name ILIKE $${paramCount++}`);
      values.push(`%${name}%`);
    }

    if (email) {
      conditions.push(`email ILIKE $${paramCount++}`);
      values.push(`%${email}%`);
    }

    if (address) {
      conditions.push(`address ILIKE $${paramCount++}`);
      values.push(`%${address}%`);
    }

    if (role) {
      conditions.push(`role = $${paramCount++}`);
      values.push(role);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `SELECT COUNT(*) FROM users ${whereClause}`;
    const countResult = await pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].count);

    // Get users
    const usersQuery = `
      SELECT id, name, email, address, role, created_at, updated_at
      FROM users
      ${whereClause}
      ORDER BY ${sortField} ${order}
      LIMIT $${paramCount++} OFFSET $${paramCount}
    `;

    const usersResult = await pool.query(usersQuery, [...values, limit, offset]);

    return {
      data: usersResult.rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  // List all stores with filters, sorting, and pagination
  async listStores(query: ListStoresQuery) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      sortOrder = 'desc',
      search,
      name,
      email,
      address,
    } = query;

    const offset = (page - 1) * limit;
    const allowedSortFields = ['id', 'name', 'email', 'created_at', 'updated_at', 'average_rating'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder === 'asc' ? 'ASC' : 'DESC';

    // Build WHERE clause
    const conditions: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    // Handle search parameter (searches in name and address)
    if (search) {
      conditions.push(`(s.name ILIKE $${paramCount} OR s.address ILIKE $${paramCount})`);
      values.push(`%${search}%`);
      paramCount++;
    }

    if (name) {
      conditions.push(`s.name ILIKE $${paramCount++}`);
      values.push(`%${name}%`);
    }

    if (email) {
      conditions.push(`s.email ILIKE $${paramCount++}`);
      values.push(`%${email}%`);
    }

    if (address) {
      conditions.push(`s.address ILIKE $${paramCount++}`);
      values.push(`%${address}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `SELECT COUNT(*) FROM stores s ${whereClause}`;
    const countResult = await pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].count);

    // Get stores with average rating
    const orderByClause = sortField === 'average_rating' 
      ? `ORDER BY average_rating ${order}` 
      : `ORDER BY s.${sortField} ${order}`;
    
    const storesQuery = `
      SELECT 
        s.id, 
        s.name, 
        s.email, 
        s.address,
        s.owner_id,
        s.created_at,
        s.updated_at,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      ${whereClause}
      GROUP BY s.id
      ${orderByClause}
      LIMIT $${paramCount++} OFFSET $${paramCount}
    `;

    const storesResult = await pool.query(storesQuery, [...values, limit, offset]);

    // Format average_rating to 2 decimal places
    const stores = storesResult.rows.map((store) => ({
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(2),
    }));

    return {
      data: stores,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  // Get dashboard statistics
  async getDashboardStats() {
    // Total users
    const usersResult = await pool.query('SELECT COUNT(*) FROM users');
    const totalUsers = parseInt(usersResult.rows[0].count);

    // Total stores
    const storesResult = await pool.query('SELECT COUNT(*) FROM stores');
    const totalStores = parseInt(storesResult.rows[0].count);

    // Total ratings
    const ratingsResult = await pool.query('SELECT COUNT(*) FROM ratings');
    const totalRatings = parseInt(ratingsResult.rows[0].count);

    // Users by role
    const roleStatsResult = await pool.query(`
      SELECT role, COUNT(*) as count
      FROM users
      GROUP BY role
    `);

    const usersByRole = roleStatsResult.rows.reduce((acc: any, row) => {
      acc[row.role.toLowerCase()] = parseInt(row.count);
      return acc;
    }, {});

    return {
      totalUsers,
      totalStores,
      totalRatings,
      systemAdmins: usersByRole.system_admin || 0,
      normalUsers: usersByRole.normal_user || 0,
      storeOwners: usersByRole.store_owner || 0,
    };
  },

  // Get user details by ID
  async getUserDetails(userId: number) {
    const userResult = await pool.query(
      `SELECT id, name, email, address, role, created_at, updated_at
       FROM users WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      throw new Error('User not found');
    }

    const user = userResult.rows[0];

    // If user is a store owner, get their store info
    if (user.role === 'STORE_OWNER') {
      const storeResult = await pool.query(
        `SELECT 
          s.id, 
          s.name, 
          s.email, 
          s.address,
          COALESCE(AVG(r.rating), 0) as average_rating,
          COUNT(r.id) as total_ratings
         FROM stores s
         LEFT JOIN ratings r ON s.id = r.store_id
         WHERE s.owner_id = $1
         GROUP BY s.id`,
        [userId]
      );

      if (storeResult.rows.length > 0) {
        return {
          ...user,
          store: {
            ...storeResult.rows[0],
            average_rating: parseFloat(storeResult.rows[0].average_rating).toFixed(2),
          },
        };
      }
    }

    return user;
  },
};
