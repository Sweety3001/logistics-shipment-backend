import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const shipmentSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      unique: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    origin: {
      type: String,
      required: true
    },
    destination: {
      type: String,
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
      default: "CREATED"
    }
  },
  { timestamps: true }
);

// Auto-generate tracking ID
shipmentSchema.pre("save", function () {
  if (!this.trackingId) {
    this.trackingId = uuidv4();
  }
});

const Shipment = mongoose.model("Shipment", shipmentSchema);

export default Shipment;