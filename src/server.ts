import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth";
import productRoutes from "./routes/products";
import vacancy from "./routes/vacancy";

dotenv.config();

const app = express();

app.use(cors({ origin: true }));
app.use(express.json());

app.use("/", authRoutes);
app.use("/products", productRoutes);
app.use("/vacancy", vacancy);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Сервер иштеди: http://localhost:${PORT}`);
});
