import express from 'express';
import {
  calculateAudit,
  getAuditHistory,
  clearAuditHistory,
  deleteAuditById
} from '../controllers/auditController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/calculate', protect, calculateAudit);
router.get('/history', protect, getAuditHistory);
router.delete('/history', protect, clearAuditHistory);
router.delete('/:id', protect, deleteAuditById);

export default router;
