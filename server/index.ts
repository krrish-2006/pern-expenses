import express from "express";
import cors from "cors";
import "dotenv/config";
import pool from "./db.ts";
import authRouter from "./routes/auth.ts";
import expensesRouter from "./routes/expenses.ts";
import type { Request, Response } from "express";

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/expenses", expensesRouter);

app.get("/api/health", async (req: Request, res: Response) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "ok" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", db: "down" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server on ${PORT}`));
