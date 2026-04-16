import { Router } from "express";
import { accountRouter } from "./account.routes";
import { authRouter } from "./auth.routes";
import { healthRouter } from "./health.routes";
import { relationshipRouter } from "./relationship.routes";

const router = Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);
router.use("/accounts", accountRouter);
router.use("/relationships", relationshipRouter);

export { router };
