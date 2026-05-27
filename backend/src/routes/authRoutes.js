import { Router } from "express";
import * as controller from "../controllers/authController.js";
import { authenticate, requirePermission } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.post("/register", asyncHandler(controller.register));
router.post("/login", asyncHandler(controller.login));
router.post("/password-recovery/request", asyncHandler(controller.requestPasswordRecovery));
router.post("/password-recovery/reset", asyncHandler(controller.resetPassword));
router.get("/me", authenticate, controller.me);
router.post("/activity", authenticate, asyncHandler(controller.refreshActivity));
router.post("/logout", authenticate, asyncHandler(controller.logout));
router.get("/users", authenticate, requirePermission("USER_MANAGE"), asyncHandler(controller.listUsers));

export default router;
