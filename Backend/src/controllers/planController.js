// controllers/planController.js
import Admin from "../models/adminModel.js";
import PlanHistory from "../models/PlanHistory.js";
import moment from "moment";

// Extend Trial
export const extendTrial = async (req, res) => {
  try {
    const { adminId, additionalDays } = req.body;

    if (!adminId || !additionalDays) {
      return res.status(400).json({ message: "Missing required fields." });
    }

    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ message: "Admin not found." });
    }

    const now = new Date();
    const currentExpiry = admin.trialEndDate || now;
    const baseDate = now > currentExpiry ? now : currentExpiry;
    const newExpiry = moment(baseDate).add(additionalDays, "days").toDate();

    // Update trial info on admin
    admin.trialEndDate = newExpiry;
    admin.plan = "trial"; // force it to stay as trial
    await admin.save();

    // Add to PlanHistory
    const history = new PlanHistory({
      adminId: admin._id,
      planType: "trial",
      validityDays: additionalDays,
      startDate: baseDate,
      endDate: newExpiry,
      reason: "extended",
    });

    await history.save();

    res.status(200).json({
      message: `Trial extended by ${additionalDays} days.`,
      newExpiry,
    });
  } catch (error) {
    console.error("Error extending trial:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

// Get Plan History
export const getPlanHistory = async (req, res) => {
  try {
    const { adminId } = req.params;

    if (!adminId) {
      return res.status(400).json({ message: "Admin ID is required" });
    }

    const history = await PlanHistory.find({ adminId }).sort({ createdAt: -1 });

    res.status(200).json({ history });
  } catch (error) {
    console.error("Error fetching plan history:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
