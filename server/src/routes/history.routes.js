import { Router } from "express";
import * as c from "../controllers/history.controller.js";

const r = Router();
r.get("/", c.list);
r.post("/", c.add);
export default r;
