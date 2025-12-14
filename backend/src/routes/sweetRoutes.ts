import { Router } from 'express';
import { SweetController } from '../controllers/sweetController';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Public endpoints (authenticated users)
router.get('/', SweetController.getAll);
router.get('/search', SweetController.search);
router.post('/:id/purchase', SweetController.purchase);

// Admin-only endpoints
router.post('/', requireAdmin, SweetController.create);
router.put('/:id', requireAdmin, SweetController.update);
router.delete('/:id', requireAdmin, SweetController.delete);
router.post('/:id/restock', requireAdmin, SweetController.restock);

export default router;
