import { Router, Request, Response } from "express";
import { prisma } from "../prisma";
import {
  authenticateToken,
  requireAdmin,
  AuthRequest,
} from "../middleware/auth";

const router = Router();

router.get("/get", async (req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      include: { user: { select: { username: true } } },
    });
    res.json(products);
  } catch (error) {
    console.error("PRODUCT GET ERROR:", error);
    res.status(500).json({ message: "Продуктыларды алууда ката чыкты" });
  }
});

router.post(
  "/post",
  authenticateToken,
  requireAdmin,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { title, description, date, image } = req.body;

      if (!title || !image) {
        res.status(400).json({ message: "Аталышы жана сүрөтү милдеттүү!" });
        return;
      }

      const newProduct = await prisma.product.create({
        data: {
          title,
          description,
          image,
          date: date ? new Date(date) : new Date(),
          userId: req.user.id,
        },
      });

      res
        .status(201)
        .json({ message: "Продукт ийгиликтүү кошулду!", product: newProduct });
    } catch (error) {
      console.error("PRODUCT POST ERROR:", error);
      res.status(500).json({ message: "Продукт кошууда ката чыкты" });
    }
  },
);

export default router;
