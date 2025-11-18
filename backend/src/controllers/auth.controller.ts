import { Response } from 'express';
import { AuthRequest } from '../types';
import { authService } from '../services/auth.service';
import { sendSuccess, sendError } from '../utils/response';
import {
  validateName,
  validateEmail,
  validatePassword,
  validateAddress,
} from '../utils/validation';

export const authController = {
  // POST /api/auth/register - Register new normal user
  async register(req: AuthRequest, res: Response) {
    try {
      const { name, email, password, address } = req.body;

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

      // Register user
      const result = await authService.register({ name, email, password, address });

      return sendSuccess(
        res,
        result,
        'User registered successfully. Please login with your credentials.',
        201
      );
    } catch (error: any) {
      return sendError(res, error.message || 'Registration failed', null, 400);
    }
  },

  // POST /api/auth/login - Login user (all roles)
  async login(req: AuthRequest, res: Response) {
    try {
      const { email, password } = req.body;

      // Basic validation
      if (!email || !password) {
        return sendError(res, 'Email and password are required');
      }

      // Login user
      const result = await authService.login({ email, password });

      return sendSuccess(res, result, 'Login successful');
    } catch (error: any) {
      return sendError(res, error.message || 'Login failed', null, 401);
    }
  },

  // POST /api/auth/change-password - Change password (authenticated)
  async changePassword(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', null, 401);
      }

      const { oldPassword, newPassword } = req.body;

      // Validation
      if (!oldPassword || !newPassword) {
        return sendError(res, 'Old password and new password are required');
      }

      const passwordError = validatePassword(newPassword);
      if (passwordError) {
        return sendError(res, passwordError);
      }

      // Change password
      const result = await authService.changePassword(req.user.id, {
        oldPassword,
        newPassword,
      });

      return sendSuccess(res, result, 'Password changed successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to change password', null, 400);
    }
  },

  // GET /api/auth/me - Get current user info (authenticated)
  async getCurrentUser(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', null, 401);
      }

      const user = await authService.getUserById(req.user.id);

      if (!user) {
        return sendError(res, 'User not found', null, 404);
      }

      return sendSuccess(res, { user }, 'User details retrieved successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to get user info', null, 400);
    }
  },
};
