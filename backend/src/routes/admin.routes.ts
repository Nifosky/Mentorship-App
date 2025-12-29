import express from "express";
import { authenticate, requireRole } from "../middlewares/auth.middleware";
import {
  addUser,
  getAllUsers,
  getAllMatches,
  getStats,
  manualAssign,
} from "../controllers/admin.controller";

const router = express.Router();

// Protect all admin routes
router.use(authenticate, requireRole(["admin"]));

router.post("/users", addUser);         // Add new user
router.get("/users", getAllUsers);      // Get all users
router.get("/matches", getAllMatches);  // View mentorship matches
router.get("/stats", getStats);         // View statistics
router.post("/assign", manualAssign);   // Manually assign mentor to mentee

export default router;