import { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";
import { logger } from "../utils/logger";

export const errorMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  void _next;
  const message = err instanceof Error ? err.message : "Internal server error";
  const statusCode = err instanceof AppError ? err.statusCode : 500;

  if (statusCode >= 500) {
    logger.error(err);
  }

  return res.status(statusCode).json({
    message,
    ...(env.NODE_ENV !== "production" && {
      stack: err instanceof Error ? err.stack : undefined
    })
  });
};
