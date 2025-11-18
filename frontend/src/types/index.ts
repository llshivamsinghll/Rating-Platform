// User roles enum matching backend
export enum UserRole {
  SYSTEM_ADMIN = 'SYSTEM_ADMIN',
  NORMAL_USER = 'NORMAL_USER',
  STORE_OWNER = 'STORE_OWNER',
}

// User interface
export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
  store_id?: number;
}

// Store interface
export interface Store {
  id: number;
  name: string;
  address: string;
  owner_id: number;
  owner_name?: string;
  owner_email?: string;
  created_at: string;
  average_rating?: number | string; // Can be string from backend (already formatted)
  user_rating?: number;
  user_rating_id?: number; // ID of the user's rating for this store
}

// Rating interface
export interface Rating {
  id: number;
  user_id: number;
  store_id: number;
  rating: number;
  created_at: string;
  user_name?: string;
  user_email?: string;
  store_name?: string;
}

// Auth context interface
export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

// API response interface
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// Pagination interface
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Dashboard stats
export interface DashboardStats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
  systemAdmins: number;
  normalUsers: number;
  storeOwners: number;
}

// Query params for listing
export interface ListQueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  role?: UserRole;
}
