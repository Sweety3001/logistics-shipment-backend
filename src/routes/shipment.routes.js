import express from "express";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createShipmentSchema,
  updateStatusSchema
} from "../validations/shipment.validation.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";
import {
  createShipment,
  getMyShipments,
  getShipmentByTrackingId,
  deleteShipment,
  updateShipmentStatus,
  publicTrackShipment,
  getShipmentTimeline
} from "../controllers/shipment.controller.js";
const router = express.Router();

router.post(
  "/",
  protect,
  validate(createShipmentSchema),
  createShipment
);

router.get("/my", protect, getMyShipments);

router.get("/:trackingId", protect, getShipmentByTrackingId);
router.get("/track/:trackingId", publicTrackShipment);
router.delete("/:id", protect, authorize("admin"), deleteShipment);

router.put(
  "/:id/status",
  protect,
  authorize("admin"),
  validate(updateStatusSchema),
  updateShipmentStatus
);

router.get(
  "/:trackingId/timeline",
  protect,
  getShipmentTimeline
);
export default router;