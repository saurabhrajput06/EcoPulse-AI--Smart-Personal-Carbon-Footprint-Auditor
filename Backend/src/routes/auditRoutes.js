import express from 'express';
import { calculateAudit, getAuditHistory } from '../controllers/auditController.js';
import { optionalAuth, protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/calculate', optionalAuth, calculateAudit);
router.get('/history', protect, getAuditHistory);

export default router;
