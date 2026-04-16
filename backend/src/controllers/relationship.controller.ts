import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app-error";
import { relationshipService } from "../services/relationship.service";

export const relationshipController = {
  async follow(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.authUser) {
        throw new AppError("Unauthorized", 401);
      }
      const targetUserId = String(req.params.userId ?? "");
      const data = await relationshipService.followUser(req.authUser.userId, targetUserId);
      return res.status(200).json(data);
    } catch (error) {
      return next(error);
    }
  },

  async unfollow(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.authUser) {
        throw new AppError("Unauthorized", 401);
      }
      const targetUserId = String(req.params.userId ?? "");
      const data = await relationshipService.unfollowUser(req.authUser.userId, targetUserId);
      return res.status(200).json(data);
    } catch (error) {
      return next(error);
    }
  },

  async followers(req: Request, res: Response, next: NextFunction) {
    try {
      const targetUserId = String(req.params.userId ?? "");
      const data = await relationshipService.getFollowers(targetUserId);
      return res.status(200).json(data);
    } catch (error) {
      return next(error);
    }
  },

  async following(req: Request, res: Response, next: NextFunction) {
    try {
      const targetUserId = String(req.params.userId ?? "");
      const data = await relationshipService.getFollowing(targetUserId);
      return res.status(200).json(data);
    } catch (error) {
      return next(error);
    }
  },

  async stats(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.authUser) {
        throw new AppError("Unauthorized", 401);
      }
      const data = await relationshipService.getMyRelationshipStats(req.authUser.userId);
      return res.status(200).json(data);
    } catch (error) {
      return next(error);
    }
  }
};
