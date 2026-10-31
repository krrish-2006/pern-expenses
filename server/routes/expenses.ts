import auth from "../middleware/auth.ts";
import pool from "../db.ts";
import type { AuthRequest } from "../middleware/auth.ts";
import { Router } from "express";
import type { Response } from "express";

const router = Router();
router.post("/", auth, async (req: AuthRequest, res: Response) => {
  try {
    const { amount, description, category, date } = req.body;
    if (!amount || !description || !category || !date) {
      return res.status(400).json({ error: "Missing fields" });
    }
    if (typeof amount !== "number" || amount <= 0)
      return res.status(400).json({ error: "Invalid amount" });
    const cents = Math.round(Number(amount) * 100);
    const result = await pool.query(
      "INSERT INTO expenses (user_id, amount, description, category, date) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [req.userId, cents, description, category, date],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/", auth, async (req: AuthRequest, res: Response) => {
  try {
    let query;
    let params;

    if (req.query.month) {
      query =
        "SELECT * FROM expenses WHERE user_id = $1 AND to_char(date, 'YYYY-MM') = $2 ORDER BY date DESC, created_at DESC";
      params = [req.userId, req.query.month];
    } else {
      query =
        "SELECT * FROM expenses WHERE user_id = $1 ORDER BY date DESC, created_at DESC";
      params = [req.userId];
    }

    const result = await pool.query(query, params);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});
router.delete("/:id", auth, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM expenses WHERE id = $1 AND user_id = $2 RETURNING id ",
      [id, req.userId],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    return res.status(200).json({ message: "Deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/total", auth, async (req: AuthRequest, res: Response) => {
  try {
    let query;
    let params;

    if (req.query.month) {
      query =
        "SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE user_id = $1 AND to_char(date, 'YYYY-MM') = $2";
      params = [req.userId, req.query.month];
    } else {
      query =
        "SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE user_id = $1";
      params = [req.userId];
    }

    const result = await pool.query(query, params);
    const number = Number(result.rows[0].total) / 100;
    return res.status(200).json({ total: number });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id", auth, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { amount, description, category, date } = req.body;
  const cents = Math.round(Number(amount) * 100);

  try {
    const result = await pool.query(
      "UPDATE expenses SET amount =$1, description = $2, category = $3, date = $4 WHERE id = $5 AND user_id = $6 RETURNING *",
      [cents, description, category, date, id, req.userId],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    return res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

export default router;
