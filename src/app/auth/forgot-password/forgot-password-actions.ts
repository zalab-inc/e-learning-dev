"use server";

import { actionClient } from "@/lib/safe-action";
import prisma from "@/lib/prisma";
import { forgotPasswordSchema } from "./forgot-password-schemas";
import { sendPasswordResetEmail } from "@/lib/email";
import crypto from "crypto";

export const forgotPasswordAction = actionClient
  .inputSchema(forgotPasswordSchema)
  .action(async ({ parsedInput: { email } }) => {
    try {
      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() },
      });

      // For security reasons, always return success message
      // Don't reveal if email exists or not
      if (!user) {
        return {
          success: true,
          message: "If an account exists with this email, you will receive a password reset link shortly.",
        };
      }

      // Check if user is active
      if (!user.isActive) {
        return {
          success: true,
          message: "If an account exists with this email, you will receive a password reset link shortly.",
        };
      }

      // Generate secure reset token
      const resetToken = crypto.randomBytes(32).toString("hex");

      // Set token expiry to 1 hour from now
      const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

      // Save token to database
      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetToken,
          resetTokenExpiry,
        },
      });

      // Send password reset email
      const emailResult = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetToken,
      });

      if (!emailResult.success) {
        console.error("Failed to send password reset email:", emailResult.error);
        return {
          error: "Failed to send password reset email. Please try again later.",
        };
      }

      return {
        success: true,
        message: "If an account exists with this email, you will receive a password reset link shortly.",
      };
    } catch (error) {
      console.error("Forgot password error:", error);
      return {
        error: "An error occurred. Please try again later.",
      };
    }
  });
