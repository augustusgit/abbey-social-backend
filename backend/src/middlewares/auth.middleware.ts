import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app-error";
import { getBearerToken, verifyAccessToken } from "../utils/token";

export const requireAuth = (req: Request, _res: Response, next: NextFunction): void => {
  const token = getBearerToken(req.headers.authorization);
  if (!token) {
    next(new AppError("Authorization token is required", 401));
    return;
  }

  try {
    const decoded = verifyAccessToken(token);
    if (!decoded.sub || !decoded.email) {
      next(new AppError("Invalid authorization token", 401));
      return;
    }

    req.authUser = {
      userId: decoded.sub,
      email: decoded.email
    };
    next();
  } catch {
    next(new AppError("Invalid or expired authorization token", 401));
  }
};
