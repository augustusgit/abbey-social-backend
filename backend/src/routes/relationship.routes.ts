import { Router } from "express";
import { relationshipController } from "../controllers/relationship.controller";
import { requireAuth } from "../middlewares/auth.middleware";

const relationshipRouter = Router();

relationshipRouter.post("/follow/:userId", requireAuth, (req, res, next) =>
  relationshipController.follow(req, res, next)
);
relationshipRouter.delete("/follow/:userId", requireAuth, (req, res, next) =>
  relationshipController.unfollow(req, res, next)
);
relationshipRouter.get("/followers/:userId", (req, res, next) =>
  relationshipController.followers(req, res, next)
);
relationshipRouter.get("/following/:userId", (req, res, next) =>
  relationshipController.following(req, res, next)
);
relationshipRouter.get("/me/stats", requireAuth, (req, res, next) =>
  relationshipController.stats(req, res, next)
);

export { relationshipRouter };
