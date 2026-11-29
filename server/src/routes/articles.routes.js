import { Router } from "express";
import * as c from "../controllers/articles.controller.js";

const r = Router();
r.get("/", c.list);
r.post("/:id/summarize", c.summarize);
r.post("/:id/ask", c.ask);
export default r;
