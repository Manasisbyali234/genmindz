import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Admin from "../models/adminModel.js";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import moment from "moment";
import sendEmail from "../config/emailConfig.js";
import crypto from "crypto";
import PlanHistory from "../models/PlanHistory.js";
import Department from "../models/department.js";
import DeptUser from "../models/deptUserModel.js";
import Security from "../models/userModel.js";
import Form from "../models/formModel.js";
import mongoose from "mongoose";
import License from "../models/licenseModel.js";
import Location from "../models/LocationModel.js";
dotenv.config();

const generateCID = async (name) => {
  const namePart = name.replace(/\s+/g, "").substring(0, 3).toUpperCase();
  let newCid;

  do {
    const randomNumber = Math.floor(100000 + Math.random() * 900000);
    newCid = `${namePart}${randomNumber}`;
  } while (await Admin.exists({ cid: newCid }));

  return newCid;
};

// Admin Signup
const adminSignup = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      cmobile,
      plan,
      validityDays,
      planCategory,
      monthlyScanLimit,
    } = req.body;

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res
        .status(400)
        .json({ error: "Admin already exists with this email." });
    }

    // Generate unique CID dynamically
    const cid = await generateCID(name);

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Define default values for dates
    let trialStartDate = null;
    let trialEndDate = null;
    let licenseStartDate = null;
    let licenseExpiryDate = null;

    // Calculate trial or license validity based on plan
    const startDate = moment().startOf("day").toDate();
    const endDate = moment().add(validityDays, "days").endOf("day").toDate();

    if (plan === "trial") {
      trialStartDate = startDate;
      trialEndDate = endDate;
    } else if (plan === "paid") {
      if (!planCategory) {
        return res
          .status(400)
          .json({ error: "Plan category is required for paid plans." });
      }

      if (!validityDays || validityDays <= 0) {
        return res
          .status(400)
          .json({ error: "Valid validityDays must be provided." });
      }
      licenseStartDate = startDate;
      licenseExpiryDate = endDate;
    }
    // Create new admin
    const newAdmin = new Admin({
      name,
      email,
      password: hashedPassword,
      cmobile,
      cid,
      clogo: null,
      cfavIcon: null,
      role: role || "admin",
      plan,
      planCategory,
      validityDays,
      trialStartDate,
      trialEndDate,
      licenseStartDate,
      licenseExpiryDate,
      isActive: true,
      gstn: "",
      address: "",
      monthlyScanLimit,
    });

    await newAdmin.save();

    // 🔐 Generate a dynamic license key like ABCDE-KLMNO-XYZ12-...
    const generateLicenseKey = (segments = 5, segmentLength = 5) => {
      return Array.from({ length: segments }, () =>
        Math.random().toString(36).substr(2, segmentLength).toUpperCase()
      ).join("-");
    };
    const licenseKey = generateLicenseKey(); // dynamic dummy license key
    const expiryDate = moment().add(validityDays, "days").toDate();

    // ✅ Save initial plan history
    const planHistory = new PlanHistory({
      adminId: newAdmin._id,
      planType: plan,
      planCategory,
      validityDays,
      startDate: plan === "trial" ? trialStartDate : licenseStartDate,
      endDate: plan === "trial" ? trialEndDate : licenseExpiryDate,
      reason: "initial",
      licenseKey, // ← dynamically generated and stored
    });
    await planHistory.save();
    // ✅ Then, generate the visitor registration URL using newAdmin._id
    newAdmin.visitorRegisterURL = `http://localhost:5173/${cid}?&Id=${newAdmin._id}`;

    // ✅ Save the visitorRegisterURL in the database
    await newAdmin.save();

    // Send email with login credentials
    const subject = "Admin Account Created - Login Details";
    const htmlContent = `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 8px; padding: 20px; background-color: #f9f9f9;">
    <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #ddd;">
    </div>

    <div style="padding: 20px;">
      <h2 style="color: #333; text-align: center;">Welcome, ${name}!</h2>
      <p style="color: #555; font-size: 16px;">Your admin account has been successfully created.</p>

      <div style="background-color: #fff; padding: 15px; border-radius: 5px; box-shadow: 0px 2px 5px rgba(0,0,0,0.1);">
        <p style="margin: 8px 0;"><strong>Email:</strong> ${email}</p>
        <p style="margin: 8px 0;"><strong>Password:</strong> ${password}</p>
        <p style="margin: 8px 0; color: #ff4d4d;"><strong>
    ${plan === "trial" ? "Trial period Ends On:" : "License Expires On:"}
  </strong> 
  ${moment(plan === "trial" ? trialEndDate : licenseExpiryDate).format(
    "YYYY-MM-DD"
  )}</p>
       
      </div>

      <p style="color: #555; font-size: 14px; margin-top: 15px;">For security reasons, please change your password after logging in.</p>

      <div style="text-align: center; margin-top: 20px;">
        <a href="https://admin.genmindz/sign-in" 
           style="background-color: #007bff; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; font-size: 16px;">
          Login Now
        </a>
      </div>

      <p style="color: #999; font-size: 12px; text-align: center; margin-top: 20px;">
        If you have any questions, please contact our support team at 
        <a href="mailto:support@genmindz.in" style="color: #007bff;">support@genmindz.in</a>.
      </p>
    </div>

    <div style="text-align: center; padding: 15px; font-size: 12px; color: #777; background-color: #eee; border-top: 1px solid #ddd; margin-top: 20px;">
      &copy; ${new Date().getFullYear()} Genmindz. All rights reserved.
    </div>
  </div>
`;

    await sendEmail(email, subject, htmlContent);

    res.status(201).json({
      message: "Admin created successfully with a trail period!",
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};
//Update admin profile
const updateAdminDetails = async (req, res) => {
  try {
    const adminId = req.params.id;

    const clogo = req.files?.clogo?.[0]?.filename
      ? `http://localhost:5002/uploads/logo/${req.files.clogo[0].filename}`
      : null;

    const cfavIcon = req.files?.cfavIcon?.[0]?.filename
      ? `http://localhost:5002/uploads/favIcon/${req.files.cfavIcon[0].filename}`
      : null;

    const updateData = {
      ...req.body,
    };

    if (clogo) updateData.clogo = clogo;
    if (cfavIcon) updateData.cfavIcon = cfavIcon;

    // ✅ Handle location toggle
    if (req.body.locationEnabled !== undefined) {
      updateData.locationEnabled = req.body.locationEnabled === "true";
    }

    // ✅ Handle locations array
    if (req.body.locations) {
      try {
        updateData.locations = JSON.parse(req.body.locations);
      } catch (err) {
        return res
          .status(400)
          .json({ error: "Invalid locations format. Must be a JSON array." });
      }
    }

    const updatedAdmin = await Admin.findByIdAndUpdate(adminId, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedAdmin) {
      return res.status(404).json({ error: "Admin not found" });
    }

    res.status(200).json({
      message: "Admin details updated successfully",
      admin: updatedAdmin,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Internal server error",
      details: error.message,
    });
  }
};

// Admin Login
const adminLogin = async (req, res) => {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    return res
      .status(400)
      .json({ message: "Email or phone and password required" });
  }

  try {
    // Find admin by email
    const admin = await Admin.findOne({
      $or: [{ email: identifier }, { cmobile: identifier }],
    });
    if (!admin) {
      return res.status(404).json({ error: "Admin not found." });
    }

    // Check if the admin is locked out
    if (admin.lockoutUntil && admin.lockoutUntil > Date.now()) {
      const remainingTime = Math.ceil(
        (admin.lockoutUntil - Date.now()) / (1000 * 60)
      ); // in minutes
      return res.status(403).json({
        error: `Too many failed attempts. Try again in ${remainingTime} minutes.`,
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      admin.failedAttempts += 1;

      // Lock the admin after 3 failed attempts
      if (admin.failedAttempts >= 3) {
        admin.lockoutUntil = Date.now() + 24 * 60 * 60 * 1000; // Lock for 24 hours
      }

      await admin.save();
      return res.status(400).json({ error: "Invalid credentials." });
    }

    // Reset failed attempts on successful login
    admin.failedAttempts = 0;
    admin.lockoutUntil = null;
    await admin.save();

    // Generate JWT Token
    const token = jwt.sign(
      { id: admin._id, name: admin.name, role: admin.role, cid: admin.cid },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.status(200).json({
      message: "Admin logged in successfully!",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        cid: admin.cid,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error.", details: error.message });
  }
};

// Configure Nodemailer
const transporter = nodemailer.createTransport({
  service: "Gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

//Get all Admins
export const getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find();
    res.status(200).json(admins);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching admins", error });
  }
};

//Get Admin By ID
export const getAdminById = async (req, res) => {
  try {
    const adminId = req.params.id;

    const admin = await Admin.findById(adminId);

    if (!admin) {
      return res.status(404).json({ error: "Admin not found" });
    }

    res.status(200).json({ admin });
  } catch (error) {
    console.error("Error fetching admin by ID:", error);
    res.status(500).json({
      error: "Internal server error",
      details: error.message,
    });
  }
};

//Forgot password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    // Find admin by email
    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    // Generate and hash reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    // Set resetToken and expiry in DB
    admin.resetToken = hashedToken;
    admin.resetTokenExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
    await admin.save();
    // Reset Link
    const resetLink = `http://localhost:3000/reset-password/${resetToken}`;

    // Email Template
    const mailOptions = {
      from: `"Genmindz Security" <${process.env.EMAIL_USER}>`,
      to: admin.email,
      subject: "🔐 Admin Password Reset Request",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background: #f9f9f9;">
          <div style="text-align: center;">
            <h2 style="color: #007bff;">🔑 Password Reset Request</h2>
            <p style="font-size: 16px; color: #333;">Hello <strong>${admin.name}</strong>,</p>
            <p style="font-size: 14px; color: #555;">
              We received a request to reset your password. Click the button below to proceed:
            </p>
            <a href="${resetLink}" 
              style="display: inline-block; padding: 12px 20px; font-size: 16px; background: #007bff; color: #fff; 
              text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0;">
              🔄 Reset Password
            </a>
            <p style="font-size: 14px; color: #555;">
              If you did not request this, you can safely ignore this email.
            </p>
            <p style="font-size: 12px; color: #888; margin-top: 10px;">
              ⚠ This link will expire in <strong>15 minutes</strong>.
            </p>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
            <p style="font-size: 12px; color: #888;">
              Need help? Contact us at <a href="mailto:support@yourwebsite.com" style="color: #007bff;">support@yourwebsite.com</a>
            </p>
          </div>
        </div>
      `,
    };

    // Send Email
    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: "Reset link sent to email" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error sending email", details: error.message });
  }
};

//Reset password
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    // Verify Token
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Find Admin
    const admin = await Admin.findOne({
      resetToken: hashedToken,
      resetTokenExpires: { $gt: Date.now() },
    });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    // Hash New Password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    admin.password = hashedPassword;

    // Remove reset token fields after use
    admin.resetToken = undefined;
    admin.resetTokenExpires = undefined;
    await admin.save();
    res.status(200).json({ message: "Password reset successful" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error resetting password", details: error.message });
  }
};

//License status
const getLicenseStatus = async (req, res) => {
  try {
    const loggedInUser = req.admin || req.security || req.deptUser;

    if (!loggedInUser) {
      return res.status(401).json({ message: "Unauthorized access" });
    }

    const adminId = loggedInUser.createdBy || loggedInUser._id;
    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const today = moment().startOf("day");
    let isTrial = false;
    let trialExpiryDate = null;
    let trialDaysLeft = 0;
    let licenseExpiryDate = null;
    let licenseDaysLeft = 0;
    let isExpired = false;
    let alertMessage = null;

    if (admin.licenseExpiryDate) {
      licenseExpiryDate = moment(admin.licenseExpiryDate).endOf("day");
      licenseDaysLeft = licenseExpiryDate.diff(today, "days");
      isExpired = today.isAfter(licenseExpiryDate);

      if (licenseDaysLeft <= 7 && licenseDaysLeft > 0) {
        alertMessage = `Your license will expire in ${licenseDaysLeft} days. Please renew it.`;
      } else if (!isExpired && licenseDaysLeft <= 7) {
        alertMessage = `Your license will expire today. Please renew it.`;
      } else if (isExpired) {
        alertMessage =
          "Your license has expired. Please enter a new license key.";
      }
    } else {
      isTrial = true;
      trialExpiryDate = moment(admin.trialEndDate).endOf("day");
      trialDaysLeft = trialExpiryDate.diff(today, "days");
      isExpired = today.isAfter(trialExpiryDate);

      if (trialDaysLeft <= 7 && trialDaysLeft > 0) {
        alertMessage = `Your trial period will expire in ${trialDaysLeft} days. Please activate a license.`;
      } else if (!isExpired && trialDaysLeft <= 7) {
        alertMessage = `Your trial period will expire today. Please activate a license.`;
      } else if (isExpired) {
        isTrial = false;
        alertMessage =
          "Your trial period has ended. Please activate a license.";
      }
    }

    res.json({
      isTrial,
      trialExpiryDate: trialExpiryDate ? trialExpiryDate.toISOString() : null,
      trialDaysLeft,
      licenseExpiryDate: licenseExpiryDate
        ? licenseExpiryDate.toISOString()
        : null,
      licenseDaysLeft,
      isExpired,
      alertMessage,
    });
  } catch (error) {
    console.error("Error checking license status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

//Delete admin
const delAdmin = async (req, res) => {
  try {
    const { adminId } = req.params;
    const admin = await Admin.findByIdAndDelete(adminId);
    if (!admin) {
      return res.status(404).json({
        message: "Admin not found",
      });
    }
    // Delete related departments created by this admin
    await Department.deleteMany({ createdBy: adminId });

    // Delete related department users created by this admin
    await DeptUser.deleteMany({ createdBy: adminId });

    // Delete related security users created by this admin
    await Security.deleteMany({ createdBy: adminId });

    //Delete Forms related to admin
    await Form.deleteMany({ cid: admin.cid });

    //Delete plan history of Admin ID
    await PlanHistory.deleteMany({ adminId: adminId });

    //Delete license history
    await License.deleteMany({ usedBy: adminId });

    // Delete all locations Of Admin ID
    await Location.deleteMany({ createdBy: adminId });

    //Delete ScannedData related to admin
    const db = mongoose.connection;
    const scannedCollection = db.collection("scanned_data");

    // Delete all entries with the same cid as the admin's
    await scannedCollection.deleteMany({ cid: admin.cid });

    res.status(200).json({
      message: "Admin and related data deleted successfully!",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
    });
  }
};

//Get Company/Admin Details For Register Form
const getCompanyDetails = async (req, res) => {
  try {
    const { companyId } = req.params;
    const company = await Admin.findOne({ cid: companyId });

    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }

    res.status(200).json({
      adminId: company._id,
      clogo: company.clogo,
      cfavIcon: company.cfavIcon,
      companyName: company.name,
      locationEnabled: company.locationEnabled,
      planCategory: company.planCategory,
    });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};

// Controller to fetch only the visitor registration URL
const getVisitorRegisterURL = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the admin by `_id` or `cid`
    const admin = await Admin.findOne({ $or: [{ _id: id }, { cid: id }] });

    if (!admin) {
      return res.status(404).json({ error: "Admin not found" });
    }

    res.json({ visitorRegisterURL: admin.visitorRegisterURL });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};

// Stats for SuperAdmin dashbaord
const statsDashboard = async (req, res) => {
  try {
    const now = new Date(); // Current date and time
    const allAdmins = await Admin.find(); // Get all admin records
    const totalAdmins = allAdmins.length;

    let activeTrial = 0;
    let expiredTrial = 0;
    let activeSubscription = 0;
    let expiredSubscription = 0;

    // Helper function to normalize date to end of the day (23:59:59)
    const endOfDay = (date) => {
      const d = new Date(date);
      d.setHours(23, 59, 59, 999); // Set to the end of the day
      return d;
    };

    allAdmins.forEach((admin) => {
      const {
        plan, // Can be 'trial', 'paid', or undefined
        trialStartDate,
        trialEndDate,
        licenseStartDate,
        licenseExpiryDate,
        _id, // For logging/debugging
      } = admin;

      // Case 1: Explicit Trial Plan
      if (plan === "trial") {
        if (trialStartDate && trialEndDate) {
          const trialEnd = endOfDay(trialEndDate);
          if (now <= trialEnd) {
            activeTrial++;
            // console.log("Active Trial:", _id);
          } else {
            expiredTrial++;
            // console.log("Expired Trial:", _id);
          }
        }
      }

      // Case 2: Explicit Paid Plan
      else if (plan === "paid") {
        if (licenseStartDate && licenseExpiryDate) {
          const licenseEnd = endOfDay(licenseExpiryDate);
          if (now <= licenseEnd) {
            activeSubscription++;
            // console.log("Active Subscription:", _id);
          } else {
            expiredSubscription++;
            // console.log("Expired Subscription:", _id);
          }
        }
      }

      // Case 3: No plan specified – fallback logic
      else {
        // Prioritize license dates
        if (licenseExpiryDate) {
          const licenseEnd = endOfDay(licenseExpiryDate);
          if (now <= licenseEnd) {
            activeSubscription++;
            // console.log("Active Subscription (fallback):", _id);
          } else {
            expiredSubscription++;
            // console.log("Expired Subscription (fallback):", _id);
          }
        }
        // If no license, check trial dates
        else if (trialStartDate && trialEndDate) {
          const trialEnd = endOfDay(trialEndDate);
          if (now <= trialEnd) {
            activeTrial++;
            // console.log("Active Trial (fallback):", _id);
          } else {
            expiredTrial++;
            // console.log("Expired Trial (fallback):", _id);
          }
        }
      }
    });

    // Send the final count results
    res.status(200).json({
      totalAdmins,
      activeTrial,
      expiredTrial,
      activeSubscription,
      expiredSubscription,
    });
  } catch (error) {
    console.error("Error in statsDashboard:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export {
  adminSignup,
  adminLogin,
  forgotPassword,
  resetPassword,
  getLicenseStatus,
  delAdmin,
  getCompanyDetails,
  getVisitorRegisterURL,
  updateAdminDetails,
  statsDashboard,
};
