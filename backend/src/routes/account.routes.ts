import { Router } from "express";
import { accountController } from "../controllers/account.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { updateAccountSchema } from "../validators/account.validator";

const accountRouter = Router();

accountRouter.get("/me", requireAuth, (req, res, next) => accountController.getMine(req, res, next));
accountRouter.put("/me", requireAuth, validateBody(updateAccountSchema), (req, res, next) =>
  accountController.updateMine(req, res, next)
);
accountRouter.get("/:userId", (req, res, next) => accountController.getPublicByUserId(req, res, next));

export { accountRouter };
