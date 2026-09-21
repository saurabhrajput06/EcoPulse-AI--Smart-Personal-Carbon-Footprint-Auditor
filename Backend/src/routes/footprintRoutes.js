import express from 'express';
import { calculateFootprint } from '../controllers/footprintController.js';

const router = express.Router();

// POST /api/calculate
router.post('/calculate', calculateFootprint);

export default router;
