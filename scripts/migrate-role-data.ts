/**
 * Migration Script: Create Role-Specific Records for Existing Users
 *
 * This script creates role-specific records in the freelancers, clients,
 * and admins collections for existing users who don't have them yet.
 *
 * Run this script ONCE after implementing the multi-table architecture
 * if you have existing users in your database.
 *
 * Usage:
 *   npx tsx scripts/migrate-role-data.ts
 */

import mongoose from "mongoose";
import User from "../app/modules/user/user.model.js";
import Freelancer from "../app/modules/freelancer/freelancer.model.js";
import Client from "../app/modules/client/client.model.js";
import Admin from "../app/modules/admin/admin.model.js";
import { ENV } from "../app/common/config/env.js";

async function migrateRoleData() {
  try {
    // Connect to database
    console.log("Connecting to database...");
    await mongoose.connect(ENV.MONGO_URI);
    console.log("✅ Connected to database");

    // Get all users
    const users = await User.find();
    console.log(`\nFound ${users.length} users to process`);

    let created = 0;
    let skipped = 0;
    let errors = 0;

    // Process each user
    for (const user of users) {
      try {
        let exists = false;

        // Check if role record already exists
        switch (user.role) {
          case "freelancer":
            exists = !!(await Freelancer.findOne({ userId: user._id }));
            if (!exists) {
              await Freelancer.create({
                userId: user._id,
                skills: [],
                availability: "available",
              });
              console.log(`✅ Created freelancer record for: ${user.email}`);
              created++;
            } else {
              console.log(`⏭️  Freelancer record exists for: ${user.email}`);
              skipped++;
            }
            break;

          case "client":
            exists = !!(await Client.findOne({ userId: user._id }));
            if (!exists) {
              await Client.create({
                userId: user._id,
              });
              console.log(`✅ Created client record for: ${user.email}`);
              created++;
            } else {
              console.log(`⏭️  Client record exists for: ${user.email}`);
              skipped++;
            }
            break;

          case "admin":
            exists = !!(await Admin.findOne({ userId: user._id }));
            if (!exists) {
              await Admin.create({
                userId: user._id,
                accessLevel: "standard",
              });
              console.log(`✅ Created admin record for: ${user.email}`);
              created++;
            } else {
              console.log(`⏭️  Admin record exists for: ${user.email}`);
              skipped++;
            }
            break;

          default:
            console.log(`⚠️  Unknown role '${user.role}' for: ${user.email}`);
            errors++;
        }
      } catch (error) {
        console.error(`❌ Error processing ${user.email}:`, error);
        errors++;
      }
    }

    // Summary
    console.log("\n" + "=".repeat(50));
    console.log("Migration Summary:");
    console.log("=".repeat(50));
    console.log(`Total users processed: ${users.length}`);
    console.log(`✅ Records created: ${created}`);
    console.log(`⏭️  Records skipped (already exist): ${skipped}`);
    console.log(`❌ Errors: ${errors}`);
    console.log("=".repeat(50));

    // Disconnect
    await mongoose.disconnect();
    console.log("\n✅ Migration complete. Disconnected from database.");
  } catch (error) {
    console.error("\n❌ Migration failed:", error);
    process.exit(1);
  }
}

// Run migration
migrateRoleData();
