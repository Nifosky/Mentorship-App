import express from "express";
import { submitFeedback } from '../controllers/session.controller';
import {
  setAvailability,
  getAvailability,
  bookSession,
  getMentorSessions,
  getMenteeSessions,
} from "../controllers/session.controller";
import { authenticate, requireRole } from "../middlewares/auth.middleware";
import { getUserSessions } from "../controllers/request.controller";
import { getMentorFeedback } from "../controllers/session.controller";

const router = express.Router();

router.post("/availability", authenticate, requireRole(["mentor"]), setAvailability);
router.get("/availability", authenticate, getAvailability);

router.post("/", authenticate, requireRole(["mentee"]), bookSession);
router.get("/mentor", authenticate, requireRole(["mentor"]), getMentorSessions);
router.get("/mentee", authenticate, requireRole(["mentee"]), getMenteeSessions);
router.get("/", authenticate, requireRole(["mentee"]), getUserSessions);
router.put("/:id/feedback", authenticate, submitFeedback);
router.get("/", authenticate, requireRole(["mentee"]), getUserSessions);
router.get("/feedback", authenticate, requireRole(["mentor"]), getMentorFeedback);

export default router;

