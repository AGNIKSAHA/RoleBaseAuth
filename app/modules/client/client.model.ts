import mongoose, { Schema, Document, Types } from "mongoose";

export interface IClient {
  userId: Types.ObjectId; // Foreign key to User
  companyName?: string;
  industry?: string;
  website?: string;
  address?: string;
  phone?: string;
  projectsPosted?: number;
  totalSpent?: number;
}

export interface IClientDocument extends IClient, Document {
  _id: Types.ObjectId;
}

const clientSchema = new Schema<IClientDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    companyName: {
      type: String,
      default: null,
    },
    industry: {
      type: String,
      default: null,
    },
    website: {
      type: String,
      default: null,
    },
    address: {
      type: String,
      default: null,
    },
    phone: {
      type: String,
      default: null,
    },
    projectsPosted: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

export default mongoose.model<IClientDocument>("Client", clientSchema);
