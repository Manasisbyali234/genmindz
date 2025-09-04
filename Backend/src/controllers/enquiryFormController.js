import Enquiry from "../models/enquiryFormModel.js";
import nodemailer from "nodemailer";

// Create Enquiry Register Form
export const submitEnquiryForm = async (req, res) => {
  const { name, email, phone, companyName } = req.body;

  try {
    // Save to MongoDB
    const enquiry = new Enquiry({ name, email, phone, companyName });
    await enquiry.save();

    // Send response quickly
    res.status(200).json({ message: "Enquiry saved successfully!" });

    // Send email in background (non-blocking)
    const transporter = nodemailer.createTransport({
      host: "smtp.hostinger.com",
      port: 465,
      secure: true,
      auth: {
        user: "info@genmindz.in",
        pass: "Me@k5gfHUbxl", // Replace with env var in production
      },
    });

    transporter
      .sendMail({
        from: `"Genmindz Enquiry" <info@genmindz.in>`,
        to: "info@genmindz.in",
        subject: "New Enquiry Received",
        html: `
        <h3>New Enquiry Details</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Company:</strong> ${companyName}</p>
      `,
      })
      .catch((err) => {
        console.error("Email send failed:", err.message);
      });
  } catch (error) {
    console.error("Enquiry form error:", error.message);
    res.status(500).json({ message: "Failed to submit enquiry." });
  }
};

//Get all enquiry Form
export const getAllEnquiryForm = async (req, res) => {
  try {
    const Forms = await Enquiry.find();
    if (!Forms) {
      return res.status(400).json({ message: "No Enquiry form found" });
    }
    res.status(200).json(Forms);
  } catch (error) {
    console.error("Error fetching enquiry forms", error.message);
    res.status(500).json({ message: "Internal Server error" });
  }
};

// Update remark for a specific enquiry
export const updateEnquiryRemark = async (req, res) => {
  const { id } = req.params;
  const { remark, status } = req.body;

  try {
    const enquiry = await Enquiry.findById(id);

    if (!enquiry) {
      return res.status(404).json({ message: "Enquiry not found" });
    }

    if (status !== undefined) enquiry.status = status;
    if (remark !== undefined) enquiry.remark = remark;
    await enquiry.save();

    res.status(200).json({ message: "Remark updated successfully", enquiry });
  } catch (error) {
    console.error("Error updating remark:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const delEnquiry = async (req, res) => {
  try {
    const { enqId } = req.params;
    const enquiry = await Enquiry.findByIdAndDelete(enqId);
    if (!enquiry) {
      return res.status(404).json({
        message: "Enquiry not found",
      });
    }
    res.status(200).json({
      message: "Enquiry deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
    });
  }
};
