import { Router } from "express";
import * as controller from "../controllers/chatController.js";
import { authenticate, requirePermission } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/messages", authenticate, requirePermission("CHAT_USE"), controller.listMessages);

export default router;
