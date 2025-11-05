"use server";

import { actionClient } from "@/lib/safe-action";
import { getSession } from "@/lib/session";
import prisma from "@/lib/prisma";
import {
  generateCertificateSchema,
  verifyCertificateSchema,
} from "./certificate-schemas";
import { revalidatePath } from "next/cache";

// Helper function to generate unique certificate number
function generateCertificateNumber(): string {
  const year = new Date().getFullYear();
  const randomString = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `CERT-${year}-${randomString}`;
}

// Helper function to check if user has completed all lessons in a course
async function hasCompletedCourse(
  userId: string,
  courseId: string
): Promise<{ completed: boolean; completedAt: Date | null }> {
  // Get all lessons in the course
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      sections: {
        include: {
          lessons: true,
        },
      },
    },
  });

  if (!course) {
    return { completed: false, completedAt: null };
  }

  // Get all lesson IDs
  const lessonIds = course.sections.flatMap((section) =>
    section.lessons.map((lesson) => lesson.id)
  );

  if (lessonIds.length === 0) {
    return { completed: false, completedAt: null };
  }

  // Get user's progress for all lessons
  const progress = await prisma.lessonProgress.findMany({
    where: {
      userId,
      lessonId: { in: lessonIds },
    },
  });

  // Check if all lessons are completed
  const completedLessons = progress.filter((p) => p.isCompleted);
  const allCompleted = completedLessons.length === lessonIds.length;

  // Get the latest completion date
  const completedAt = allCompleted
    ? completedLessons.reduce((latest, current) => {
        const currentDate = current.completedAt;
        if (!currentDate) return latest;
        if (!latest) return currentDate;
        return currentDate > latest ? currentDate : latest;
      }, null as Date | null)
    : null;

  return { completed: allCompleted, completedAt };
}

export const generateCertificateAction = actionClient
  .inputSchema(generateCertificateSchema)
  .action(async ({ parsedInput: { courseId } }) => {
    const session = await getSession();

    if (!session.isLoggedIn || !session.userId) {
      return { error: "You must be logged in to generate a certificate" };
    }

    try {
      // Check if course exists
      const course = await prisma.course.findUnique({
        where: { id: courseId },
      });

      if (!course) {
        return { error: "Course not found" };
      }

      // Check if user has completed all lessons
      const { completed, completedAt } = await hasCompletedCourse(
        session.userId,
        courseId
      );

      if (!completed || !completedAt) {
        return {
          error:
            "You must complete all lessons in the course to generate a certificate",
        };
      }

      // Check if certificate already exists
      const existingCertificate = await prisma.certificate.findUnique({
        where: {
          userId_courseId: {
            userId: session.userId,
            courseId,
          },
        },
      });

      if (existingCertificate) {
        return {
          success: true,
          message: "Certificate already exists",
          certificate: existingCertificate,
        };
      }

      // Generate unique certificate number
      let certificateNumber = generateCertificateNumber();
      let attempts = 0;
      const maxAttempts = 10;

      // Ensure certificate number is unique
      while (attempts < maxAttempts) {
        const existing = await prisma.certificate.findUnique({
          where: { certificateNumber },
        });

        if (!existing) break;

        certificateNumber = generateCertificateNumber();
        attempts++;
      }

      if (attempts === maxAttempts) {
        return { error: "Failed to generate unique certificate number" };
      }

      // Create certificate
      const certificate = await prisma.certificate.create({
        data: {
          userId: session.userId,
          courseId,
          certificateNumber,
          completedAt,
        },
      });

      // Revalidate certificate page
      revalidatePath("/dashboard/certificate");
      revalidatePath("/dashboard/progress");

      return {
        success: true,
        message: "Certificate generated successfully",
        certificate,
      };
    } catch (error) {
      console.error("Error generating certificate:", error);
      return { error: "Failed to generate certificate" };
    }
  });

export const verifyCertificateAction = actionClient
  .inputSchema(verifyCertificateSchema)
  .action(async ({ parsedInput: { certificateNumber } }) => {
    try {
      const certificate = await prisma.certificate.findUnique({
        where: { certificateNumber },
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
          course: {
            select: {
              title: true,
              description: true,
            },
          },
        },
      });

      if (!certificate) {
        return {
          success: false,
          message: "Certificate not found",
        };
      }

      return {
        success: true,
        message: "Certificate is valid",
        certificate: {
          certificateNumber: certificate.certificateNumber,
          userName: certificate.user.name,
          courseTitle: certificate.course.title,
          completedAt: certificate.completedAt,
          issuedAt: certificate.issuedAt,
        },
      };
    } catch (error) {
      console.error("Error verifying certificate:", error);
      return { error: "Failed to verify certificate" };
    }
  });
