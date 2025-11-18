import api from './api';
import { Rating, ApiResponse } from '../types';

export const ratingService = {
  // Submit rating
  submitRating: async (storeId: number, rating: number): Promise<Rating> => {
    const response = await api.post<ApiResponse<{ rating: Rating }>>('/ratings', {
      storeId,
      rating,
    });
    return response.data.data!.rating;
  },

  // Update rating
  updateRating: async (ratingId: number, rating: number): Promise<Rating> => {
    const response = await api.put<ApiResponse<{ rating: Rating }>>(`/ratings/${ratingId}`, {
      rating,
    });
    return response.data.data!.rating;
  },

  // Get my store ratings (for store owner)
  getMyStoreRatings: async (): Promise<{ store: any; ratings: Rating[] }> => {
    const response = await api.get<ApiResponse<{ store: any; ratings: Rating[] }>>(
      '/ratings/my-store'
    );
    return response.data.data!;
  },
};
