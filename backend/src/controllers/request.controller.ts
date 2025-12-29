import { Request, Response } from "express";
import pool from "../config/db";
import { AuthRequest } from "../../types/express";
import db from "../db"; //

export const listMentors = async (req: Request, res: Response) => {
  const { skill } = req.query;

  try {
    let result;
    if (skill) {
      result = await pool.query(
        `SELECT id, name, bio, skills FROM users WHERE role = 'mentor' AND $1 = ANY(skills)`,
        [skill]
      );
    } else {
      result = await pool.query(
        `SELECT id, name, bio, skills FROM users WHERE role = 'mentor'`
      );
    }

    res.json({ mentors: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch mentors" });
  }
};

export const sendRequest = async (req: Request, res: Response) => {
  const mentee = (req as any).user;
  const { mentorId } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO mentorship_requests (mentee_id, mentor_id)
       VALUES ($1, $2)
       RETURNING *`,
      [mentee.id, mentorId]
    );
    res.status(201).json({ request: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to send request" });
  }
};

export const getSentRequests = async (req: Request, res: Response) => {
  const mentee = (req as any).user;

  try {
    const result = await pool.query(
      `SELECT r.*, u.name AS mentor_name FROM mentorship_requests r
       JOIN users u ON r.mentor_id = u.id
       WHERE r.mentee_id = $1`,
      [mentee.id]
    );
    res.json({ requests: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch sent requests" });
  }
};

export const getReceivedRequests = async (req: Request, res: Response) => {
  const mentor = (req as any).user;

  try {
    const result = await pool.query(
      `SELECT r.*, u.name AS mentee_name, u.email AS mentee_email
       FROM mentorship_requests r
       JOIN users u ON r.mentee_id = u.id
       WHERE r.mentor_id = $1`,
      [mentor.id]
    );
    res.json({ requests: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch received requests" });
  }
};

export const updateRequestStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const rawStatus = req.body.status;

  const status = rawStatus?.toUpperCase();
  const validStatuses = ["ACCEPTED", "REJECTED"];

  if (!validStatuses.includes(status)) {
  return res.status(400).json({ error: "Invalid status" });
}

  try {
    const result = await pool.query(
      `UPDATE mentorship_requests SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );

    res.json({ request: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update request" });
  }
};

export const createSessionRequest = async (req: AuthRequest, res: Response) => {
  const menteeId = req.user?.id;
  const { mentorId } = req.body;

  if (!mentorId || !menteeId) {
    return res.status(400).json({ error: "Missing mentor or mentee ID" });
  }

  try {
    const result = await db.query(
      "INSERT INTO session_requests (mentor_id, mentee_id, status) VALUES ($1, $2, 'pending') RETURNING *",
      [mentorId, menteeId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error creating session request:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getSessionRequests = async (req: AuthRequest, res: Response) => {
  const menteeId = req.user?.id;

  try {
    const result = await db.query(
      `SELECT sr.id, sr.status, u.name AS mentor_name, u.email AS mentor_email
       FROM session_requests sr
       JOIN users u ON sr.mentor_id = u.id
       WHERE sr.mentee_id = $1
       ORDER BY sr.created_at DESC`,
      [menteeId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching session requests:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const submitFeedback = async (req: Request, res: Response) => {
  const mentee = (req as any).user;
  const { sessionId } = req.params;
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
      [feedback, rating, sessionId, mentee.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Session not found or access denied" });
    }

    res.json({ message: "Feedback submitted", session: result.rows[0] });
  } catch (err) {
    console.error("Error submitting feedback:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getMentorFeedback = async (req: AuthRequest, res: Response) => {
  const mentorId = req.user?.id;

  try {
    const result = await db.query(
      `SELECT sr.id, sr.status, sr.feedback, u.name AS mentee_name
       FROM session_requests sr
       JOIN users u ON sr.mentee_id = u.id
       WHERE sr.mentor_id = $1 AND sr.status = 'ACCEPTED' AND sr.feedback IS NOT NULL
       ORDER BY sr.created_at DESC`,
      [mentorId]
    );

    res.json({ feedback: result.rows });
  } catch (err) {
    console.error("Error fetching mentor feedback:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getUserSessions = async (req: AuthRequest, res: Response) => {
  const menteeId = req.user?.id;

  try {
    const result = await db.query(
      `SELECT s.id, s.date, s.feedback, s.rating, u.name AS mentor_name, u.email AS mentor_email
       FROM sessions s
       JOIN users u ON s.mentor_id = u.id
       WHERE s.mentee_id = $1
       ORDER BY s.date DESC`,
      [menteeId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching sessions:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
