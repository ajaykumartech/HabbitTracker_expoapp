import mongoose, { Schema } from 'mongoose';
import { IHabit } from '../types';

const habitSchema = new Schema<IHabit>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    frequency: { type: String, enum: ['daily'], default: 'daily' },
    completedDates: { type: [String], default: [] },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export function computeStreaks(completedDates: string[]): {
  currentStreak: number;
  longestStreak: number;
} {
  if (completedDates.length === 0) return { currentStreak: 0, longestStreak: 0 };

  const sorted = [...new Set(completedDates)].sort();
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);

  let currentStreak = 0;
  let longestStreak = 0;
  let streak = 1;

  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    const diff = (curr.getTime() - prev.getTime()) / 86_400_000;
    if (diff === 1) {
      streak++;
    } else {
      longestStreak = Math.max(longestStreak, streak);
      streak = 1;
    }
  }
  longestStreak = Math.max(longestStreak, streak);

  const lastDate = sorted[sorted.length - 1];
  if (lastDate === today || lastDate === yesterday) {
    currentStreak = streak;
  }

  return { currentStreak, longestStreak };
}

export const Habit = mongoose.model<IHabit>('Habit', habitSchema);
