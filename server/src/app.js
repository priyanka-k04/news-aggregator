import express from "express";
import cors from "cors";
import routes from "./routes/index.js";
import { userId } from "./middleware/userId.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10kb" }));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api", userId, routes);
app.use(notFound);
app.use(errorHandler);

export default app;