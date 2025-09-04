import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import http from "http";
import { Server } from "socket.io";
import connectDB from "./src/config/db.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import formRoutes from "./src/routes/formRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import DeptUserRoutes from "./src/routes/deptUserRoutes.js";
import DepartmentRoutes from "./src/routes/departmentRoutes.js";
import SuperAdminRoutes from "./src/routes/superAdminRoutes.js";
import EnquiryRoutes from "./src/routes/enquiryFormRoutes.js";
import HelpSupportRoutes from "./src/routes/helpSupportRoutes.js";
import planRoutes from "./src/routes/planRoutes.js";
import LocationRoutes from './src/routes/LocationRoutes.js';
import AuthRoutes from './src/routes/authRoutes.js';

dotenv.config();
// Connect to MongoDB
connectDB();

const app = express();

// Socket.io Server
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

app.set("io", io); // expose it to use in controllers

// Middleware
app.use(cookieParser());
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Get __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static files from ONE "uploads" folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(express.json());

// Sample route
app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.use("/superAdmin", SuperAdminRoutes);
app.use("/admin", adminRoutes);
app.use("/api/form", formRoutes);
app.use("/api/user", userRoutes);
app.use("/api/deptUser", DeptUserRoutes);
app.use("/api/department", DepartmentRoutes);
app.use("/api/enquiry", EnquiryRoutes);
app.use("/api/help-support", HelpSupportRoutes);
app.use("/api/plan", planRoutes);
app.use("/api/location", LocationRoutes);
app.use("/api/auth", AuthRoutes);

const port = process.env.PORT || 5001;
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
