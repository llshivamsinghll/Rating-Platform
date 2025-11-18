import { Response } from 'express';
import { SuccessResponse, ErrorResponse } from '../types';

export const sendSuccess = <T>(res: Response, data: T, message?: string, statusCode = 200) => {
  const response: SuccessResponse<T> = {
    success: true,
    data,
    message,
  };
  return res.status(statusCode).json(response);
};

export const sendError = (res: Response, error: string, details?: any, statusCode = 400) => {
  const response: ErrorResponse = {
    error,
    details,
  };
  return res.status(statusCode).json(response);
};
