import express from "express";
import {
  adminLogin,
  adminSignup,
  delAdmin,
  forgotPassword,
  getAdminById,
  getAllAdmins,
  getCompanyDetails,
  getLicenseStatus,
  getVisitorRegisterURL,
  resetPassword,
  statsDashboard,
  updateAdminDetails,
} from "../controllers/adminController.js";
import { activateLicense } from "../controllers/licenseController.js";
import {
  adminMiddleware,
  authMiddleware,
  superAdminMiddleware,
} from "../middleware/authMiddleware.js";
import { upload } from "../middleware/upload.js";
const router = express.Router();

router.post(
  "/signup",
  upload.fields([{ name: "clogo" }, { name: "cfavIcon" }]),
  adminSignup
);
router.post("/login", adminLogin);
router.get("/", getAllAdmins);
router.get("/protected", adminMiddleware, (req, res) => {
  res.status(200).json({
    message: "Access granted to protected route",
    admin: req.admin,
    role: req.role,
  });
});
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.delete("/:adminId", delAdmin);
router.post("/activate-license", adminMiddleware, activateLicense);
router.get("/license-status", authMiddleware, getLicenseStatus);
router.get("/stats", superAdminMiddleware, statsDashboard);
router.get("/:companyId", getCompanyDetails);
router.get("/visitor-url/:id", getVisitorRegisterURL);
router.put(
  "/:id",
  upload.fields([
    { name: "clogo", maxCount: 1 },
    { name: "cfavIcon", maxCount: 1 },
  ]),
  updateAdminDetails
);
router.get("/details/:id", getAdminById);

export default router;
