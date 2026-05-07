import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  toggleTask,
  taskValidators,
} from '../controllers/taskController';

const router = Router();
router.use(authenticate);

router.get('/', getTasks);
router.get('/:id', getTask);
router.post('/', taskValidators, validate, createTask);
router.put('/:id', taskValidators, validate, updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/toggle', toggleTask);

export default router;
