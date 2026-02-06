import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import {
  verifyAccessToken,
  verifyRefreshToken,
  signAccessToken,
} from "../utils/jwt.js";

import { RefreshToken } from "../../modules/token/refreshToken.model.js";
import User, { IUserDocument } from "../../modules/user/user.model.js";
import { ENV } from "../config/env.js";

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const accessToken: string = req.cookies?.accessToken;

  if (accessToken) {
    try {
      const decoded = verifyAccessToken(accessToken);

      req.user = {
        _id: decoded.userId,
        role: decoded.role,
      } as unknown as IUserDocument;
      return next();
    } catch (error: unknown) {
      if (!(error instanceof jwt.TokenExpiredError)) {
        res.status(401).json({
          success: false,
          message: "Invalid access token",
        });

        return;
      }
    }
  }

  try {
    const refreshToken: string = req.cookies?.refreshToken;

    if (!refreshToken) throw new Error();

    const decoded = verifyRefreshToken(refreshToken);

    const stored = await RefreshToken.findOne({
      token: refreshToken,
      userId: decoded.userId,
      role: decoded.role,
      expiresAt: { $gt: new Date() },
    });

    if (!stored) throw new Error();

    const user = await User.findById(decoded.userId);

    if (!user) throw new Error();

    const newAccessToken = signAccessToken({
      userId: user.id,
      role: user.role,
    });

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      sameSite: "strict",
      secure: false,
      maxAge: ENV.JWT_ACCESS_EXPIRES * 1000,
    });

    req.user = { _id: user.id } as unknown as IUserDocument;
    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Unauthorized",
    });

    return;
  }
};
