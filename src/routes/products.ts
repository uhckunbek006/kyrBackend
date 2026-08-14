import { Router, Request, Response } from "express";
import { prisma } from "../prisma";
import { authenticateToken, requireAdmin, AuthRequest } from "../middleware/auth";

const router = Router();

// 1. ПРОДУКТИЛЕРДИ АЛУУ (GET /products)
router.get("/", async (req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      include: { user: { select: { username: true } } },
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Продуктыларды алууда ката чыкты" });
  }
});


router.post("/", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, price } = req.body;

    if (!title || !price) {
      res.status(400).json({ message: "Аталышы жана баасы милдеттүү!" });
      return;
    }

    const newProduct = await prisma.product.create({
      data: {
        title,
        description,
        price: Number(price),
        userId: req.user.id,
      },
    });

    res.status(201).json({ message: "Продукт ийгиликтүү кошулду!", product: newProduct });
  } catch (error) {
    res.status(500).json({ message: "Продукт кошууда ката чыкты" });
  }
});

export default router;