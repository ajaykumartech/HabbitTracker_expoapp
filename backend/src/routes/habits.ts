import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  getHabits,
  getHabit,
  createHabit,
  updateHabit,
  deleteHabit,
  completeHabit,
  habitValidators,
} from '../controllers/habitController';

const router = Router();
router.use(authenticate);

router.get('/', getHabits);
router.get('/:id', getHabit);
router.post('/', habitValidators, validate, createHabit);
router.put('/:id', habitValidators, validate, updateHabit);
router.delete('/:id', deleteHabit);
router.patch('/:id/complete', completeHabit);

export default router;
