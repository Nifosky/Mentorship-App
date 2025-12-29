import express from "express";
import { authenticate, requireRole } from "../middlewares/auth.middleware";
import { submitFeedback } from "../controllers/feedback.controller";

const router = express.Router();

//router.post("/", authenticate, requireRole(["mentee"]), submitFeedback);
router.post("/:id", authenticate, requireRole(["mentee"]), submitFeedback);

export default router;