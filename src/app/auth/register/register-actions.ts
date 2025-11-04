"use server";

import { actionClient } from "@/lib/safe-action";
import { getSession } from "@/lib/session";
import prisma from "@/lib/prisma";
import { registerSchema } from "./register-schemas";
import bcrypt from "bcryptjs";

export const registerAction = actionClient
  .inputSchema(registerSchema)
  .action(async ({ parsedInput: { name, email, password } }) => {
    try {
      console.log("Step 1: Starting registration for:", email);

      // Check if email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() },
      });
      console.log("Step 2: Email check complete. Exists?", !!existingUser);

      if (existingUser) {
        return {
          error: "Email already registered. Please use a different email or login.",
        };
      }

      // Hash password
      console.log("Step 3: Hashing password...");
      const hashedPassword = await bcrypt.hash(password, 10);
      console.log("Step 4: Password hashed successfully");

      // Create user
      console.log("Step 5: Creating user...");
      const user = await prisma.user.create({
        data: {
          email: email.toLowerCase().trim(),
          password: hashedPassword,
          name: name.trim(),
        },
      });
      console.log("Step 6: User created successfully. ID:", user.id);

      // Auto-login: Create session
      console.log("Step 7: Creating session...");
      const session = await getSession();
      console.log("Step 8: Session object retrieved");

      session.userId = user.id;
      session.email = user.email;
      session.name = user.name;
      session.role = user.role;
      session.isLoggedIn = true;
      console.log("Step 9: Session data set, saving...");

      await session.save();
      console.log("Step 10: Session saved successfully!");

      return {
        success: true,
        message: "Registration successful! Redirecting...",
      };
    } catch (error) {
      console.error("Registration error:", error);
      console.error("Error name:", error instanceof Error ? error.name : "Unknown");
      console.error("Error message:", error instanceof Error ? error.message : "Unknown");
      console.error("Error stack:", error instanceof Error ? error.stack : "Unknown");
      return {
        error: error instanceof Error ? error.message : "An error occurred during registration. Please try again.",
      };
    }
  });
