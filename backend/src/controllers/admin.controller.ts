import { Response } from 'express';
import { AuthRequest } from '../types';
import { adminService } from '../services/admin.service';
import { sendSuccess, sendError } from '../utils/response';
import {
  validateName,
  validateEmail,
  validatePassword,
  validateAddress,
} from '../utils/validation';

export const adminController = {
  // POST /api/admin/users - Create new user
  async createUser(req: AuthRequest, res: Response) {
    try {
      const { name, email, password, address, role } = req.body;

      // Validation
      const nameError = validateName(name);
      if (nameError) {
        return sendError(res, nameError);
      }

      const emailError = validateEmail(email);
      if (emailError) {
        return sendError(res, emailError);
      }

      const passwordError = validatePassword(password);
      if (passwordError) {
        return sendError(res, passwordError);
      }

      const addressError = validateAddress(address);
      if (addressError) {
        return sendError(res, addressError);
      }

      // Validate role
      const validRoles = ['SYSTEM_ADMIN', 'NORMAL_USER', 'STORE_OWNER'];
      if (!role || !validRoles.includes(role)) {
        return sendError(res, 'Role must be one of: SYSTEM_ADMIN, NORMAL_USER, STORE_OWNER');
      }

      // Create user
      const user = await adminService.createUser({ name, email, password, address, role });

      return sendSuccess(res, { user }, 'User created successfully', 201);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to create user', null, 400);
    }
  },

  // POST /api/admin/stores - Create new store
  async createStore(req: AuthRequest, res: Response) {
    try {
      const { name, address, ownerEmail } = req.body;

      // Validation
      const nameError = validateName(name);
      if (nameError) {
        return sendError(res, nameError);
      }

      const addressError = validateAddress(address);
      if (addressError) {
        return sendError(res, addressError);
      }

      const emailError = validateEmail(ownerEmail);
      if (emailError) {
        return sendError(res, 'Owner email: ' + emailError);
      }

      // Create store
      const store = await adminService.createStore({ name, address, ownerEmail });

      return sendSuccess(res, { store }, 'Store created successfully', 201);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to create store', null, 400);
    }
  },

  // GET /api/admin/users - List all users with filters
  async listUsers(req: AuthRequest, res: Response) {
    try {
      const query = {
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        sortBy: req.query.sortBy as string,
        sortOrder: req.query.sortOrder as 'asc' | 'desc',
        search: req.query.search as string,
        name: req.query.name as string,
        email: req.query.email as string,
        address: req.query.address as string,
        role: req.query.role as string,
      };

      const result = await adminService.listUsers(query);

      return sendSuccess(res, result, 'Users retrieved successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to list users', null, 400);
    }
  },

  // GET /api/admin/stores - List all stores with filters
  async listStores(req: AuthRequest, res: Response) {
    try {
      const query = {
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        sortBy: req.query.sortBy as string,
        sortOrder: req.query.sortOrder as 'asc' | 'desc',
        search: req.query.search as string,
        name: req.query.name as string,
        email: req.query.email as string,
        address: req.query.address as string,
      };

      const result = await adminService.listStores(query);

      return sendSuccess(res, result, 'Stores retrieved successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to list stores', null, 400);
    }
  },

  // GET /api/admin/dashboard - Get dashboard statistics
  async getDashboard(req: AuthRequest, res: Response) {
    try {
      const stats = await adminService.getDashboardStats();

      return sendSuccess(res, { stats }, 'Dashboard statistics retrieved successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to get dashboard stats', null, 400);
    }
  },

  // GET /api/admin/users/:id - Get user details
  async getUserDetails(req: AuthRequest, res: Response) {
    try {
      const userId = parseInt(req.params.id);

      if (isNaN(userId)) {
        return sendError(res, 'Invalid user ID');
      }

      const user = await adminService.getUserDetails(userId);

      return sendSuccess(res, { user }, 'User details retrieved successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to get user details', null, 404);
    }
  },
};
