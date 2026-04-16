import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app-error";
import { accountService } from "../services/account.service";
import { UpdateAccountBody } from "../validators/account.validator";

export const accountController = {
  async getMine(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.authUser) {
        throw new AppError("Unauthorized", 401);
      }
      const data = await accountService.getMyAccount(req.authUser.userId);
      return res.status(200).json(data);
    } catch (error) {
      return next(error);
    }
  },

  async updateMine(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.authUser) {
        throw new AppError("Unauthorized", 401);
      }
      const data = await accountService.updateMyAccount(
        req.authUser.userId,
        req.body as UpdateAccountBody
      );
      return res.status(200).json(data);
    } catch (error) {
      return next(error);
    }
  },

  async getPublicByUserId(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = String(req.params.userId ?? "");
      const data = await accountService.getPublicAccountByUserId(userId);
      return res.status(200).json(data);
    } catch (error) {
      return next(error);
    }
  }
};
