"use server";

import { actionClient } from "@/lib/safe-action";
import { getSession } from "@/lib/session";
import prisma from "@/lib/prisma";
import { loginSchema } from "./login-schemas";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

export const loginAction = actionClient
  .inputSchema(loginSchema)
  .action(async ({ parsedInput: { email, password } }) => {
    try {
      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email },
      });

      // Check if user exists and password matches
      if (!user || !await bcrypt.compare(password, user.password)) {
        return {
          error: "Invalid email or password",
        };
      }

      // Check if user is active
      if (!user.isActive) {
        return {
          error: "Your account has been deactivated. Please contact support.",
        };
      }

      // Create session
      const session = await getSession();
      session.userId = user.id;
      session.email = user.email;
      session.name = user.name;
      session.role = user.role;
      session.isLoggedIn = true;
      await session.save();

      return {
        success: true,
        message: "Login successful",
      };
    } catch (error) {
      console.error("Login error:", error);
      return {
        error: "An error occurred during login. Please try again.",
      };
    }
  });

export async function logoutAction() {
  const session = await getSession();
  session.destroy();
  redirect("/auth/login");
}
