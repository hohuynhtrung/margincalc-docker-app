import { Router } from "express";
import {
  getPlatforms,
  updatePlatform,
} from "../controllers/platform.controller";

const router = Router();
router.get("/", getPlatforms);
router.patch("/:id", updatePlatform);

export default router;
