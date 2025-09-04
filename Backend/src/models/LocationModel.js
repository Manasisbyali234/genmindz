import mongoose from "mongoose";

const locationSchema = mongoose.Schema(
  {
    name: { type: String },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Location = mongoose.model("Location", locationSchema);
export default Location;
