import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    clogo: {
      type: String,
      // required: function () {
      //   return this.isNew;
      // },
    },
    cfavIcon: {
      type: String,
      // required: function () {
      //   return this.isNew;
      // },
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, unique: true },
    cid: {
      type: String,
      required: function () {
        return this.isNew;
      },
    },
    password: { type: String, required: true },
    cmobile: {
      type: String,
      required: function () {
        return this.isNew;
      },
    },
    role: { type: String, enum: ["admin", "superadmin"], default: "admin" },
    plan: { type: String, enum: ["trial", "paid"], default: null },
    planCategory: {
      type: String,
      enum: ["basic", "pro", "enterprise"],
      required: function () {
        return this.plan === "paid";
      },
    },
    monthlyScanLimit: {
      type: Number,
      default: null, // Default for basic plan
    },
    validityDays: { type: Number },
    failedAttempts: { type: Number, default: 0 },
    lockoutUntil: { type: Date, default: null },
    trialStartDate: Date,
    trialEndDate: Date,
    licenseStartDate: Date,
    licenseExpiryDate: Date,
    isActive: { type: Boolean, default: true },
    visitorRegisterURL: { type: String },
    resetToken: { type: String },
    resetTokenExpires: { type: Date },
    gstn: { type: String },
    address: { type: String },
    locations: {
      type: [String],
      default: [],
    },
    locationEnabled: {
      type: Boolean,
      default: null,
    },
  },
  { timestamps: true }
);

const Admin = mongoose.model("Admin", adminSchema);
export default Admin;
