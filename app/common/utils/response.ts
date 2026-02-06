import { Response } from "express";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export const sendResponse = <T>(
  res: Response,
  statusCode: number,
  payload: ApiResponse<T>,
): void => {
  res.status(statusCode).json(payload);
};
