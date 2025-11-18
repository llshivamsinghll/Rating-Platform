import { Response } from 'express';
import { AuthRequest } from '../types';
import { storeService } from '../services/store.service';
import { sendSuccess, sendError } from '../utils/response';
import { validateName, validateEmail, validateAddress } from '../utils/validation';

export const storeController = {
  // GET /api/stores - List stores (for normal users)
  async listStores(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.id; // Optional - if user is logged in, show their ratings too

      const query = {
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        sortBy: req.query.sortBy as string,
        sortOrder: req.query.sortOrder as 'asc' | 'desc',
        name: req.query.name as string,
        address: req.query.address as string,
        userId,
      };

      const result = await storeService.listStores(query);

      return sendSuccess(res, result, 'Stores retrieved successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to list stores', null, 400);
    }
  },

  // GET /api/stores/:id - Get store details
  async getStoreDetails(req: AuthRequest, res: Response) {
    try {
      const storeId = parseInt(req.params.id);
      const userId = req.user?.id;

      if (isNaN(storeId)) {
        return sendError(res, 'Invalid store ID');
      }

      const store = await storeService.getStoreDetails(storeId, userId);

      return sendSuccess(res, { store }, 'Store details retrieved successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to get store details', null, 404);
    }
  },

  // POST /api/stores/my-store - Create store for authenticated store owner
  async createMyStore(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', null, 401);

      const { name, email, address } = req.body;

      const nameError = validateName(name);
      if (nameError) return sendError(res, nameError);

      const emailError = validateEmail(email);
      if (emailError) return sendError(res, emailError);

      const addressError = validateAddress(address);
      if (addressError) return sendError(res, addressError);

      const store = await storeService.createMyStore(req.user.id, { name, email, address });

      return sendSuccess(res, { store }, 'Store created successfully', 201);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to create store', null, 400);
    }
  },

  // PUT /api/stores/my-store - Update authenticated store owner's store
  async updateMyStore(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', null, 401);

      const { name, email, address } = req.body;

      if (name) {
        const nameError = validateName(name);
        if (nameError) return sendError(res, nameError);
      }

      if (email) {
        const emailError = validateEmail(email);
        if (emailError) return sendError(res, emailError);
      }

      if (address !== undefined) {
        const addressError = validateAddress(address);
        if (addressError) return sendError(res, addressError);
      }

      const store = await storeService.updateMyStore(req.user.id, { name, email, address });

      return sendSuccess(res, { store }, 'Store updated successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to update store', null, 400);
    }
  },

  // GET /api/stores/my-store - Get authenticated store owner's store
  async getMyStore(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', null, 401);

      const store = await storeService.getMyStore(req.user.id);

      return sendSuccess(res, { store }, 'Store details retrieved successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to get store', null, 404);
    }
  },

  // DELETE /api/stores/my-store - Delete authenticated store owner's store
  async deleteMyStore(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', null, 401);

      await storeService.deleteMyStore(req.user.id);

      return sendSuccess(res, {}, 'Store deleted successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to delete store', null, 400);
    }
  },
};
