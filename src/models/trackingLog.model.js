import mongoose from "mongoose";

const trackingLogSchema = new mongoose.Schema(
  {
    shipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shipment",
      required: true
    },
    status: {
      type: String,
      enum: [
        "CREATED",
        "IN_TRANSIT",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED"
      ],
      required: true
    },
    location: {
      type: String
    },
    note: {
      type: String
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  { timestamps: true }
);

const TrackingLog = mongoose.model("TrackingLog", trackingLogSchema);

export default TrackingLog;