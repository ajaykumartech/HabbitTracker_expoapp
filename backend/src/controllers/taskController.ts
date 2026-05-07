import { Response } from 'express';
import { body, param } from 'express-validator';
import { Task } from '../models/Task';
import { AuthRequest } from '../types';

export const taskValidators = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').optional().trim(),
  body('dueDate').optional().isISO8601().withMessage('Invalid date format'),
];

export async function getTasks(req: AuthRequest, res: Response): Promise<void> {
  const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(tasks);
}

export async function getTask(req: AuthRequest, res: Response): Promise<void> {
  const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json(task);
}

export async function createTask(req: AuthRequest, res: Response): Promise<void> {
  const { title, description, dueDate } = req.body;
  const task = await Task.create({
    userId: req.userId,
    title,
    description,
    dueDate: dueDate ? new Date(dueDate) : undefined,
  });
  res.status(201).json(task);
}

export async function updateTask(req: AuthRequest, res: Response): Promise<void> {
  const { title, description, dueDate, isCompleted } = req.body;

  const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (dueDate !== undefined) task.dueDate = new Date(dueDate);
  if (isCompleted !== undefined) task.isCompleted = isCompleted;

  await task.save();
  res.json(task);
}

export async function deleteTask(req: AuthRequest, res: Response): Promise<void> {
  const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json({ message: 'Task deleted' });
}

export async function toggleTask(req: AuthRequest, res: Response): Promise<void> {
  const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  task.isCompleted = !task.isCompleted;
  await task.save();
  res.json(task);
}
