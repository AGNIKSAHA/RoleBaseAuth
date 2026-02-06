/**
 * Example: How to use the multi-table role-based system
 *
 * This file demonstrates common use cases for working with
 * role-specific data in the application.
 */

import User from "../modules/user/user.model.js";
import Freelancer from "../modules/freelancer/freelancer.model.js";
import Client from "../modules/client/client.model.js";
import Admin from "../modules/admin/admin.model.js";

// ============================================
// Example 1: Get User with Role Data
// ============================================

export async function getUserWithRoleDataExample(userId: string) {
  // Step 1: Get the user
  const user = await User.findById(userId).select("-password");

  if (!user) throw new Error("User not found");

  // Step 2: Get role-specific data based on user's role
  let roleData = null;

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
}

// ============================================
// Example 2: Update Freelancer Profile
// ============================================

export async function updateFreelancerProfileExample(
  userId: string,
  updates: {
    skills?: string[];
    hourlyRate?: number;
    bio?: string;
    availability?: "available" | "busy" | "unavailable";
  },
) {
  // Verify user is a freelancer
  const user = await User.findById(userId);

  if (!user) throw new Error("User not found");
  if (user.role !== "freelancer") throw new Error("User is not a freelancer");

  // Update freelancer-specific data
  const freelancer = await Freelancer.findOneAndUpdate(
    { userId },
    { $set: updates },
    { new: true },
  );

  return freelancer;
}

// ============================================
// Example 3: Get All Freelancers with User Data
// ============================================

export async function getAllFreelancersExample() {
  // Get all freelancers and populate user data
  const freelancers = await Freelancer.find()
    .populate({
      path: "userId",
      select: "-password", // Exclude password
      model: "User",
    })
    .lean();

  return freelancers;
}

// ============================================
// Example 4: Search Freelancers by Skills
// ============================================

export async function searchFreelancersBySkillsExample(skills: string[]) {
  // Find freelancers with specific skills
  const freelancers = await Freelancer.find({
    skills: { $in: skills },
    availability: "available",
  })
    .populate({
      path: "userId",
      select: "name email",
      model: "User",
    })
    .sort({ rating: -1 }) // Sort by rating
    .lean();

  return freelancers;
}

// ============================================
// Example 5: Get Client's Posted Projects Count
// ============================================

export async function getClientStatsExample(userId: string) {
  const user = await User.findById(userId);

  if (!user) throw new Error("User not found");
  if (user.role !== "client") throw new Error("User is not a client");

  const client = await Client.findOne({ userId });

  return {
    companyName: client?.companyName,
    projectsPosted: client?.projectsPosted || 0,
    totalSpent: client?.totalSpent || 0,
  };
}

// ============================================
// Example 6: Increment Client's Project Count
// ============================================

export async function incrementClientProjectsExample(userId: string) {
  const client = await Client.findOneAndUpdate(
    { userId },
    {
      $inc: { projectsPosted: 1 }, // Increment by 1
    },
    { new: true },
  );

  return client;
}

// ============================================
// Example 7: Update Admin Permissions
// ============================================

export async function updateAdminPermissionsExample(
  userId: string,
  permissions: string[],
) {
  const user = await User.findById(userId);

  if (!user) throw new Error("User not found");
  if (user.role !== "admin") throw new Error("User is not an admin");

  const admin = await Admin.findOneAndUpdate(
    { userId },
    { $set: { permissions } },
    { new: true },
  );

  return admin;
}

// ============================================
// Example 8: Get Top Rated Freelancers
// ============================================

export async function getTopRatedFreelancersExample(limit: number = 10) {
  const topFreelancers = await Freelancer.find()
    .sort({ rating: -1 })
    .limit(limit)
    .populate({
      path: "userId",
      select: "name email",
      model: "User",
      match: { isVerified: true }, // Only verified users
    })
    .lean();

  // Filter out null userId (unverified users)
  return topFreelancers.filter((f) => f.userId !== null);
}

// ============================================
// Example 9: Aggregate Query - Freelancers by Availability
// ============================================

export async function getFreelancersByAvailabilityExample() {
  const stats = await Freelancer.aggregate([
    {
      $group: {
        _id: "$availability",
        count: { $sum: 1 },
        avgRating: { $avg: "$rating" },
        avgRate: { $avg: "$hourlyRate" },
      },
    },
    {
      $sort: { count: -1 },
    },
  ]);

  return stats;
}

// ============================================
// Example 10: Complex Join Query
// ============================================

export async function getVerifiedFreelancersWithHighRatingExample() {
  // Find freelancers with rating > 4 and verified email
  const freelancers = await Freelancer.aggregate([
    {
      $match: {
        rating: { $gt: 4 },
      },
    },
    {
      $lookup: {
        from: "users", // Collection name
        localField: "userId",
        foreignField: "_id",
        as: "userInfo",
      },
    },
    {
      $unwind: "$userInfo",
    },
    {
      $match: {
        "userInfo.isVerified": true,
      },
    },
    {
      $project: {
        name: "$userInfo.name",
        email: "$userInfo.email",
        skills: 1,
        hourlyRate: 1,
        rating: 1,
        availability: 1,
      },
    },
    {
      $sort: { rating: -1 },
    },
  ]);

  return freelancers;
}
