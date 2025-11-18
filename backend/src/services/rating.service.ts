import pool from '../db';

export interface SubmitRatingData {
  storeId: number;
  rating: number;
}

export interface UpdateRatingData {
  rating: number;
}

export const ratingService = {
  // Submit a new rating (or update if already exists)
  async submitRating(userId: number, data: SubmitRatingData) {
    const { storeId, rating } = data;

    // Check if store exists
    const storeResult = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);

    if (storeResult.rows.length === 0) {
      throw new Error('Store not found');
    }

    // Check if user already rated this store
    const existingRating = await pool.query(
      'SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    if (existingRating.rows.length > 0) {
      // Update existing rating instead of throwing error
      const result = await pool.query(
        `UPDATE ratings 
         SET rating = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING id, user_id, store_id, rating, created_at, updated_at`,
        [rating, existingRating.rows[0].id]
      );
      return result.rows[0];
    }

    // Insert new rating
    const result = await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating)
       VALUES ($1, $2, $3)
       RETURNING id, user_id, store_id, rating, created_at, updated_at`,
      [userId, storeId, rating]
    );

    return result.rows[0];
  },

  // Update existing rating
  async updateRating(userId: number, ratingId: number, data: UpdateRatingData) {
    const { rating } = data;

    // Check if rating exists and belongs to user
    const existingRating = await pool.query(
      'SELECT id, user_id FROM ratings WHERE id = $1',
      [ratingId]
    );

    if (existingRating.rows.length === 0) {
      throw new Error('Rating not found');
    }

    if (existingRating.rows[0].user_id !== userId) {
      throw new Error('You can only update your own ratings');
    }

    // Update rating
    const result = await pool.query(
      `UPDATE ratings 
       SET rating = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, user_id, store_id, rating, created_at, updated_at`,
      [rating, ratingId]
    );

    return result.rows[0];
  },

  // Get ratings for a store (for store owner)
  async getStoreRatings(storeId: number, ownerId: number) {
    // Verify the store belongs to the owner
    const storeResult = await pool.query(
      'SELECT id, owner_id FROM stores WHERE id = $1',
      [storeId]
    );

    if (storeResult.rows.length === 0) {
      throw new Error('Store not found');
    }

    if (storeResult.rows[0].owner_id !== ownerId) {
      throw new Error('You can only view ratings for your own store');
    }

    // Get ratings with user details
    const ratingsResult = await pool.query(
      `SELECT 
        r.id,
        r.rating,
        r.created_at,
        r.updated_at,
        u.id as user_id,
        u.name as user_name,
        u.email as user_email
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = $1
       ORDER BY r.created_at DESC`,
      [storeId]
    );

    // Get average rating
    const avgResult = await pool.query(
      'SELECT AVG(rating) as average_rating, COUNT(*) as total_ratings FROM ratings WHERE store_id = $1',
      [storeId]
    );

    return {
      ratings: ratingsResult.rows,
      average_rating: parseFloat(avgResult.rows[0].average_rating || 0).toFixed(2),
      total_ratings: parseInt(avgResult.rows[0].total_ratings),
    };
  },

  // Get store owner's store
  async getOwnerStore(ownerId: number) {
    const result = await pool.query(
      `SELECT 
        s.id, 
        s.name, 
        s.email, 
        s.address,
        s.created_at,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(r.id) as total_ratings
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.owner_id = $1
       GROUP BY s.id`,
      [ownerId]
    );

    if (result.rows.length === 0) {
      throw new Error('You do not have a store yet');
    }

    const store = result.rows[0];

    return {
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(2),
    };
  },
};
