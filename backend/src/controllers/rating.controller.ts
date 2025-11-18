import { Response } from 'express';
import { AuthRequest } from '../types';
import { ratingService } from '../services/rating.service';
import { sendSuccess, sendError } from '../utils/response';
import { validateRating } from '../utils/validation';

export const ratingController = {
  // POST /api/ratings - Submit a new rating
  async submitRating(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', null, 401);
      }

      const { storeId, rating } = req.body;

      // Validation
      if (!storeId || typeof storeId !== 'number') {
        return sendError(res, 'Valid storeId is required');
      }

      const ratingError = validateRating(rating);
      if (ratingError) {
        return sendError(res, ratingError);
      }

      // Submit rating
      const result = await ratingService.submitRating(req.user.id, { storeId, rating });

      return sendSuccess(res, { rating: result }, 'Rating submitted successfully', 201);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to submit rating', null, 400);
    }
  },

  // PUT /api/ratings/:id - Update existing rating
  async updateRating(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', null, 401);
      }

      const ratingId = parseInt(req.params.id);
      const { rating } = req.body;

      if (isNaN(ratingId)) {
        return sendError(res, 'Invalid rating ID');
      }

      const ratingError = validateRating(rating);
      if (ratingError) {
        return sendError(res, ratingError);
      }

      // Update rating
      const result = await ratingService.updateRating(req.user.id, ratingId, { rating });

      return sendSuccess(res, { rating: result }, 'Rating updated successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to update rating', null, 400);
    }
  },

  // GET /api/ratings/my-store - Get ratings for store owner's store
  async getMyStoreRatings(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', null, 401);
      }

      // Get store owner's store first
      const store = await ratingService.getOwnerStore(req.user.id);

      // Get ratings for that store
      const ratings = await ratingService.getStoreRatings(store.id, req.user.id);

      return sendSuccess(
        res,
        { store, ...ratings },
        'Store ratings retrieved successfully'
      );
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to get store ratings', null, 400);
    }
  },
};
