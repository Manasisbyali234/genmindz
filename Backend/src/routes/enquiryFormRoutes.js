import express from "express";
import {
  delEnquiry,
  getAllEnquiryForm,
  submitEnquiryForm,
  updateEnquiryRemark,
} from "../controllers/enquiryFormController.js";

const router = express.Router();

router.post("/submit", submitEnquiryForm);
router.get("/", getAllEnquiryForm);
router.patch("/updateRemark/:id", updateEnquiryRemark);
router.delete("/:enqId", delEnquiry);

export default router;
