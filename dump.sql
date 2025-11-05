-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               8.0.30 - MySQL Community Server - GPL
-- Server OS:                    Win64
-- HeidiSQL Version:             12.11.0.7065
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

-- Dumping structure for table elearning123.certificate
CREATE TABLE IF NOT EXISTS `certificate` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `courseId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `certificateNumber` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `issuedAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `completedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Certificate_certificateNumber_key` (`certificateNumber`),
  UNIQUE KEY `Certificate_userId_courseId_key` (`userId`,`courseId`),
  KEY `Certificate_userId_idx` (`userId`),
  KEY `Certificate_courseId_idx` (`courseId`),
  KEY `Certificate_certificateNumber_idx` (`certificateNumber`),
  CONSTRAINT `Certificate_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `course` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `Certificate_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table elearning123.certificate: ~0 rows (approximately)

-- Dumping structure for table elearning123.course
CREATE TABLE IF NOT EXISTS `course` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `thumbnail` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Course_title_idx` (`title`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table elearning123.course: ~1 rows (approximately)
INSERT INTO `course` (`id`, `title`, `description`, `thumbnail`, `createdAt`, `updatedAt`) VALUES
	('cmhl50bex0003w0y0c6jbucs9', 'Complete Web Development Bootcamp', 'Master web development from basics to advanced topics. Build real-world projects and become a professional developer.', '/course-thumbnail.jpg', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393');

-- Dumping structure for table elearning123.lesson
CREATE TABLE IF NOT EXISTS `lesson` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `duration` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('VIDEO','ASSIGNMENT','READING','QUIZ') COLLATE utf8mb4_unicode_ci NOT NULL,
  `order` int NOT NULL,
  `sectionId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `videoUrl` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `Lesson_sectionId_idx` (`sectionId`),
  KEY `Lesson_order_idx` (`order`),
  CONSTRAINT `Lesson_sectionId_fkey` FOREIGN KEY (`sectionId`) REFERENCES `section` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table elearning123.lesson: ~25 rows (approximately)
