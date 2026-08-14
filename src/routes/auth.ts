import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../prisma";
import { authenticateToken, requireAdmin, AuthRequest } from "../middleware/auth";

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || "default_secret";
const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || "super_secret_admin_2026";

router.post("/register", async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password, adminSecret } = req.body;

    if (!username || !email || !password) {
      res.status(400).json({ message: "Бардык талааларды толтуруңуз!" });
      return;
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(400).json({ message: "Бул email мурун катталган!" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const role = adminSecret === ADMIN_SECRET_KEY ? "ADMIN" : "USER";

    const newUser = await prisma.user.create({
      data: { username, email, passwordHash, role },
    });

    res.status(201).json({
      message: role === "ADMIN" ? "Сиз АДМИН болуп катталдыңыз!" : "Колдонуучу ийгиликтүү катталды!",
      user: { id: newUser.id, username: newUser.username, email: newUser.email, role: newUser.role },
    });
  } catch (error) {
    res.status(500).json({ message: "Серверде ката чыкты" });
  }
});

router.post("/login", async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(400).json({ message: "Email же сырсөз ката!" });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(400).json({ message: "Email же сырсөз ката!" });
      return;
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({
      message: "Системага ийгиликтүү кирдиңиз!",
      token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: "Серверде ката чыкты" });
  }
});

router.get("/admin/panel", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const allUsers = await prisma.user.findMany({
      select: { id: true, username: true, email: true, role: true, createdAt: true },
    });
    res.json({ message: "🤫 Сиз Админ панелге кирдиңиз!", allUsers });
  } catch (error) {
    res.status(500).json({ message: "Ката чыкты" });
  }
});

export default router;  