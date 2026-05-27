import { Router } from "express";
import * as controller from "../controllers/chatController.js";
import { authenticate, requirePermission } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get(
  "/messages",
  authenticate,
  requirePermission("CHAT_USE"),
  asyncHandler(controller.listMessages)
);

export default router;
