import api, { buildQueryString } from './api';
import { Store, ApiResponse, PaginatedResponse } from '../types';

export const storeService = {
  // List stores with search and pagination
  listStores: async (params: {
    page?: number;
    limit?: number;
    search?: string;
  } = {}): Promise<PaginatedResponse<Store>> => {
    // Convert search to name for backend compatibility
    const backendParams: any = {
      page: params.page,
      limit: params.limit,
    };
    if (params.search) {
      backendParams.name = params.search;
    }
    const queryString = buildQueryString(backendParams);
    const response = await api.get<ApiResponse<PaginatedResponse<Store>>>(
      `/stores${queryString ? `?${queryString}` : ''}`
    );
    return response.data.data!;
  },

  // Get store details
  getStoreDetails: async (storeId: number): Promise<Store> => {
    const response = await api.get<ApiResponse<{ store: Store }>>(`/stores/${storeId}`);
    return response.data.data!.store;
  },
};
