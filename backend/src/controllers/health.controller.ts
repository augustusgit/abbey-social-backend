import { Request, Response, NextFunction } from "express";
import { healthService } from "../services/health.service";

export const healthController = {
  async check(_req: Request, res: Response, next: NextFunction) {
    try {
      const data = await healthService.getHealth();
      return res.status(200).json(data);
    } catch (error) {
      return next(error);
    }
  }
};
