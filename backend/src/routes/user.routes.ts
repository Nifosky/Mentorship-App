import express from "express";
import { getProfile, updateProfile } from "../controllers/user.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { getAllUsers } from "../controllers/user.controller";

const router = express.Router();

router.get("/me", authenticate, getProfile);
router.put("/me/profile", authenticate, updateProfile);
router.get("/", getAllUsers);

export default router;