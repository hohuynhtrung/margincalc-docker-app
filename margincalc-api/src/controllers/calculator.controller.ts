import { Request, Response } from "express";
import { platformService } from "../services/platform.service";
import { analyze } from "../services/calculator.service";
import { parseItemInput } from "../utils/item-input";
import { getUserId } from "../middlewares/auth.middleware";
import { sendError } from "../utils/http-error";

export const calculate = async (req: Request, res: Response) => {
  const body = req.body ?? {};
  const parsed = parseItemInput(body, false);
  if ("error" in parsed) {
    res.status(400).json({ message: parsed.error });
    return;
  }

  const d = parsed.data;
  if (!d.platformId) {
    res.status(400).json({ message: "platformId is required" });
    return;
  }

  const target = body.targetMarginPercent;
  if (
    target !== undefined &&
    (typeof target !== "number" || target <= 0 || target >= 100)
  ) {
    res
      .status(400)
      .json({
        message: "targetMarginPercent must be a number between 0 and 100",
      });
    return;
  }

  try {
    const platform = await platformService.findById(
      d.platformId,
      getUserId(res),
    );
    if (!platform) {
      res.status(404).json({ message: "Platform not found" });
      return;
    }
    const result = analyze(
      {
        costPrice: d.costPrice ?? 0,
        listPrice: d.listPrice ?? 0,
        flashSalePrice: d.flashSalePrice ?? null,
        voucherAmount: d.voucherAmount ?? 0,
        quantity: d.quantity ?? 1,
      },
      platform,
      target,
    );
    res.status(200).json(result);
  } catch (error) {
    sendError(res, error);
  }
};
