import mongoose from "mongoose";

const licenseSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true }, // License Key
  validityDays: { type: Number, required: true }, // License Duration
  planCategory: { type: String },
  monthlyScanLimit: {
    type: Number,
    default: null, // Default for basic plan
  }, //  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  usedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" }, // ✅ NEW
  isUsed: { type: Boolean, default: false }, // Prevent reuse
  createdAt: { type: Date, default: Date.now }, // When the license was generated
  activationDate: { type: Date },
});

const License = mongoose.model("License", licenseSchema);
export default License;
