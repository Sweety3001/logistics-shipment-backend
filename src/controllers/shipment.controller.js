import Shipment from "../models/shipment.model.js";
import TrackingLog from "../models/trackingLog.model.js";
import { redisClient } from "../config/redis.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
// CREATE shipment
export const createShipment = async (req, res) => {
  try {
    const { origin, destination } = req.body;

    const shipment = await Shipment.create({
      origin,
      destination,
      user: req.user._id
    });

    await TrackingLog.create({
  shipment: shipment._id,
  status: "CREATED",
  location: origin,
  note: "Shipment created",
  updatedBy: req.user._id
});
    res.status(201).json({
      message: "Shipment created successfully",
      shipment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET all shipments (only for logged-in user)
export const getMyShipments = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
const limit = parseInt(req.query.limit) || 5;
const skip = (page - 1) * limit;

const total = await Shipment.countDocuments({ user: req.user._id });

const shipments = await Shipment.find({ user: req.user._id })
  .skip(skip)
  .limit(limit)
  .sort({ createdAt: -1 });

res.status(200).json({
  total,
  page,
  pages: Math.ceil(total / limit),
  shipments
});

    res.status(200).json({
      count: shipments.length,
      shipments
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET single shipment by tracking ID


export const getShipmentByTrackingId = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findOne({
    trackingId: req.params.trackingId
  });

  if (!shipment) {
    throw new ApiError(404, "Shipment not found");
  }

  if (
    shipment.user.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    throw new ApiError(403, "Access denied");
  }

  res.status(200).json({
    success: true,
    data: shipment
  });
});

// DELETE shipment (admin only)
export const deleteShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findById(req.params.id);

    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    await shipment.deleteOne();

    res.status(200).json({ message: "Shipment deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const updateShipmentStatus = async (req, res) => {
  try {
    const { status, location, note } = req.body;

    const shipment = await Shipment.findById(req.params.id);

    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    shipment.status = status;
    await shipment.save();

    await TrackingLog.create({
      shipment: shipment._id,
      status,
      location,
      note,
      updatedBy: req.user._id
    });
    const cacheKey = `tracking:${shipment.trackingId}`;
    await redisClient.del(cacheKey);
    res.status(200).json({
      message: "Shipment status updated",
      shipment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const getShipmentTimeline = async (req, res) => {
  try {
    const shipment = await Shipment.findOne({
      trackingId: req.params.trackingId
    });

    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    const logs = await TrackingLog.find({
      shipment: shipment._id
    }).sort({ createdAt: 1 });

    res.status(200).json({
      trackingId: shipment.trackingId,
      currentStatus: shipment.status,
      timeline: logs
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const publicTrackShipment = asyncHandler(async (req, res) => {
  const trackingId = req.params.trackingId;
  const cacheKey = `tracking:${trackingId}`;

  // 1️⃣ Check cache first
  const cachedData = await redisClient.get(cacheKey);

  if (cachedData) {
    return res.status(200).json({
      success: true,
      source: "cache",
      data: JSON.parse(cachedData)
    });
  }

  // 2️⃣ If not cached → fetch from DB
  const shipment = await Shipment.findOne({ trackingId });

  if (!shipment) {
    throw new ApiError(404, "Shipment not found");
  }

  const logs = await TrackingLog.find({
    shipment: shipment._id
  }).sort({ createdAt: 1 });

  const responseData = {
    trackingId: shipment.trackingId,
    currentStatus: shipment.status,
    timeline: logs.map(log => ({
      status: log.status,
      location: log.location,
      note: log.note,
      createdAt: log.createdAt
    }))
  };

  // 3️⃣ Store in Redis (TTL = 300 seconds = 5 min)
  await redisClient.setEx(
    cacheKey,
    300,
    JSON.stringify(responseData)
  );

  res.status(200).json({
    success: true,
    source: "database",
    data: responseData
  });
});