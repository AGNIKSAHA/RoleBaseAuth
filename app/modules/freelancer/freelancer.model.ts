import mongoose, { Schema, Document, Types } from "mongoose";

export interface IFreelancer {
  userId: Types.ObjectId; // Foreign key to User
  skills?: string[];
  hourlyRate?: number;
  portfolio?: string;
  bio?: string;
  availability?: "available" | "busy" | "unavailable";
  completedProjects?: number;
  rating?: number;
}

export interface IFreelancerDocument extends IFreelancer, Document {
  _id: Types.ObjectId;
}

const freelancerSchema = new Schema<IFreelancerDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    skills: {
      type: [String],
      default: [],
    },
    hourlyRate: {
      type: Number,
      default: 0,
    },
    portfolio: {
      type: String,
      default: null,
    },
    bio: {
      type: String,
      default: null,
    },
    availability: {
      type: String,
      enum: ["available", "busy", "unavailable"],
      default: "available",
    },
    completedProjects: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
  },
  { timestamps: true },
);

export default mongoose.model<IFreelancerDocument>(
  "Freelancer",
  freelancerSchema,
);
