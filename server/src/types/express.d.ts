import { Request } from 'express';
import { UserRole } from './shared';

declare global {
  namespace Express {
    interface Request {
      user?: {
        _id: string;
        email: string;
        role: UserRole;
        name: string;
      };
    }
  }
}
