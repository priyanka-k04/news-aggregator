import { Router } from "express";
import articles from "./articles.routes.js";
import bookmarks from "./bookmarks.routes.js";
import history from "./history.routes.js";

const router = Router();
router.use("/articles", articles);
router.use("/bookmarks", bookmarks);
router.use("/history", history);
export default router;