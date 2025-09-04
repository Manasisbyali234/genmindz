
import express from 'express';
import { identifyUser } from '../controllers/authController.js';

const router = express.Router();

router.post("/identify", identifyUser); // check role by email/phone

export default router;