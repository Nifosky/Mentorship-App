import { Request, Response } from "express";
import pool from "../db";
import { AuthRequest } from "../../types/express";

export const submitFeedback = async (req: AuthRequest, res: Response) => {
  const menteeId = req.user?.id;
  const sessionId = parseInt(req.params.id, 10);
  const { feedback, rating } = req.body;

  if (!feedback || typeof rating !== "number") {
    return res.status(400).json({ error: "Feedback and rating are required" });
  }

  try {
    const result = await pool.query(
      `UPDATE sessions
       SET feedback = $1, rating = $2
       WHERE id = $3 AND mentee_id = $4
       RETURNING *`,
      [feedback, rating, sessionId, menteeId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Session not found or unauthorized" });
    }

    res.json({ message: "Feedback submitted", session: result.rows[0] });
  } catch (err) {
    console.error("Error submitting feedback:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};