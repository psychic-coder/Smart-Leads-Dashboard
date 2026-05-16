import { Router } from 'express';
import * as leadsController from '../controllers/leadsController';
import { authMiddleware } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/roleMiddleware';

const router = Router();

// All leads routes require authentication
router.use(authMiddleware);

router.get('/export', requireRole('admin'), leadsController.exportLeads);
router.get('/', leadsController.getLeads);
router.post('/', leadsController.createLead);
router.get('/:id', leadsController.getLeadById);
router.put('/:id', leadsController.updateLead);
router.delete('/:id', requireRole('admin'), leadsController.deleteLead);

export default router;
