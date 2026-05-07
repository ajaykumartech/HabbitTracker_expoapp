import { Response } from 'express';
import { body } from 'express-validator';
import { Habit, computeStreaks } from '../models/Habit';
import { AuthRequest } from '../types';

export const habitValidators = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').optional().trim(),
];

export async function getHabits(req: AuthRequest, res: Response): Promise<void> {
  const habits = await Habit.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(habits);
}

export async function getHabit(req: AuthRequest, res: Response): Promise<void> {
  const habit = await Habit.findOne({ _id: req.params.id, userId: req.userId });
  if (!habit) {
    res.status(404).json({ message: 'Habit not found' });
    return;
  }
  res.json(habit);
}

export async function createHabit(req: AuthRequest, res: Response): Promise<void> {
  const { title, description } = req.body;
  const habit = await Habit.create({ userId: req.userId, title, description });
  res.status(201).json(habit);
}

export async function updateHabit(req: AuthRequest, res: Response): Promise<void> {
  const { title, description } = req.body;
  const habit = await Habit.findOne({ _id: req.params.id, userId: req.userId });
  if (!habit) {
    res.status(404).json({ message: 'Habit not found' });
    return;
  }

  if (title !== undefined) habit.title = title;
  if (description !== undefined) habit.description = description;
  await habit.save();
  res.json(habit);
}

export async function deleteHabit(req: AuthRequest, res: Response): Promise<void> {
  const habit = await Habit.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!habit) {
    res.status(404).json({ message: 'Habit not found' });
    return;
  }
  res.json({ message: 'Habit deleted' });
}

export async function completeHabit(req: AuthRequest, res: Response): Promise<void> {
  const habit = await Habit.findOne({ _id: req.params.id, userId: req.userId });
  if (!habit) {
    res.status(404).json({ message: 'Habit not found' });
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const alreadyDone = habit.completedDates.includes(today);

  if (alreadyDone) {
    habit.completedDates = habit.completedDates.filter((d) => d !== today);
  } else {
    habit.completedDates.push(today);
  }

  const { currentStreak, longestStreak } = computeStreaks(habit.completedDates);
  habit.currentStreak = currentStreak;
  habit.longestStreak = longestStreak;

  await habit.save();
  res.json(habit);
}
