"use server";

import { actionClient } from "@/lib/safe-action";
import { getSession } from "@/lib/session";
import prisma from "@/lib/prisma";
import { changePasswordSchema } from "./change-password-schemas";
import bcrypt from "bcryptjs";

export const changePasswordAction = actionClient
  .inputSchema(changePasswordSchema)
  .action(async ({ parsedInput: { currentPassword, newPassword } }) => {
    try {
      // Get current user session
      const session = await getSession();

      if (!session.isLoggedIn || !session.userId) {
        return {
          error: "You must be logged in to change your password",
        };
      }

      // Get current user from database
      const user = await prisma.user.findUnique({
        where: { id: session.userId },
      });

      if (!user) {
        return {
          error: "User not found",
        };
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, user.password);

      if (!isValidPassword) {
        return {
          error: "Current password is incorrect",
        };
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password in database
      await prisma.user.update({
        where: { id: session.userId },
        data: {
          password: hashedPassword,
        },
      });

      return {
        success: true,
        message: "Password changed successfully",
      };
    } catch (error) {
      console.error("Password change error:", error);
      return {
        error: "An error occurred while changing your password. Please try again.",
      };
    }
  });
