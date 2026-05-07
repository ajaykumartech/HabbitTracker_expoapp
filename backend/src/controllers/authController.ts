import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User } from '../models/User';
import { sendVerificationEmail } from '../config/email';

function signToken(userId: string): string {
  return jwt.sign({ userId }, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export async function signup(req: Request, res: Response): Promise<void> {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(409).json({ message: 'Email already registered' });
    return;
  }

  const verificationToken = crypto.randomBytes(32).toString('hex');
  const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const user = await User.create({
    name,
    email,
    password,
    verificationToken,
    verificationTokenExpiry,
  });

  try {
    await sendVerificationEmail(email, name, verificationToken);
  } catch (err) {
    console.error('Failed to send verification email:', err);
  }

  res.status(201).json({
    message: 'Account created. Please check your email to verify your account.',
    userId: user._id,
  });
}

export async function verifyEmail(req: Request, res: Response): Promise<void> {
  const { token } = req.query;

  if (!token || typeof token !== 'string') {
    res.status(400).json({ message: 'Invalid verification token' });
    return;
  }

  const user = await User.findOne({
    verificationToken: token,
    verificationTokenExpiry: { $gt: new Date() },
  });

  if (!user) {
    res.status(400).json({ message: 'Token is invalid or has expired' });
    return;
  }

  user.isVerified = true;
  user.verificationToken = null;
  user.verificationTokenExpiry = null;
  await user.save();

  const authToken = signToken(user._id.toString());
  res.json({ message: 'Email verified successfully', token: authToken });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    res.status(401).json({ message: 'Invalid email or password' });
    return;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    res.status(401).json({ message: 'Invalid email or password' });
    return;
  }

  if (!user.isVerified) {
    res.status(403).json({ message: 'Please verify your email before logging in' });
    return;
  }

  const token = signToken(user._id.toString());
  res.json({
    token,
    user: { id: user._id, name: user.name, email: user.email },
  });
}

export async function resendVerification(req: Request, res: Response): Promise<void> {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  if (user.isVerified) {
    res.status(400).json({ message: 'Email is already verified' });
    return;
  }

  const verificationToken = crypto.randomBytes(32).toString('hex');
  user.verificationToken = verificationToken;
  user.verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  await sendVerificationEmail(email, user.name, verificationToken);
  res.json({ message: 'Verification email resent' });
}

export async function getMe(req: Request & { userId?: string }, res: Response): Promise<void> {
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  res.json({ id: user._id, name: user.name, email: user.email });
}
