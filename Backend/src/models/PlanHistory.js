// models/PlanHistory.js
import mongoose from "mongoose";

const planHistorySchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    planType: {
      type: String,
      enum: ["trial", "paid"],
      required: true,
    },
    planCategory: { type: String },
    validityDays: {
      type: Number,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    licenseKey: {
      type: String,
      required: false,
    },
    reason: {
      type: String,
      enum: ["initial", "renewal", "upgraded"],
      default: "initial",
    },
  },
  {
    timestamps: true,
  }
);

const planHistory = mongoose.model("planHistory", planHistorySchema);
export default planHistory;
