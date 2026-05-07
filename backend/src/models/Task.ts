import mongoose, { Schema } from 'mongoose';
import { ITask } from '../types';

const taskSchema = new Schema<ITask>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    dueDate: { type: Date },
    isCompleted: { type: Boolean, default: false },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

taskSchema.pre('save', function (next) {
  if (this.isModified('isCompleted')) {
    this.completedAt = this.isCompleted ? new Date() : undefined;
  }
  next();
});

export const Task = mongoose.model<ITask>('Task', taskSchema);
