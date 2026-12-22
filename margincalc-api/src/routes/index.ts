import { Router } from "express";
import { getRoot } from "../controllers/root.controller";
import { calculate } from "../controllers/calculator.controller";
import healthRoutes from "./health.routes";
import itemRoutes from "./item.routes";
import platformRoutes from "./platform.routes";

const router = Router();

router.get("/", getRoot);
router.use("/health", healthRoutes);
router.use("/items", itemRoutes);
router.use("/platforms", platformRoutes);
router.post("/calculate", calculate);

export default router;
