import pool from '../db';

export interface ListStoresQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  name?: string;
  address?: string;
  userId?: number; // To check user's ratings
}

export const storeService = {
  // List stores for normal users (with search and their ratings)
  async listStores(query: ListStoresQuery) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'name',
      sortOrder = 'asc',
      name,
      address,
      userId,
    } = query;

    const offset = (page - 1) * limit;
    const allowedSortFields = ['id', 'name', 'created_at', 'average_rating'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder === 'asc' ? 'ASC' : 'DESC';

    // Build WHERE clause
    const conditions: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (name) {
      conditions.push(`s.name ILIKE $${paramCount++}`);
      values.push(`%${name}%`);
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

    // Build query for stores with average rating and user's rating
    let selectFields = `
      s.id, 
      s.name, 
      s.email, 
      s.address,
      COALESCE(AVG(r.rating), 0) as average_rating,
      COUNT(DISTINCT r.id) as total_ratings`;
    
    if (userId) {
      selectFields += `, MAX(CASE WHEN r.user_id = $${paramCount} THEN r.rating ELSE NULL END) as user_rating`;
      selectFields += `, MAX(CASE WHEN r.user_id = $${paramCount} THEN r.id ELSE NULL END) as user_rating_id`;
      values.push(userId);
      paramCount++;
    }

    let storesQuery = `
      SELECT ${selectFields}
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      ${whereClause}
      GROUP BY s.id
    `;

    // Handle sorting by average_rating
    if (sortField === 'average_rating') {
      storesQuery += ` ORDER BY average_rating ${order}`;
    } else {
      storesQuery += ` ORDER BY s.${sortField} ${order}`;
    }

    storesQuery += ` LIMIT $${paramCount++} OFFSET $${paramCount}`;

    const storesResult = await pool.query(storesQuery, [...values, limit, offset]);

    // Format ratings
    const stores = storesResult.rows.map((store) => ({
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(2),
      user_rating: store.user_rating || null,
      user_rating_id: store.user_rating_id || null,
    }));

    return {
      data: stores,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  // Create a store for the authenticated store owner
  async createMyStore(userId: number, data: { name: string; email: string; address?: string }) {
    const { name, email, address } = data;

    // Check if user exists and is STORE_OWNER
    const ownerRes = await pool.query('SELECT id, role FROM users WHERE id = $1', [userId]);
    if (ownerRes.rows.length === 0) throw new Error('Owner user not found');
    if (ownerRes.rows[0].role !== 'STORE_OWNER') throw new Error('User is not a store owner');

    // Ensure owner doesn't already have a store
    const existingOwnerStore = await pool.query('SELECT id FROM stores WHERE owner_id = $1', [userId]);
    if (existingOwnerStore.rows.length > 0) throw new Error('This owner already has a store');

    // Ensure email is unique
    const existingStore = await pool.query('SELECT id FROM stores WHERE email = $1', [email]);
    if (existingStore.rows.length > 0) throw new Error('Store with this email already exists');

    const result = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address, owner_id, created_at, updated_at`,
      [name, email, address || null, userId]
    );

    return result.rows[0];
  },

  // Update the authenticated store owner's store
  async updateMyStore(userId: number, data: { name?: string; email?: string; address?: string }) {
    const { name, email, address } = data;

    const storeRes = await pool.query('SELECT id, email FROM stores WHERE owner_id = $1', [userId]);
    if (storeRes.rows.length === 0) throw new Error('Store not found for this owner');

    const storeId = storeRes.rows[0].id;

    // If email changed, ensure uniqueness
    if (email && email !== storeRes.rows[0].email) {
      const existing = await pool.query('SELECT id FROM stores WHERE email = $1 AND id != $2', [email, storeId]);
      if (existing.rows.length > 0) throw new Error('Another store with this email already exists');
    }

    const updates: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (name) {
      updates.push(`name = $${idx++}`);
      values.push(name);
    }

    if (email) {
      updates.push(`email = $${idx++}`);
      values.push(email);
    }

    if (address !== undefined) {
      updates.push(`address = $${idx++}`);
      values.push(address);
    }

    if (updates.length === 0) return storeRes.rows[0];

    const updateQuery = `UPDATE stores SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${idx} RETURNING id, name, email, address, owner_id, created_at, updated_at`;
    values.push(storeId);

    const result = await pool.query(updateQuery, values);

    return result.rows[0];
  },

  // Get authenticated store owner's store
  async getMyStore(userId: number) {
    const storeQuery = `
      SELECT 
        s.id, 
        s.name, 
        s.email, 
        s.address,
        s.owner_id,
        s.created_at,
        s.updated_at,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(DISTINCT r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.owner_id = $1
      GROUP BY s.id
    `;

    const result = await pool.query(storeQuery, [userId]);

    if (result.rows.length === 0) {
      throw new Error('You do not have a store yet');
    }

    const store = result.rows[0];

    return {
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(2),
    };
  },

  // Delete authenticated store owner's store
  async deleteMyStore(userId: number) {
    const storeRes = await pool.query('SELECT id FROM stores WHERE owner_id = $1', [userId]);
    if (storeRes.rows.length === 0) throw new Error('Store not found for this owner');

    const storeId = storeRes.rows[0].id;

    await pool.query('DELETE FROM stores WHERE id = $1', [storeId]);

    return;
  },

  // Get store details
  async getStoreDetails(storeId: number, userId?: number) {
    let selectFields = `
        s.id, 
        s.name, 
        s.email, 
        s.address,
        s.owner_id,
        s.created_at,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(DISTINCT r.id) as total_ratings`;
    
    const values: any[] = [storeId];
    
    if (userId) {
      selectFields += `, MAX(CASE WHEN r.user_id = $2 THEN r.rating ELSE NULL END) as user_rating`;
      selectFields += `, MAX(CASE WHEN r.user_id = $2 THEN r.id ELSE NULL END) as user_rating_id`;
      values.push(userId);
    }

    const storeQuery = `
      SELECT ${selectFields}
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.id = $1
      GROUP BY s.id
    `;

    const result = await pool.query(storeQuery, values);

    if (result.rows.length === 0) {
      throw new Error('Store not found');
    }

    const store = result.rows[0];

    return {
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(2),
      user_rating: store.user_rating || null,
      user_rating_id: store.user_rating_id || null,
    };
  },
};