INSERT INTO `lesson` (`id`, `title`, `description`, `duration`, `type`, `order`, `sectionId`, `createdAt`, `updatedAt`, `videoUrl`) VALUES
	('cmhl50bex0005w0y0mf3fyh27', 'Welcome to the Course', 'Course overview and what you\'ll learn', '5:30', 'VIDEO', 1, 'cmhl50bex0004w0y0n9pm9y2a', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/zJSY8tbf_ys'),
	('cmhl50bex0006w0y0d8pg7fj0', 'Setting Up Your Development Environment', 'Install necessary tools and software', '12:45', 'VIDEO', 2, 'cmhl50bex0004w0y0n9pm9y2a', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/UB1O30fR-EE'),
	('cmhl50bex0007w0y02u0fxgfh', 'How the Web Works', 'Understanding clients, servers, and HTTP', '15:20', 'VIDEO', 3, 'cmhl50bex0004w0y0n9pm9y2a', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/kBXQZMmiA4s'),
	('cmhl50bex0009w0y0li0jhe3x', 'HTML Basics and Structure', 'Understanding HTML tags and document structure', '18:30', 'VIDEO', 1, 'cmhl50bex0008w0y0h2lda33p', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/qz0aGYrrlhU'),
	('cmhl50bex000aw0y08sem9x9t', 'Working with Text and Links', 'Headings, paragraphs, and anchor tags', '14:15', 'VIDEO', 2, 'cmhl50bex0008w0y0h2lda33p', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/HcOc7P5BMi4'),
	('cmhl50bex000bw0y0do4hzr5b', 'Lists and Tables', 'Creating organized data structures', '16:40', 'VIDEO', 3, 'cmhl50bex0008w0y0h2lda33p', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/iX_QyjdctsQ'),
	('cmhl50bex000cw0y0p3hpe0zw', 'Forms and Input Elements', 'Building interactive forms', '22:10', 'VIDEO', 4, 'cmhl50bex0008w0y0h2lda33p', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/fNcJuPIZ2WE'),
	('cmhl50bex000dw0y0nejlcg3d', 'HTML Project: Portfolio Page', 'Build your first HTML page', '30:00', 'ASSIGNMENT', 5, 'cmhl50bex0008w0y0h2lda33p', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', NULL),
	('cmhl50bey000fw0y071ktzpos', 'CSS Basics and Selectors', 'Introduction to CSS syntax and selectors', '17:25', 'VIDEO', 1, 'cmhl50bey000ew0y08ekgzcxz', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/OXGznpKZ_sA'),
	('cmhl50bey000gw0y0w4p06m6m', 'Colors, Backgrounds, and Typography', 'Styling text and backgrounds', '20:30', 'VIDEO', 2, 'cmhl50bey000ew0y08ekgzcxz', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/Z4pCqK-V_Wo'),
	('cmhl50bey000hw0y0078dsfej', 'The Box Model', 'Understanding margins, padding, and borders', '19:15', 'VIDEO', 3, 'cmhl50bey000ew0y08ekgzcxz', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/rIO5326FgPE'),
	('cmhl50bey000iw0y03tb2ruc1', 'Flexbox Layout', 'Modern layout with Flexbox', '25:40', 'VIDEO', 4, 'cmhl50bey000ew0y08ekgzcxz', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/K74l26pE4YA'),
	('cmhl50bey000jw0y0zwm079bw', 'CSS Grid Layout', 'Creating complex layouts with Grid', '28:20', 'VIDEO', 5, 'cmhl50bey000ew0y08ekgzcxz', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/EiNiSFIPIQE'),
	('cmhl50bey000kw0y0g9a8c6e1', 'Responsive Design', 'Making websites work on all devices', '23:50', 'VIDEO', 6, 'cmhl50bey000ew0y08ekgzcxz', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/srvUrASNj0s'),
	('cmhl50bey000mw0y0dlveiyta', 'JavaScript Introduction', 'Variables, data types, and operators', '21:30', 'VIDEO', 1, 'cmhl50bey000lw0y0czk8u8rg', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/W6NZfCO5SIk'),
	('cmhl50bey000nw0y0qq8lmkxl', 'Control Flow and Loops', 'If statements, switch, and loops', '24:15', 'VIDEO', 2, 'cmhl50bey000lw0y0czk8u8rg', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/s-7C09ymzK8'),
	('cmhl50bey000ow0y0no2z1yjt', 'Functions and Scope', 'Writing reusable code', '26:40', 'VIDEO', 3, 'cmhl50bey000lw0y0czk8u8rg', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/N8ap4k_1QEQ'),
	('cmhl50bey000pw0y031jp463y', 'Working with Arrays', 'Array methods and iteration', '22:55', 'VIDEO', 4, 'cmhl50bey000lw0y0czk8u8rg', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/R8rmfD9Y5-c'),
	('cmhl50bey000qw0y069pvvwd6', 'Objects and DOM Manipulation', 'Interacting with HTML elements', '29:30', 'VIDEO', 5, 'cmhl50bey000lw0y0czk8u8rg', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/5fb2aPlgoys'),
	('cmhl50bey000rw0y04mgopnwf', 'Events and Event Listeners', 'Handling user interactions', '20:45', 'VIDEO', 6, 'cmhl50bey000lw0y0czk8u8rg', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/XF1_MlZ5l6M'),
	('cmhl50bey000sw0y0hdpsb0ua', 'JavaScript Project: Interactive Game', 'Build a browser-based game', '45:00', 'ASSIGNMENT', 7, 'cmhl50bey000lw0y0czk8u8rg', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', NULL),
	('cmhl50bey000uw0y0v4gs2kv5', 'ES6+ Features', 'Modern JavaScript syntax', '27:20', 'VIDEO', 1, 'cmhl50bey000tw0y09qnrjcpi', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/NCwa_xi0Uuc'),
	('cmhl50bey000vw0y0rzmbjzex', 'Asynchronous JavaScript', 'Promises, async/await, and APIs', '32:15', 'VIDEO', 2, 'cmhl50bey000tw0y09qnrjcpi', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/PoRJizFvM7s'),
	('cmhl50bey000ww0y07i0bfibe', 'Introduction to React', 'Building UIs with React', '35:40', 'VIDEO', 3, 'cmhl50bey000tw0y09qnrjcpi', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', 'https://www.youtube.com/embed/SqcY0GlETPk'),
	('cmhl50bey000xw0y0s3m803s4', 'Final Project: Full Stack Application', 'Build a complete web application', '120:00', 'ASSIGNMENT', 4, 'cmhl50bey000tw0y09qnrjcpi', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393', NULL);

-- Dumping structure for table elearning123.lessonprogress
CREATE TABLE IF NOT EXISTS `lessonprogress` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lessonId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `isCompleted` tinyint(1) NOT NULL DEFAULT '0',
  `completedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `LessonProgress_userId_lessonId_key` (`userId`,`lessonId`),
  KEY `LessonProgress_userId_idx` (`userId`),
  KEY `LessonProgress_lessonId_idx` (`lessonId`),
  CONSTRAINT `LessonProgress_lessonId_fkey` FOREIGN KEY (`lessonId`) REFERENCES `lesson` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `LessonProgress_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table elearning123.lessonprogress: ~14 rows (approximately)
INSERT INTO `lessonprogress` (`id`, `userId`, `lessonId`, `isCompleted`, `completedAt`, `createdAt`, `updatedAt`) VALUES
	('cmhl50bf9000zw0y07u8lrb7l', 'cmhl50beo0000w0y03by0zkld', 'cmhl50bex0005w0y0mf3fyh27', 1, '2025-11-04 22:25:12.404', '2025-11-04 22:25:12.406', '2025-11-04 22:25:12.406'),
	('cmhl50bfc0011w0y0gjd5hifm', 'cmhl50beo0000w0y03by0zkld', 'cmhl50bex0006w0y0d8pg7fj0', 1, '2025-11-04 22:25:12.407', '2025-11-04 22:25:12.408', '2025-11-04 22:25:12.408'),
	('cmhl50bff0013w0y06hcehfcd', 'cmhl50ber0001w0y0zjxjv02a', 'cmhl50bex0005w0y0mf3fyh27', 1, '2025-11-04 22:25:12.410', '2025-11-04 22:25:12.411', '2025-11-04 22:25:12.411'),
	('cmhl588y30002w0s0p98cjge6', 'cmhl57zw70000w0s0dfx2mu52', 'cmhl50bex0005w0y0mf3fyh27', 1, '2025-11-05 02:01:32.003', '2025-11-04 22:31:22.443', '2025-11-05 02:01:32.008'),
	('cmhl58ikk0004w0s02t2wi7ar', 'cmhl57zw70000w0s0dfx2mu52', 'cmhl50bex0006w0y0d8pg7fj0', 1, '2025-11-04 22:32:31.305', '2025-11-04 22:31:34.916', '2025-11-04 22:32:31.306'),
	('cmhl590ke0006w0s0ufvhvi1k', 'cmhl57zw70000w0s0dfx2mu52', 'cmhl50bex0007w0y02u0fxgfh', 0, NULL, '2025-11-04 22:31:58.238', '2025-11-05 02:01:59.210'),
	('cmhl59ew90008w0s0102m20wg', 'cmhl57zw70000w0s0dfx2mu52', 'cmhl50bey000xw0y0s3m803s4', 1, '2025-11-04 22:32:16.809', '2025-11-04 22:32:16.810', '2025-11-04 22:32:16.810'),
	('cmhl5mmdn000aw0s0cur31pkq', 'cmhl57zw70000w0s0dfx2mu52', 'cmhl50bey000fw0y071ktzpos', 1, '2025-11-04 22:42:33.034', '2025-11-04 22:42:33.035', '2025-11-04 22:42:33.035'),
	('cmhl5rwjr000cw0s086yjo6zm', 'cmhl57zw70000w0s0dfx2mu52', 'cmhl50bey000gw0y0w4p06m6m', 1, '2025-11-04 22:46:39.493', '2025-11-04 22:46:39.495', '2025-11-04 22:46:39.495'),
	('cmhl5xz25000ew0s0a01eqvta', 'cmhl57zw70000w0s0dfx2mu52', 'cmhl50bex000dw0y0nejlcg3d', 1, '2025-11-04 22:51:22.684', '2025-11-04 22:51:22.685', '2025-11-04 22:51:22.685'),
	('cmhlagvxp0001w04c4pv1i7g4', 'cmhl57zw70000w0s0dfx2mu52', 'cmhl50bex0009w0y0li0jhe3x', 1, '2025-11-05 01:17:13.891', '2025-11-05 00:58:03.566', '2025-11-05 01:17:13.896'),
	('cmhlb5sui0001w0vgc9wawap9', 'cmhl57zw70000w0s0dfx2mu52', 'cmhl50bex000aw0y08sem9x9t', 0, NULL, '2025-11-05 01:17:25.963', '2025-11-05 01:41:15.363'),
	('cmhlbk9su0003w0vgihubgcq8', 'cmhl57zw70000w0s0dfx2mu52', 'cmhl50bey000iw0y03tb2ruc1', 0, NULL, '2025-11-05 01:28:41.118', '2025-11-05 01:28:47.213'),
	('cmhlbwsld0005w0vgd013b33x', 'cmhl57zw70000w0s0dfx2mu52', 'cmhl50bey000rw0y04mgopnwf', 0, NULL, '2025-11-05 01:38:25.345', '2025-11-05 01:38:28.875');

-- Dumping structure for table elearning123.section
CREATE TABLE IF NOT EXISTS `section` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `order` int NOT NULL,
  `courseId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Section_courseId_idx` (`courseId`),
  KEY `Section_order_idx` (`order`),
  CONSTRAINT `Section_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `course` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table elearning123.section: ~5 rows (approximately)
INSERT INTO `section` (`id`, `title`, `description`, `order`, `courseId`, `createdAt`, `updatedAt`) VALUES
	('cmhl50bex0004w0y0n9pm9y2a', 'Introduction to Web Development', 'Get started with the fundamentals of web development', 1, 'cmhl50bex0003w0y0c6jbucs9', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393'),
	('cmhl50bex0008w0y0h2lda33p', 'HTML Fundamentals', 'Learn the building blocks of web pages', 2, 'cmhl50bex0003w0y0c6jbucs9', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393'),
	('cmhl50bey000ew0y08ekgzcxz', 'CSS Styling', 'Make your websites beautiful with CSS', 3, 'cmhl50bex0003w0y0c6jbucs9', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393'),
	('cmhl50bey000lw0y0czk8u8rg', 'JavaScript Programming', 'Add interactivity to your websites', 4, 'cmhl50bex0003w0y0c6jbucs9', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393'),
	('cmhl50bey000tw0y09qnrjcpi', 'Advanced Topics', 'Modern web development techniques', 5, 'cmhl50bex0003w0y0c6jbucs9', '2025-11-04 22:25:12.393', '2025-11-04 22:25:12.393');

-- Dumping structure for table elearning123.user
CREATE TABLE IF NOT EXISTS `user` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `password` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('STUDENT','INSTRUCTOR','ADMIN') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'STUDENT',
  `resetToken` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `resetTokenExpiry` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_email_key` (`email`),
  UNIQUE KEY `User_resetToken_key` (`resetToken`),
  KEY `User_email_idx` (`email`),
  KEY `User_resetToken_idx` (`resetToken`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table elearning123.user: ~4 rows (approximately)
INSERT INTO `user` (`id`, `email`, `name`, `createdAt`, `updatedAt`, `isActive`, `password`, `role`, `resetToken`, `resetTokenExpiry`) VALUES
	('cmhl50beo0000w0y03by0zkld', 'student@example.com', 'John Doe', '2025-11-04 22:25:12.384', '2025-11-04 22:25:12.384', 1, '$2b$10$lUxFbPzzBT2wlZHIN.sHU.AtOChqmQYXOXiZuz64zOz6UnfhV6kG6', 'STUDENT', NULL, NULL),
	('cmhl50ber0001w0y0zjxjv02a', 'jane@example.com', 'Jane Smith', '2025-11-04 22:25:12.387', '2025-11-04 22:25:12.387', 1, '$2b$10$lUxFbPzzBT2wlZHIN.sHU.AtOChqmQYXOXiZuz64zOz6UnfhV6kG6', 'STUDENT', NULL, NULL),
	('cmhl50bet0002w0y0in4lyu74', 'instructor@example.com', 'Dr. Sarah Johnson', '2025-11-04 22:25:12.390', '2025-11-04 22:25:12.390', 1, '$2b$10$lUxFbPzzBT2wlZHIN.sHU.AtOChqmQYXOXiZuz64zOz6UnfhV6kG6', 'INSTRUCTOR', NULL, NULL),
	('cmhl57zw70000w0s0dfx2mu52', 'zalabinc@gmail.com', 'Mohamad Desi Arianto', '2025-11-04 22:31:10.712', '2025-11-05 02:15:07.416', 1, '$2b$10$am/zZp3NYU5fxt7GBZ53oO6GFCzMdYxnDnN0ZR2Iik15GLKVjyFnS', 'STUDENT', NULL, NULL);

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
