import { Response } from 'express';
import { Task } from '../models/Task';
import { Habit, computeStreaks } from '../models/Habit';
import { AuthRequest, SyncAction, SyncResult } from '../types';

type ActionHandler = (
  userId: string,
  payload: Record<string, unknown>
) => Promise<unknown>;

const handlers: Record<string, ActionHandler> = {
  async CREATE_TASK(userId, payload) {
    return Task.create({
      userId,
      title: payload.title,
      description: payload.description,
      dueDate: payload.dueDate ? new Date(payload.dueDate as string) : undefined,
    });
  },

  async UPDATE_TASK(userId, payload) {
    const task = await Task.findOne({ _id: payload.id, userId });
    if (!task) throw new Error('Task not found');
    if (payload.title !== undefined) task.title = payload.title as string;
    if (payload.description !== undefined) task.description = payload.description as string;
    if (payload.dueDate !== undefined) task.dueDate = new Date(payload.dueDate as string);
    if (payload.isCompleted !== undefined) task.isCompleted = payload.isCompleted as boolean;
    return task.save();
  },

  async DELETE_TASK(userId, payload) {
    await Task.findOneAndDelete({ _id: payload.id, userId });
    return { deleted: true };
  },

  async CREATE_HABIT(userId, payload) {
    return Habit.create({ userId, title: payload.title, description: payload.description });
  },

  async UPDATE_HABIT(userId, payload) {
    const habit = await Habit.findOne({ _id: payload.id, userId });
    if (!habit) throw new Error('Habit not found');
    if (payload.title !== undefined) habit.title = payload.title as string;
    if (payload.description !== undefined) habit.description = payload.description as string;
    return habit.save();
  },

  async DELETE_HABIT(userId, payload) {
    await Habit.findOneAndDelete({ _id: payload.id, userId });
    return { deleted: true };
  },

  async COMPLETE_HABIT(userId, payload) {
    const habit = await Habit.findOne({ _id: payload.id, userId });
    if (!habit) throw new Error('Habit not found');

    const date = (payload.date as string) || new Date().toISOString().slice(0, 10);
    const alreadyDone = habit.completedDates.includes(date);

    if (alreadyDone) {
      habit.completedDates = habit.completedDates.filter((d) => d !== date);
    } else {
      habit.completedDates.push(date);
    }

    const { currentStreak, longestStreak } = computeStreaks(habit.completedDates);
    habit.currentStreak = currentStreak;
    habit.longestStreak = longestStreak;
    return habit.save();
  },
};

export async function processSync(req: AuthRequest, res: Response): Promise<void> {
  const actions: SyncAction[] = req.body.actions;

  if (!Array.isArray(actions) || actions.length === 0) {
    res.status(400).json({ message: 'actions array is required' });
    return;
  }

  const sorted = [...actions].sort((a, b) => a.timestamp - b.timestamp);
  const results: SyncResult[] = [];

  for (const action of sorted) {
    const handler = handlers[action.type];
    if (!handler) {
      results.push({ id: action.id, success: false, error: `Unknown action: ${action.type}` });
      continue;
    }

    try {
      const data = await handler(req.userId!, action.payload);
      results.push({ id: action.id, success: true, data });
    } catch (err) {
      results.push({
        id: action.id,
        success: false,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  }

  res.json({ results });
}
