import { Router } from "express";
import { getRoot } from "../controllers/root.controller";
import { calculate } from "../controllers/calculator.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import authRoutes from "./auth.routes";
import healthRoutes from "./health.routes";
import itemRoutes from "./item.routes";
import platformRoutes from "./platform.routes";

const router = Router();

router.get("/", getRoot);
router.use("/health", healthRoutes);
router.use("/auth", authRoutes);

// Từ đây trở xuống cần đăng nhập, dữ liệu tách riêng theo tài khoản
router.use("/items", requireAuth, itemRoutes);
router.use("/platforms", requireAuth, platformRoutes);
router.post("/calculate", requireAuth, calculate);

export default router;
