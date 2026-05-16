import { Request, Response } from 'express';
import { z } from 'zod';
import { catchAsync } from '../utils/catchAsync';
import { sendSuccess } from '../utils/ApiResponse';
import * as authService from '../services/authService';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email format'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  role: z.enum(['admin', 'sales']).optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export const register = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: 'Validation failed', details: parsed.error.issues });
    return;
  }

  const { name, email, password, role } = parsed.data;
  const requestingRole = req.user?.role;

  const result = await authService.registerUser(name, email, password, role, requestingRole);
  sendSuccess(res, result, 'Registration successful', 201);
});

export const login = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: 'Validation failed', details: parsed.error.issues });
    return;
  }

  const { email, password } = parsed.data;
  const result = await authService.loginUser(email, password);
  sendSuccess(res, result, 'Login successful');
});

export const getMe = catchAsync(async (req: Request, res: Response) => {
  sendSuccess(res, req.user, 'User profile fetched successfully');
});
