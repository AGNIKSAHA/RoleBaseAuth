import { Types } from "mongoose";
import User from "./user.model.js";
import Freelancer from "../freelancer/freelancer.model.js";
import Client from "../client/client.model.js";
import Admin from "../admin/admin.model.js";
import { UpdateProfileDTO } from "./dto/updateProfile.dto.js";
import { ChangePasswordDTO } from "./dto/changePassword.dto.js";
import { comparePassword, hashPassword } from "../auth/auth.helper.js";

export const getProfileService = async (userId: Types.ObjectId) => {
  const user = await User.findById(userId).select("-password");

  if (!user) throw new Error("User not found");

  let roleData = null;

  // Fetch role-specific data from respective collection
  switch (user.role) {
    case "freelancer":
      roleData = await Freelancer.findOne({ userId: user._id });
      break;
    case "client":
      roleData = await Client.findOne({ userId: user._id });
      break;
    case "admin":
      roleData = await Admin.findOne({ userId: user._id });
      break;
  }

  return {
    user,
    roleData,
  };
};

export const updateProfileService = async (
  userId: Types.ObjectId,
  payload: UpdateProfileDTO,
) => {
  const user = await User.findByIdAndUpdate(userId, payload, {
    new: true,
  }).select("-password");

  if (!user) throw new Error("User not found");

  return user;
};

export const changePasswordService = async (
  userId: Types.ObjectId,
  payload: ChangePasswordDTO,
) => {
  const user = await User.findById(userId);

  if (!user) throw new Error("User not found");

  const match = await comparePassword(payload.oldPassword, user.password);

  if (!match) throw new Error("Old password incorrect");

  user.password = await hashPassword(payload.newPassword);

  await user.save();
};

/**
 * Update role-specific data
 */
export const updateRoleDataService = async (
  userId: Types.ObjectId,
  role: "freelancer" | "client" | "admin",
  data: any,
) => {
  let updated = null;

  switch (role) {
    case "freelancer":
      updated = await Freelancer.findOneAndUpdate(
        { userId },
        { $set: data },
        { new: true },
      );
      break;
    case "client":
      updated = await Client.findOneAndUpdate(
        { userId },
        { $set: data },
        { new: true },
      );
      break;
    case "admin":
      updated = await Admin.findOneAndUpdate(
        { userId },
        { $set: data },
        { new: true },
      );
      break;
  }

  if (!updated) throw new Error("Role data not found");

  return updated;
};
