import { Request, Response } from "express";
import pool from "../config/db";
import db from "../config/db";

export const getProfile = async (req: Request, res: Response) => {
  const user = (req as any).user;

  try {
    const result = await pool.query("SELECT id, email, name, bio, skills, goals, role FROM users WHERE id = $1", [user.id]);
    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  const user = (req as any).user;
  const { name, bio, skills, goals } = req.body;

  try {
    const result = await pool.query(
      `UPDATE users SET name = $1, bio = $2, skills = $3, goals = $4 WHERE id = $5 RETURNING id, name, bio, skills, goals`,
      [name, bio, skills, goals, user.id]
    );

    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update profile" });
  }
};

export const getAllUsers = async (req: Request, res: Response) => {
  const role = req.query.role as string | undefined;

  try {
    const users = await db.query(
      role
        ? "SELECT id, name, email, role FROM users WHERE role = $1"
        : "SELECT id, name, email, role FROM users",
      role ? [role] : []
    );

    res.json(users.rows);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};