import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// All admin routes require authentication and SYSTEM_ADMIN role
router.use(authenticate);
router.use(authorize('SYSTEM_ADMIN'));

// Create users and stores
router.post('/users', adminController.createUser);
router.post('/stores', adminController.createStore);

// List users and stores (with filters, sorting, pagination)
router.get('/users', adminController.listUsers);
router.get('/stores', adminController.listStores);

// Dashboard statistics
router.get('/dashboard', adminController.getDashboard);

// Get user details
router.get('/users/:id', adminController.getUserDetails);

export default router;
