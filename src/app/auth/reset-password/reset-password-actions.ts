"use server";

import { actionClient } from "@/lib/safe-action";
import { getSession } from "@/lib/session";
import prisma from "@/lib/prisma";
import { resetPasswordSchema } from "./reset-password-schemas";
import bcrypt from "bcryptjs";

export const resetPasswordAction = actionClient
  .inputSchema(resetPasswordSchema)
  .action(async ({ parsedInput: { token, password } }) => {
    try {
      // Find user by reset token
      const user = await prisma.user.findUnique({
        where: { resetToken: token },
      });

      if (!user) {
        return {
          error: "Invalid or expired reset token. Please request a new password reset.",
        };
      }

      // Check if token has expired
      if (!user.resetTokenExpiry || user.resetTokenExpiry < new Date()) {
        return {
          error: "Reset token has expired. Please request a new password reset.",
        };
      }

      // Check if user is active
      if (!user.isActive) {
        return {
          error: "Your account has been deactivated. Please contact support.",
        };
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Update user password and clear reset token
      await prisma.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword,
          resetToken: null,
          resetTokenExpiry: null,
        },
      });

      // Auto-login: Create session
      const session = await getSession();
      session.userId = user.id;
      session.email = user.email;
      session.name = user.name;
      session.role = user.role;
      session.isLoggedIn = true;
      await session.save();

      return {
        success: true,
        message: "Password reset successful! Redirecting to dashboard...",
      };
    } catch (error) {
      console.error("Reset password error:", error);
      return {
        error: "An error occurred while resetting your password. Please try again.",
      };
    }
  });
