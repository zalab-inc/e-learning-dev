"use server";

import { actionClient } from "@/lib/safe-action";
import { getSession } from "@/lib/session";
import prisma from "@/lib/prisma";
import { editProfileSchema } from "./edit-profile-schemas";

export const updateProfileAction = actionClient
  .inputSchema(editProfileSchema)
  .action(async ({ parsedInput: { name, email } }) => {
    try {
      // Get current user session
      const session = await getSession();

      if (!session.isLoggedIn || !session.userId) {
        return {
          error: "You must be logged in to update your profile",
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

      // Check if email is being changed and if it's already taken
      if (email.toLowerCase().trim() !== user.email) {
        const existingUser = await prisma.user.findUnique({
          where: { email: email.toLowerCase().trim() },
        });

        if (existingUser) {
          return {
            error: "Email is already in use by another account",
          };
        }
      }

      // Update user in database
      const updatedUser = await prisma.user.update({
        where: { id: session.userId },
        data: {
          name: name.trim(),
          email: email.toLowerCase().trim(),
        },
      });

      // Update session with new data
      session.name = updatedUser.name;
      session.email = updatedUser.email;
      await session.save();

      return {
        success: true,
        message: "Profile updated successfully",
      };
    } catch (error) {
      console.error("Profile update error:", error);
      return {
        error: "An error occurred while updating your profile. Please try again.",
      };
    }
  });
