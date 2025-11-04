import { PrismaClient, LessonType } from "@prisma/client"
import * as bcrypt from "bcryptjs"
import courseData from "../src/app/dashboard/course/data.json"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Starting database seed...")

  // Clean up existing data
  console.log("🧹 Cleaning up existing data...")
  await prisma.lessonProgress.deleteMany()
  await prisma.lesson.deleteMany()
  await prisma.section.deleteMany()
  await prisma.course.deleteMany()
  await prisma.user.deleteMany()

  // Create test users
  console.log("👤 Creating test users...")
  const hashedPassword = await bcrypt.hash("password123", 10)

  const student1 = await prisma.user.create({
    data: {
      email: "student@example.com",
      password: hashedPassword,
      name: "John Doe",
      role: "STUDENT",
    },
  })

  const student2 = await prisma.user.create({
    data: {
      email: "jane@example.com",
      password: hashedPassword,
      name: "Jane Smith",
      role: "STUDENT",
    },
  })

  const instructor = await prisma.user.create({
    data: {
      email: "instructor@example.com",
      password: hashedPassword,
      name: "Dr. Sarah Johnson",
      role: "INSTRUCTOR",
    },
  })

  console.log(`✅ Created ${3} test users`)

  // Create course with sections and lessons
  console.log("📚 Creating course data...")
  const { course } = courseData

  // YouTube video URLs for video lessons (popular web development tutorials)
  const videoUrls: Record<string, string> = {
    "lesson-1-1": "https://www.youtube.com/embed/zJSY8tbf_ys", // Web Development Intro
    "lesson-1-2": "https://www.youtube.com/embed/UB1O30fR-EE", // Dev Environment Setup
    "lesson-1-3": "https://www.youtube.com/embed/kBXQZMmiA4s", // How the Web Works
    "lesson-2-1": "https://www.youtube.com/embed/qz0aGYrrlhU", // HTML Basics
    "lesson-2-2": "https://www.youtube.com/embed/HcOc7P5BMi4", // HTML Text and Links
    "lesson-2-3": "https://www.youtube.com/embed/iX_QyjdctsQ", // HTML Lists and Tables
    "lesson-2-4": "https://www.youtube.com/embed/fNcJuPIZ2WE", // HTML Forms
    "lesson-3-1": "https://www.youtube.com/embed/OXGznpKZ_sA", // CSS Basics
    "lesson-3-2": "https://www.youtube.com/embed/Z4pCqK-V_Wo", // CSS Colors and Typography
    "lesson-3-3": "https://www.youtube.com/embed/rIO5326FgPE", // CSS Box Model
    "lesson-3-4": "https://www.youtube.com/embed/K74l26pE4YA", // CSS Flexbox
    "lesson-3-5": "https://www.youtube.com/embed/EiNiSFIPIQE", // CSS Grid
    "lesson-3-6": "https://www.youtube.com/embed/srvUrASNj0s", // Responsive Design
    "lesson-4-1": "https://www.youtube.com/embed/W6NZfCO5SIk", // JavaScript Intro
    "lesson-4-2": "https://www.youtube.com/embed/s-7C09ymzK8", // JS Control Flow
    "lesson-4-3": "https://www.youtube.com/embed/N8ap4k_1QEQ", // JS Functions
    "lesson-4-4": "https://www.youtube.com/embed/R8rmfD9Y5-c", // JS Arrays
    "lesson-4-5": "https://www.youtube.com/embed/5fb2aPlgoys", // JS DOM
    "lesson-4-6": "https://www.youtube.com/embed/XF1_MlZ5l6M", // JS Events
    "lesson-5-1": "https://www.youtube.com/embed/NCwa_xi0Uuc", // ES6+ Features
    "lesson-5-2": "https://www.youtube.com/embed/PoRJizFvM7s", // Async JavaScript
    "lesson-5-3": "https://www.youtube.com/embed/SqcY0GlETPk", // React Intro
  }

  const createdCourse = await prisma.course.create({
    data: {
      title: course.title,
      description: course.description,
      thumbnail: course.thumbnail,
      sections: {
        create: course.sections.map((section) => ({
          title: section.title,
          description: section.description,
          order: section.order,
          lessons: {
            create: section.lessons.map((lesson) => ({
              title: lesson.title,
              description: lesson.description,
              duration: lesson.duration,
              type: lesson.type.toUpperCase() as LessonType,
              videoUrl: lesson.type === "video" ? videoUrls[lesson.id] : null,
              order: lesson.order,
            })),
          },
        })),
      },
    },
    include: {
      sections: {
        include: {
          lessons: true,
        },
      },
    },
  })

  console.log(`✅ Created course: ${createdCourse.title}`)
  console.log(`   - ${createdCourse.sections.length} sections`)
  console.log(
    `   - ${createdCourse.sections.reduce((acc, s) => acc + s.lessons.length, 0)} lessons`
  )

  // Create lesson progress for student1 (mark first 2 lessons as completed)
  console.log("📊 Creating lesson progress for test users...")

  const firstSection = createdCourse.sections.find((s) => s.order === 1)
  if (firstSection) {
    const completedLessons = firstSection.lessons.slice(0, 2)

    for (const lesson of completedLessons) {
      await prisma.lessonProgress.create({
        data: {
          userId: student1.id,
          lessonId: lesson.id,
          isCompleted: true,
          completedAt: new Date(),
        },
      })
    }

    console.log(`✅ Created progress records for ${student1.name}`)
  }

  // Create some progress for student2 (mark first lesson as completed)
  if (firstSection && firstSection.lessons.length > 0) {
    await prisma.lessonProgress.create({
      data: {
        userId: student2.id,
        lessonId: firstSection.lessons[0].id,
        isCompleted: true,
        completedAt: new Date(),
      },
    })

    console.log(`✅ Created progress records for ${student2.name}`)
  }

  console.log("🎉 Database seed completed successfully!")
  console.log("\n📝 Test user credentials:")
  console.log("   Student 1: student@example.com / password123")
  console.log("   Student 2: jane@example.com / password123")
  console.log("   Instructor: instructor@example.com / password123")
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
