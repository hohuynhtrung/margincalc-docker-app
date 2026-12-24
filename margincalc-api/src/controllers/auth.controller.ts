import { Request, Response } from "express";
import { authService } from "../services/auth.service";
import { getUserId } from "../middlewares/auth.middleware";
import { sendError } from "../utils/http-error";

export const register = async (req: Request, res: Response) => {
  try {
    res.status(201).json(await authService.register(req.body ?? {}));
  } catch (error) {
    sendError(res, error);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    res.status(200).json(await authService.login(req.body ?? {}));
  } catch (error) {
    sendError(res, error);
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    res.status(200).json(await authService.refresh(req.body?.refreshToken));
  } catch (error) {
    sendError(res, error);
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    await authService.logout(req.body?.refreshToken);
    res.status(204).send();
  } catch (error) {
    sendError(res, error);
  }
};

export const me = async (_req: Request, res: Response) => {
  try {
    res.status(200).json(await authService.me(getUserId(res)));
  } catch (error) {
    sendError(res, error);
  }
};
