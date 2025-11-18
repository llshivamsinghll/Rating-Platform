import { Router } from 'express';
import { storeController } from '../controllers/store.controller';
import { authenticate, authorize, optionalAuthenticate } from '../middleware/auth';

const router = Router();

// Public routes (can be accessed without auth, but will show user ratings if authenticated)
router.get('/', optionalAuthenticate, storeController.listStores);

// Owner-specific routes (STORE_OWNER) - placed before '/:id' to avoid route conflicts
router.get('/my-store', authenticate, authorize('STORE_OWNER'), storeController.getMyStore);
router.post('/my-store', authenticate, authorize('STORE_OWNER'), storeController.createMyStore);
router.put('/my-store', authenticate, authorize('STORE_OWNER'), storeController.updateMyStore);
router.delete('/my-store', authenticate, authorize('STORE_OWNER'), storeController.deleteMyStore);

router.get('/:id', optionalAuthenticate, storeController.getStoreDetails);

export default router;
