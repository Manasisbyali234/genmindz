import express from "express";
import {
  delLocations,
  getLocations,
  LocationCreate,
} from "../controllers/LocationController.js";
const router = express.Router();

router.post("/create", LocationCreate);
router.get("/", getLocations);
router.delete("/:locId", delLocations);

export default router;
