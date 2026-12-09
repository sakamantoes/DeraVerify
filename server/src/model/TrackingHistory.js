import mongoose from "mongoose";

const trackingHistorySchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    currency: {
      type: String,
      enum: ["USDT", "NGN"],
      default: "NGN",
    },
    trackingId: {
      type: String,
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: [
        "PENDING",
        "CONFIRMED",
        "PACKING",
        "READY_FOR_DISPATCH",
        "IN_TRANSIT",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED",
      ],
      required: true,
      index: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

trackingHistorySchema.index({ order: 1, createdAt: 1 });

export default mongoose.model(
    "TrackingHistory",
    trackingHistorySchema
);