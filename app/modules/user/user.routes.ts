import { Router } from "express";
import { authMiddleware } from "../../common/middleware/auth.middleware.js";
import { validate } from "../../common/validators/validatiors.js";

import {
  getProfile,
  updateProfile,
  changePassword,
  updateRoleData,
} from "./user.controller.js";

import {
  updateProfileSchema,
  changePasswordSchema,
} from "./user.validation.js";

const router = Router();

router.get("/me", authMiddleware, getProfile);

router.patch(
  "/update",
  authMiddleware,
  validate(updateProfileSchema),
  updateProfile,
);

router.patch(
  "/change-password",
  authMiddleware,
  validate(changePasswordSchema),
  changePassword,
);

router.patch("/role-data", authMiddleware, updateRoleData);

export default router;
