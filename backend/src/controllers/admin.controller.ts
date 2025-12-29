import { Request, Response } from "express";
import pool from "../db";
import bcrypt from "bcrypt";

// 1. Add User
export const addUser = async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4) RETURNING id, name, email, role`,
      [name, email, hashedPassword, role]
    );

    res.status(201).json({ user: result.rows[0] });
  } catch (err) {
    console.error("Error adding user:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// 2. View All Users
export const getAllUsers = async (_req: Request, res: Response) => {
  try {
    const result = await pool.query("SELECT id, name, email, role FROM users ORDER BY id ASC");
    res.json({ users: result.rows });
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// 3. View All Matches (accepted mentorship requests)
export const getAllMatches = async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT mr.id, 
              mentee.name AS mentee_name, 
              mentor.name AS mentor_name, 
              mr.status
       FROM mentorship_requests mr
       JOIN users mentee ON mr.mentee_id = mentee.id
       JOIN users mentor ON mr.mentor_id = mentor.id
       WHERE mr.status = 'ACCEPTED'`
    );
    res.json({ matches: result.rows });
  } catch (err) {
    console.error("Error fetching matches:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// 4. Stats
export const getStats = async (_req: Request, res: Response) => {
  try {
    const users = await pool.query("SELECT COUNT(*) FROM users");
    const mentors = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'mentor'");
    const mentees = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'mentee'");
    const sessions = await pool.query("SELECT COUNT(*) FROM sessions");

    res.json({
      total_users: users.rows[0].count,
      total_mentors: mentors.rows[0].count,
      total_mentees: mentees.rows[0].count,
      total_sessions: sessions.rows[0].count,
    });
  } catch (err) {
    console.error("Error fetching stats:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// 5. Manual Assign (create accepted mentorship request)
export const manualAssign = async (req: Request, res: Response) => {
  const { mentorId, menteeId } = req.body;

  if (!mentorId || !menteeId) {
    return res.status(400).json({ error: "Mentor ID and Mentee ID are required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO mentorship_requests (mentor_id, mentee_id, status)
       VALUES ($1, $2, 'ACCEPTED') RETURNING *`,
      [mentorId, menteeId]
    );
    res.status(201).json({ match: result.rows[0] });
  } catch (err) {
    console.error("Error assigning mentor:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};