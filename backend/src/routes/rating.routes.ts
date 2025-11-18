import { Router } from 'express';
import { ratingController } from '../controllers/rating.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// All rating routes require authentication
router.use(authenticate);

// Normal users can submit and update ratings
router.post('/', authorize('NORMAL_USER'), ratingController.submitRating);
router.put('/:id', authorize('NORMAL_USER'), ratingController.updateRating);

// Store owners can view ratings for their store
router.get('/my-store', authorize('STORE_OWNER'), ratingController.getMyStoreRatings);

export default router;
