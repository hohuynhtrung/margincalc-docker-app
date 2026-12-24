import { Request, Response } from "express";
import { platformService } from "../services/platform.service";
import { getUserId } from "../middlewares/auth.middleware";
import { sendError } from "../utils/http-error";

export const getPlatforms = async (_req: Request, res: Response) => {
  try {
    res.status(200).json(await platformService.findAll(getUserId(res)));
  } catch (error) {
    sendError(res, error);
  }
};

export const updatePlatform = async (req: Request, res: Response) => {
  const userId = getUserId(res);
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }

  const body = req.body ?? {};
  const data: Record<string, number | string> = {};

  const rateKeys = [
    "commissionRate",
    "transactionRate",
    "extraProgramRate",
    "affiliateRate",
    "returnBufferRate",
  ];
  for (const key of rateKeys) {
    if (body[key] !== undefined) {
      if (typeof body[key] !== "number" || body[key] < 0 || body[key] > 100) {
        res
          .status(400)
          .json({ message: `${key} must be a number from 0 to 100` });
        return;
      }
      data[key] = body[key];
    }
  }
  for (const key of ["fixedFeePerOrder", "packagingCost"]) {
    if (body[key] !== undefined) {
      if (!Number.isInteger(body[key]) || body[key] < 0) {
        res
          .status(400)
          .json({ message: `${key} must be a non-negative integer` });
        return;
      }
      data[key] = body[key];
    }
  }
  if (body.feeBase !== undefined) {
    if (body.feeBase !== "AFTER_VOUCHER" && body.feeBase !== "BEFORE_VOUCHER") {
      res
        .status(400)
        .json({ message: "feeBase must be AFTER_VOUCHER or BEFORE_VOUCHER" });
      return;
    }
    data.feeBase = body.feeBase;
  }
  if (body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      res.status(400).json({ message: "name must not be empty" });
      return;
    }
    data.name = body.name.trim();
  }

  try {
    const current = await platformService.findById(id, userId);
    if (!current) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    const merged = { ...current, ...data } as Record<string, any>;
    const totalRate = rateKeys.reduce((sum, k) => sum + Number(merged[k]), 0);
    if (totalRate >= 100) {
      res.status(400).json({ message: "Tổng các phí theo % phải nhỏ hơn 100" });
      return;
    }
    res.status(200).json(await platformService.update(id, userId, data));
  } catch (error) {
    sendError(res, error);
  }
};
