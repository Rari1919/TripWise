import { Router } from "express";
import * as controller from "../controllers/authController.js";
import { authenticate, requirePermission } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", controller.register);
router.post("/login", controller.login);
router.post("/password-recovery/request", controller.requestPasswordRecovery);
router.post("/password-recovery/reset", controller.resetPassword);
router.get("/me", authenticate, controller.me);
router.post("/activity", authenticate, controller.refreshActivity);
router.post("/logout", authenticate, controller.logout);
router.get("/users", authenticate, requirePermission("USER_MANAGE"), controller.listUsers);

export default router;
