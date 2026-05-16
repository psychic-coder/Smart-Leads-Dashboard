import bcrypt from 'bcryptjs';
import { User, IUserDocument } from '../models/User';
import { generateToken } from '../utils/generateToken';
import { ApiError } from '../utils/ApiError';
import { AuthResponse, IUser, UserRole } from '../types/shared';

const SALT_ROUNDS = 12;

function toIUser(doc: IUserDocument): IUser {
  return {
    _id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
  requestedRole: UserRole | undefined,
  requestingUserRole: UserRole | undefined
): Promise<AuthResponse> {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with that email already exists');
  }

  // Only admins can create admin accounts
  let role: UserRole = 'sales';
  if (requestedRole === 'admin') {
    if (requestingUserRole !== 'admin') {
      throw new ApiError(403, 'Only admins can create admin accounts');
    }
    role = 'admin';
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({ name, email, password: hashedPassword, role });

  const payload = {
    _id: user._id.toString(),
    email: user.email,
    role: user.role,
    name: user.name,
  };

  const token = generateToken(payload);

  return { token, user: toIUser(user) };
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const payload = {
    _id: user._id.toString(),
    email: user.email,
    role: user.role,
    name: user.name,
  };

  const token = generateToken(payload);

  return { token, user: toIUser(user) };
}

export async function getMe(userId: string): Promise<IUser> {
  const user = await User.findById(userId).select('-password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return toIUser(user);
}
