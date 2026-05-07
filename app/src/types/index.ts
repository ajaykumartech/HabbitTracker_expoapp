export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Task {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  dueDate?: string;
  isCompleted: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Habit {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  frequency: 'daily';
  completedDates: string[];
  currentStreak: number;
  longestStreak: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  token: string;
  user: User;
}

export type SyncActionType =
  | 'CREATE_TASK'
  | 'UPDATE_TASK'
  | 'DELETE_TASK'
  | 'CREATE_HABIT'
  | 'UPDATE_HABIT'
  | 'DELETE_HABIT'
  | 'COMPLETE_HABIT';

export interface SyncAction {
  id: string;
  type: SyncActionType;
  payload: Record<string, unknown>;
  timestamp: number;
}

export interface SyncResult {
  id: string;
  success: boolean;
  error?: string;
  data?: unknown;
}

export interface ApiError {
  message: string;
  errors?: { msg: string; param: string }[];
}

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  VerifyEmail: { email: string };
  Main: undefined;
};

export type MainTabParamList = {
  Tasks: undefined;
  Habits: undefined;
  Profile: undefined;
};
