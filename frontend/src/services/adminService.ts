import api, { buildQueryString } from './api';
import { User, Store, ApiResponse, PaginatedResponse, DashboardStats, ListQueryParams } from '../types';

export const adminService = {
  // Create user
  createUser: async (name: string, email: string, password: string, role: string): Promise<User> => {
    const response = await api.post<ApiResponse<{ user: User }>>('/admin/users', {
      name,
      email,
      password,
      role,
    });
    return response.data.data!.user;
  },

  // Create store
  createStore: async (name: string, address: string, ownerEmail: string): Promise<Store> => {
    const response = await api.post<ApiResponse<{ store: Store }>>('/admin/stores', {
      name,
      address,
      ownerEmail,
    });
    return response.data.data!.store;
  },

  // List users with pagination and filters
  listUsers: async (params: ListQueryParams = {}): Promise<PaginatedResponse<User>> => {
    const queryString = buildQueryString(params);
    const response = await api.get<ApiResponse<PaginatedResponse<User>>>(
      `/admin/users${queryString ? `?${queryString}` : ''}`
    );
    return response.data.data!;
  },

  // List stores with pagination and filters
  listStores: async (params: ListQueryParams = {}): Promise<PaginatedResponse<Store>> => {
    const queryString = buildQueryString(params);
    const response = await api.get<ApiResponse<PaginatedResponse<Store>>>(
      `/admin/stores${queryString ? `?${queryString}` : ''}`
    );
    return response.data.data!;
  },

  // Get dashboard stats
  getDashboard: async (): Promise<DashboardStats> => {
    const response = await api.get<ApiResponse<{ stats: DashboardStats }>>('/admin/dashboard');
    return response.data.data!.stats;
  },

  // Get user details
  getUserDetails: async (userId: number): Promise<User> => {
    const response = await api.get<ApiResponse<{ user: User }>>(`/admin/users/${userId}`);
    return response.data.data!.user;
  },
};
