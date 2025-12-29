import express from "express";
import {
  sendRequest,
  getSentRequests,
  getReceivedRequests,
  updateRequestStatus,
  listMentors,
  submitFeedback,
  getMentorFeedback
} from "../controllers/request.controller";
import { authenticate, requireRole } from "../middlewares/auth.middleware";

const router = express.Router();

router.get("/mentors", authenticate, listMentors);
router.post("/", authenticate, requireRole(["mentee"]), sendRequest);
router.get("/sent", authenticate, requireRole(["mentee"]), getSentRequests);
router.get("/received", authenticate, requireRole(["mentor"]), getReceivedRequests);
router.put("/:id", authenticate, requireRole(["mentor"]), updateRequestStatus);
router.post("/:id/feedback", authenticate, requireRole(["mentee"]), submitFeedback);
router.get("/feedback/received", authenticate, requireRole(["mentor"]), getMentorFeedback);
router.post("/sessions/:sessionId/feedback", authenticate, requireRole(["mentee"]), submitFeedback);

export default router;