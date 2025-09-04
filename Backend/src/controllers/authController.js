// controllers/authController.js
import Admin from "../models/adminModel.js";
import DeptUser from "../models/deptUserModel.js";
import User from "../models/userModel.js";

export const identifyUser = async (req, res) => {
  try {
    const { identifier } = req.body; // email OR phoneNumber

    if (!identifier) {
      return res
        .status(400)
        .json({ error: "Email or phoneNumber is required" });
    }

    let foundUser = null;
    let role = "";

    // 🔹 Check in Admin collection
    foundUser = await Admin.findOne({
      $or: [{ email: identifier }, { phoneNumber: identifier }],
    }).select("email phoneNumber");
    if (foundUser) role = "Admin";

    // 🔹 If not found, check DeptUser
    if (!foundUser) {
      foundUser = await DeptUser.findOne({
        $or: [{ email: identifier }, { phoneNumber: identifier }],
      }).select("email phoneNumber");
      if (foundUser) role = "Dept_User";
    }

    // 🔹 If not found, check User
    if (!foundUser) {
      foundUser = await User.findOne({
        $or: [{ email: identifier }, { phoneNumber: identifier }],
      }).select("email phoneNumber role");
      if (foundUser) {
        // In User collection, role is stored directly
        role = foundUser.role;
      }
    }

    // 🔹 If still not found
    if (!foundUser) {
      return res.status(404).json({ error: "No account found" });
    }

    return res.json({
      role,
      email: foundUser.email,
      phoneNumber: foundUser.phoneNumber,
    });
  } catch (err) {
    console.error("Identify User Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
