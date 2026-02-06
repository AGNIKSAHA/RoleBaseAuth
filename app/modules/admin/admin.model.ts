import mongoose, { Schema, Document, Types } from "mongoose";

export interface IAdmin {
  userId: Types.ObjectId; // Foreign key to User
  department?: string;
  permissions?: string[];
  accessLevel?: "super" | "standard" | "limited";
  lastLogin?: Date;
}

export interface IAdminDocument extends IAdmin, Document {
  _id: Types.ObjectId;
}

const adminSchema = new Schema<IAdminDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    department: {
      type: String,
      default: null,
    },
    permissions: {
      type: [String],
      default: [],
    },
    accessLevel: {
      type: String,
      enum: ["super", "standard", "limited"],
      default: "standard",
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

export default mongoose.model<IAdminDocument>("Admin", adminSchema);
