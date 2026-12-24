import { Request, Response } from "express";
import { itemService } from "../services/item.service";
import { ItemInput, parseItemInput } from "../utils/item-input";
import { getUserId } from "../middlewares/auth.middleware";
import { sendError } from "../utils/http-error";

const parseId = (req: Request) => {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export const getItems = async (_req: Request, res: Response) => {
  try {
    res.status(200).json(await itemService.findAll(getUserId(res)));
  } catch (error) {
    sendError(res, error);
  }
};

export const createItem = async (req: Request, res: Response) => {
  const parsed = parseItemInput(req.body ?? {}, true);
  if ("error" in parsed) {
    res.status(400).json({ message: parsed.error });
    return;
  }
  try {
    const item = await itemService.create(
      getUserId(res),
      parsed.data as ItemInput & { name: string },
    );
    res.status(201).json(item);
  } catch (error) {
    sendError(res, error);
  }
};

export const updateItem = async (req: Request, res: Response) => {
  const id = parseId(req);
  if (!id) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  const parsed = parseItemInput(req.body ?? {}, false);
  if ("error" in parsed) {
    res.status(400).json({ message: parsed.error });
    return;
  }
  try {
    res
      .status(200)
      .json(await itemService.update(getUserId(res), id, parsed.data));
  } catch (error) {
    sendError(res, error);
  }
};

export const deleteItem = async (req: Request, res: Response) => {
  const id = parseId(req);
  if (!id) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  try {
    await itemService.remove(getUserId(res), id);
    res.status(204).send();
  } catch (error) {
    sendError(res, error);
  }
};
