import { Router, Request, Response } from "express";
import { PrismaClient, Prisma } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();

// GET /vacancy — бардык вакансияларды алуу
router.get("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const vacancies = await prisma.vacancy.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json(vacancies);
  } catch (error) {
    console.error("GET vacancies error:", error);
    res.status(500).json({ message: "Серверде ката чыкты" });
  }
});

// GET /vacancy/:id — бир вакансияны алуу
router.get("/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const vacancy = await prisma.vacancy.findUnique({
      where: { id: Number(id) },
    });

    if (!vacancy) {
      res.status(404).json({ message: "Вакансия табылган жок" });
      return;
    }

    res.status(200).json(vacancy);
  } catch (error) {
    console.error("GET vacancy by id error:", error);
    res.status(500).json({ message: "Серверде ката чыкты" });
  }
});

router.post("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      title,
      department,
      description,
      requirements,
      salary,
      image,
      date,
      userId,
    } = req.body;

    if (!title) {
      res
        .status(400)
        .json({ message: "Вакансыянын аталышын (title) жазыңыз!" });
      return;
    }

    const newVacancy = await prisma.vacancy.create({
      data: {
        title,
        department,
        description,
        requirements,
        salary,
        image,
        date: date ? new Date(date) : undefined,
        userId: userId ? Number(userId) : undefined,
      },
    });

    res.status(201).json({
      message: "Вакансия ийгиликтүү түзүлдү!",
      vacancy: newVacancy,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      res.status(400).json({
        message: `ID: ${req.body.userId} болгон колдонуучу базада жок!`,
      });
      return;
    }

    console.error("POST vacancy error:", error);
    res.status(500).json({ message: "Серверде ката чыкты" });
  }
});

// DELETE /vacancy/:id — вакансияны өчүрүү
router.delete("/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.vacancy.delete({
      where: { id: Number(id) },
    });

    res.status(200).json({ message: "Вакансия ийгиликтүү өчүрүлдү!" });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).json({ message: "Вакансия табылган жок" });
      return;
    }

    console.error("DELETE vacancy error:", error);
    res.status(500).json({ message: "Серверде ката чыкты" });
  }
});

export default router;
