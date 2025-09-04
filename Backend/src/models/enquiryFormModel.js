import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String },
    email: { type: String },
    phone: { type: String },
    companyName: { type: String },
    remark: { type: String },
    status: { type: String },
  },
  {
    timestamps: true,
  }
);

const Enquiry = mongoose.model("Enquiry", enquirySchema);
export default Enquiry;
