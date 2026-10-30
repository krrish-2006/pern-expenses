import { Router } from "express";
import pool from "../db.ts";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Request, Response } from "express";


const router = Router();

router.post("/register", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      res.status(400).json({ error: "Enter email and password" });
      return;
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password too short" });
    }
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email",
      [email.toLowerCase(), hash],
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    if ((err as any).code === "23505")
      return res.status(409).json({ error: "Email already registered" });
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({ error: "Enter email and password" });
    }
    const result = await pool.query(
      "SELECT id, email, password FROM users WHERE email = $1",
      [email.toLowerCase()],
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const row = result.rows[0];
    const match = await bcrypt.compare(password, row.password);
    if (!match) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign(
      { userId: row.id },
      process.env.JWT_SECRET as string,
      {
        expiresIn: "7d",
      },
    );
    return res.json({ token, user: { id: row.id, email: row.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


export default router;
