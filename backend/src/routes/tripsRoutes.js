import { Router } from "express";
import * as controller from "../controllers/tripsController.js";
import { authenticate, requirePermission } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get("/", authenticate, requirePermission("TRIP_READ"), asyncHandler(controller.listTrips));
router.get("/stats", authenticate, requirePermission("TRIP_READ"), asyncHandler(controller.getStats));
router.get("/:id", authenticate, requirePermission("TRIP_READ"), asyncHandler(controller.getTripById));
router.post("/", authenticate, requirePermission("TRIP_CREATE"), asyncHandler(controller.createTrip));
router.put("/:id", authenticate, requirePermission("TRIP_UPDATE"), asyncHandler(controller.updateTrip));
router.delete("/:id", authenticate, requirePermission("TRIP_DELETE"), asyncHandler(controller.deleteTrip));

export default router;
