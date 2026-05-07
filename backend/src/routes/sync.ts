import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { processSync } from '../controllers/syncController';

const router = Router();
router.use(authenticate);
router.post('/', processSync);

export default router;
