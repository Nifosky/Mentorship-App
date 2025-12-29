import { Request, Response } from "express";
import pool from "../config/db";
import { AuthRequest } from "../../types/express";

// 🟢 Mentor sets availability
export const setAvailability = async (req: Request, res: Response) => {
  const mentor = (req as any).user;
  const { weekday, start_time, end_time } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO availability (mentor_id, weekday, start_time, end_time)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [mentor.id, weekday, start_time, end_time]
    );
    res.status(201).json({ availability: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save availability" });
  }
};

// 🟢 View mentor availability
export const getAvailability = async (req: Request, res: Response) => {
  const mentorId = req.query.mentorId || (req as any).user.id;

  try {
    const result = await pool.query(
      `SELECT * FROM availability WHERE mentor_id = $1`,
      [mentorId]
    );
    res.json({ availability: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch availability" });
  }
};

// 🟢 Mentee books a session
export const bookSession = async (req: Request, res: Response) => {
  const mentee = (req as any).user;
  const { mentorId, scheduled_at } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO sessions (mentor_id, mentee_id, scheduled_at)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [mentorId, mentee.id, scheduled_at]
    );
    res.status(201).json({ session: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to book session" });
  }
};

// 🟢 Get sessions for mentor
export const getMentorSessions = async (req: Request, res: Response) => {
  const mentor = (req as any).user;

  try {
    const result = await pool.query(
      `SELECT * FROM sessions WHERE mentor_id = $1`,
      [mentor.id]
    );
    res.json({ sessions: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
};

// 🟢 Get sessions for mentee
export const getMenteeSessions = async (req: Request, res: Response) => {
  const mentee = (req as any).user;

  try {
    const result = await pool.query(
      `SELECT * FROM sessions WHERE mentee_id = $1`,
      [mentee.id]
    );
    res.json({ sessions: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
};

export const submitFeedback = async (req: Request, res: Response) => {
  const user = (req as any).user;
  const sessionId = req.params.id;
  const { feedback_rating, mentee_comment, mentor_comment } = req.body;

  try {
    // Get session info to verify access
    const result = await pool.query(`SELECT * FROM sessions WHERE id = $1`, [sessionId]);
    const session = result.rows[0];

    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    // Ensure only mentee or mentor can submit
    if (user.id !== session.mentee_id && user.id !== session.mentor_id) {
      return res.status(403).json({ error: "Not allowed to give feedback for this session" });
    }

    // Update feedback (conditional)
    const updated = await pool.query(
      `UPDATE sessions SET
         feedback_rating = COALESCE($1, feedback_rating),
         mentee_comment = COALESCE($2, mentee_comment),
         mentor_comment = COALESCE($3, mentor_comment)
       WHERE id = $4
       RETURNING *`,
      [feedback_rating, mentee_comment, mentor_comment, sessionId]
    );

    res.json({ session: updated.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit feedback" });
  }
};

export const getUserSessions = async (req: Request, res: Response) => {
  const mentee = (req as any).user;

  try {
    const result = await pool.query(
      `SELECT s.id, s.status, s.date, s.feedback, s.rating,
              u.name AS mentor_name, u.email AS mentor_email
       FROM sessions s
       JOIN users u ON s.mentor_id = u.id
       WHERE s.mentee_id = $1
       ORDER BY s.date DESC`,
      [mentee.id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching user sessions:", err);
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
};

export const getMentorFeedback = async (req: AuthRequest, res: Response) => {
  const mentorId = req.user?.id;

  try {
    const result = await pool.query(
      `SELECT s.id, u.name AS mentee_name, s.rating, s.feedback
       FROM sessions s
       JOIN users u ON s.mentee_id = u.id
       WHERE s.mentor_id = $1 AND s.feedback IS NOT NULL`,
      [mentorId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching mentor feedback:", err);
    res.status(500).json({ error: "Failed to fetch feedback" });
  }
};