
import { loadEnvConfig } from "@next/env";
import { input, password } from "@inquirer/prompts";
import { hash } from "bcryptjs";
import mongoose from "mongoose";

// Load environment variables BEFORE importing mongodb.ts
loadEnvConfig(process.cwd());

async function createAdmin() {
  try {
    console.log("\n=== SifDev Admin Account Setup ===\n");

    // Import these only after loading .env.local
    const { default: connectDB } = await import("../lib/mongodb");
    const { default: Admin } = await import("../models/Admin");

    // Connect to MongoDB
    await connectDB();

    // Check existing administrator
    const existingAdminCount = await Admin.countDocuments();

    if (existingAdminCount > 0) {
      console.log("An administrator account already exists.");
      return;
    }

    // Collect administrator information
    const name = (
      await input({
        message: "Enter administrator name:",
      })
    ).trim();

    const email = (
      await input({
        message: "Enter administrator email:",
      })
    ).trim().toLowerCase();

    const adminPassword = await password({
      message: "Enter administrator password:",
      mask: "*",
    });

    // Validate name
    if (!name || name.length > 100) {
      throw new Error("Name must contain 1–100 characters.");
    }

    // Validate email
    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      throw new Error("Please enter a valid email address.");
    }

    // Validate password
    if (
      adminPassword.length < 12 ||
      adminPassword.length > 128
    ) {
      throw new Error(
        "Password must contain between 12 and 128 characters."
      );
    }

    // Hash password
    const passwordHash = await hash(adminPassword, 12);

    // Create administrator
    await Admin.create({
      name,
      email,
      passwordHash,
      role: "admin",
    });

    console.log("\nAdmin account created successfully!");
    console.log(`Admin email: ${email}`);
    console.log("Your password was securely hashed.");

  } catch (error) {
    console.error("\nAdmin setup failed:", error);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
