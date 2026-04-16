import { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { REFRESH_TOKEN_COOKIE } from "../config/constants";
import { AppError } from "../utils/app-error";
import { authService } from "../services/auth.service";
import { LoginBody, RegisterBody } from "../validators/auth.validator";

const buildRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: "lax" as const,
  maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000
});

const getSessionContext = (req: Request) => ({
  ipAddress: req.ip,
  userAgent: req.headers["user-agent"]
});

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await authService.register(req.body as RegisterBody, getSessionContext(req));
      res.cookie(REFRESH_TOKEN_COOKIE, data.refreshToken, buildRefreshCookieOptions());
      return res.status(201).json({
        accessToken: data.accessToken,
        user: data.user
      });
    } catch (error) {
      return next(error);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await authService.login(req.body as LoginBody, getSessionContext(req));
      res.cookie(REFRESH_TOKEN_COOKIE, data.refreshToken, buildRefreshCookieOptions());
      return res.status(200).json({
        accessToken: data.accessToken,
        user: data.user
      });
    } catch (error) {
      return next(error);
    }
  },

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE] as string | undefined;
      if (!refreshToken) {
        throw new AppError("Refresh token is required", 401);
      }

      const data = await authService.refresh(refreshToken, getSessionContext(req));
      res.cookie(REFRESH_TOKEN_COOKIE, data.refreshToken, buildRefreshCookieOptions());

      return res.status(200).json({
        accessToken: data.accessToken,
        user: data.user
      });
    } catch (error) {
      return next(error);
    }
  },

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE] as string | undefined;
      if (refreshToken) {
        await authService.logout(refreshToken);
      }

      res.clearCookie(REFRESH_TOKEN_COOKIE, buildRefreshCookieOptions());
      return res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
      return next(error);
    }
  },

  async logoutAll(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.authUser) {
        throw new AppError("Unauthorized", 401);
      }
      await authService.logoutAll(req.authUser.userId);
      res.clearCookie(REFRESH_TOKEN_COOKIE, buildRefreshCookieOptions());
      return res.status(200).json({ message: "All sessions logged out" });
    } catch (error) {
      return next(error);
    }
  },

  async me(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.authUser) {
        throw new AppError("Unauthorized", 401);
      }
      const data = await authService.getCurrentUser(req.authUser.userId);
      return res.status(200).json(data);
    } catch (error) {
      return next(error);
    }
  }
};
