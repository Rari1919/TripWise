import { Router } from "express";
import * as controller from "../controllers/tripsController.js";
import { authenticate, requirePermission } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", authenticate, requirePermission("TRIP_READ"), controller.listTrips);
router.get("/stats", authenticate, requirePermission("TRIP_READ"), controller.getStats);
router.get("/:id", authenticate, requirePermission("TRIP_READ"), controller.getTripById);
router.post("/", authenticate, requirePermission("TRIP_CREATE"), controller.createTrip);
router.put("/:id", authenticate, requirePermission("TRIP_UPDATE"), controller.updateTrip);
router.delete("/:id", authenticate, requirePermission("TRIP_DELETE"), controller.deleteTrip);

export default router;
