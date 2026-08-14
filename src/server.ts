import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth";
import productRoutes from "./routes/products";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());


app.use("/", authRoutes); 
app.use("/products", productRoutes); 

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Сервер иштеди: http://localhost:${PORT}`);
});
