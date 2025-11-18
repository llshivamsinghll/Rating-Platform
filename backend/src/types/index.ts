import { Request } from 'express';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

export interface ErrorResponse {
  error: string;
  details?: any;
}

export interface SuccessResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
}
