import { Request, Response } from "express";
import { platformService } from "../services/platform.service";
import { sendError } from "../utils/http-error";

export const getPlatforms = async (_req: Request, res: Response) => {
  try {
    res.status(200).json(await platformService.findAll());
  } catch (error) {
    sendError(res, error);
  }
};

export const updatePlatform = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }

  const body = req.body ?? {};
  const data: Record<string, number | string> = {};

  for (const key of ["commissionRate", "paymentFeeRate", "otherFeeRate"]) {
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
  if (body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      res.status(400).json({ message: "name must not be empty" });
      return;
    }
    data.name = body.name.trim();
  }

  try {
    res.status(200).json(await platformService.update(id, data));
  } catch (error) {
    sendError(res, error);
  }
};
