import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { loginSchema, registerSchema } from "../validators/auth.validator";

const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), (req, res, next) =>
  authController.register(req, res, next)
);
authRouter.post("/login", validateBody(loginSchema), (req, res, next) =>
  authController.login(req, res, next)
);
authRouter.post("/refresh", (req, res, next) => authController.refresh(req, res, next));
authRouter.post("/logout", (req, res, next) => authController.logout(req, res, next));
authRouter.post("/logout-all", requireAuth, (req, res, next) =>
  authController.logoutAll(req, res, next)
);
authRouter.get("/me", requireAuth, (req, res, next) => authController.me(req, res, next));

export { authRouter };
