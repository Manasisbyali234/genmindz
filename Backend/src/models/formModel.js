import mongoose from "mongoose";

const formSchema = mongoose.Schema(
  {
    profilePhoto: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    reason: { type: String, required: true },
    file: { type: String, required: true },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },
    personToMeet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeptUser",
      required: true,
    },
    date: { type: String },
    timeFrom: { type: String },
    timeTo: { type: String },
    gate: { type: String },
    qrCode: { type: String },
    barcodeId: { type: String },
    qrCodeDate: { type: String },
    qrCodeTimeFrom: { type: String },
    qrCodeTimeTo: { type: String },
    cid: { type: String },
    scanStatus: {
      type: String,
      enum: ["onTime", "preEntry", "postEntry"],
      default: undefined,
    },
    remark: { type: String },
    documentType: { type: String },
    // documentNumber: { type: String },
    organizerName: { type: String },
    scannedBy: { type: String, enum: ["admin", "security"] },
    scannerName: {
      type: String,
      default: null,
    },
    location: { type: String },
    carryingBelongings: { type: String, enum: ["yes", "no"], default: "no" },
    belongings: { type: String },
  },
  {
    timestamps: true,
  }
);

const Form = mongoose.model("Form", formSchema);
export default Form;
