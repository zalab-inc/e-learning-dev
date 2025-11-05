# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

E-learning web application built with **Next.js 16** (App Router), **React 19**, **TypeScript**, and **Prisma ORM**. The project uses **Shadcn/UI** component library with **Tailwind CSS v4** and follows a server-action-based architecture for data mutations.

## Core Commands

### Development
```bash
pnpm dev              # Start dev server on http://localhost:3000
pnpm build            # Production build
pnpm start            # Run production build
pnpm lint             # ESLint code quality check
```

### Database (Prisma)
```bash
pnpm prisma:generate  # Generate Prisma Client after schema changes
pnpm prisma:push      # Push schema to database (dev)
pnpm prisma:studio    # Open Prisma Studio GUI
pnpm prisma:migrate   # Create and run migrations
pnpm prisma:seed      # Seed database with initial data
```

**Important**: After modifying `prisma/schema.prisma`, always run `prisma:generate` to update the Prisma Client types.

**Test Credentials**: After running `pnpm prisma:seed`, use these credentials to login:
- Student 1: `student@example.com` / `password123`
- Student 2: `jane@example.com` / `password123`
- Instructor: `instructor@example.com` / `password123`

## Architecture

### Database Schema (Prisma + MySQL)

The application uses a hierarchical course structure:
- **User** → LessonProgress (many-to-many through join table)
- **User** → Certificate (one-to-many)
- **Course** → Section → Lesson → LessonProgress
- **Course** → Certificate (one-to-many)

**User Model Fields**:
- Authentication: email, password (bcrypt hashed), isActive
- Password Reset: resetToken (unique), resetTokenExpiry (1-hour TTL)
- Profile: name, role, createdAt, updatedAt

**Certificate Model**: Tracks course completion certificates
- Unique constraint: one certificate per user per course
- Fields: certificateNumber (unique), issuedAt, completedAt

Key enums:
- `UserRole`: STUDENT, INSTRUCTOR, ADMIN
- `LessonType`: VIDEO, ASSIGNMENT, READING, QUIZ

See [prisma/schema.prisma](prisma/schema.prisma) for the complete schema definition.

### Authentication & Session Management

- **Session**: iron-session with encrypted cookies (`elearning_session`)
- **Password Hashing**: bcryptjs
- **Password Reset**: Token-based flow with email verification via Resend
  - Tokens: 32-byte secure random, unique, 1-hour expiry
  - Flow: forgot-password → email → reset-password → auto-login
- **Session Data**: userId, email, name, role, isLoggedIn
- **Session Helper**: `getSession()` from [src/lib/session.ts](src/lib/session.ts)

**Middleware**: [src/middleware.ts](src/middleware.ts) handles:
- Route protection (redirects unauthenticated users from `/dashboard/*` to `/auth/login`)
- Auth route guards (redirects authenticated users from `/auth/*` to `/dashboard`)
- Adds `x-pathname` header for conditional rendering
- Runs on all routes except API routes, static files, and file extensions (see matcher config)

### Server Actions Pattern

All data mutations use the **next-safe-action** library with a consistent pattern:

1. **Schema file** (`*-schemas.ts`): Zod validation schemas
2. **Action file** (`*-actions.ts`): Server actions using `actionClient`
3. **Form/Page file**: UI that consumes the action

**Example pattern**:
```typescript
// login-schemas.ts
export const loginSchema = z.object({ ... })

// login-actions.ts
"use server"
export const loginAction = actionClient
  .inputSchema(loginSchema)
  .action(async ({ parsedInput }) => { ... })

// login-form.tsx (client component)
const { executeAsync } = useAction(loginAction)
```

**Safe Action Client**: Configured in [src/lib/safe-action.ts](src/lib/safe-action.ts) with `defaultValidationErrorsShape: "flattened"`.

### Application Structure

```
src/app/
├── auth/
│   ├── login/              # Login page with login-schemas, login-actions, login-form
│   ├── register/           # Registration with same pattern
│   ├── forgot-password/    # Password reset request (email-based)
│   └── reset-password/     # Password reset form (token-based)
├── dashboard/
│   ├── layout.tsx       # Protected layout with sidebar/header
│   ├── page.tsx         # Dashboard home
│   ├── header.tsx       # Top navigation bar
│   ├── sidebar.tsx      # Main sidebar navigation
│   ├── collapsible-sidebar.tsx  # Mobile-friendly sidebar
│   ├── edit-profile/    # Profile editing feature
│   ├── change-password/ # Password change feature
│   ├── progress/        # User progress tracking
│   └── course/
│       ├── page.tsx     # Course overview
│       └── lesson/
│           ├── layout.tsx           # Lesson layout with sidebar
│           ├── lesson-sidebar.tsx   # Lesson navigation
│           └── [lessonId]/          # Dynamic lesson page
│               ├── page.tsx
│               ├── lesson-actions.ts
│               └── lesson-progress-toggle.tsx
```

**Route Structure**:
- Public: `/` (landing page)
- Auth: `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password?token=xxx`
- Protected: `/dashboard/*` (requires session)
  - `/dashboard` - Dashboard home
  - `/dashboard/certificate` - View course completion certificate
  - `/dashboard/progress` - User progress tracking
  - `/dashboard/course` - Course overview
  - `/dashboard/course/lesson/[lessonId]` - Individual lesson page
  - `/dashboard/edit-profile` - Profile editing
  - `/dashboard/change-password` - Password change

### Component Patterns

**UI Components**: 50+ Shadcn/UI components in [src/components/ui/](src/components/ui/)
- Built on Radix UI primitives
- Styled with Tailwind CSS v4
- Type-safe variants using class-variance-authority (CVA)
- Use `cn()` utility from [src/lib/utils.ts](src/lib/utils.ts) for className merging

**Data Slot Pattern**: Components use `data-slot="name"` attributes for styling hooks.

**Custom Components**:
- [src/components/youtube-player.tsx](src/components/youtube-player.tsx) - YouTube video embed
- [src/components/theme-provider.tsx](src/components/theme-provider.tsx) - Dark mode support
- [src/components/theme-toggle.tsx](src/components/theme-toggle.tsx) - Theme switcher

### Form Handling

All forms use:
- **react-hook-form** for form state management
- **Zod** schemas for validation (defined in `*-schemas.ts` files)
- **@hookform/resolvers** for schema integration
- **next-safe-action** via `useAction` hook for server action execution

**Example form pattern**:
```typescript
const form = useForm<z.infer<typeof schema>>({
  resolver: zodResolver(schema),
  defaultValues: { ... }
})

const { executeAsync } = useAction(actionName)

const onSubmit = async (values) => {
  const result = await executeAsync(values)
  // Handle result
}
```

### Styling System

- **Tailwind CSS v4**: Uses new `@import` syntax, native CSS nesting
- **Theme**: OKLch color space for perceptually uniform colors
- **Dark Mode**: `.dark` class toggles via next-themes
- **CSS Variables**: Defined in [src/app/globals.css](src/app/globals.css)
- **Responsive**: Mobile breakpoint at 768px, use `useIsMobile()` hook from [src/hooks/use-mobile.ts](src/hooks/use-mobile.ts)

### Client-Side State Persistence

**localStorage Pattern**: Used in [CollapsibleSidebar](src/app/dashboard/collapsible-sidebar.tsx) for persisting UI state across refreshes.

**Implementation pattern**:
```typescript
const [state, setState] = useState(defaultValue)
const [isHydrated, setIsHydrated] = useState(false)

// Load from localStorage on mount
useEffect(() => {
  const saved = localStorage.getItem('key')
  if (saved !== null) setState(JSON.parse(saved))
  setIsHydrated(true)
}, [])

// Save to localStorage on change
useEffect(() => {
  if (isHydrated) {
    localStorage.setItem('key', JSON.stringify(state))
  }
}, [state, isHydrated])
```

**Benefits**: Prevents SSR hydration mismatches, persists user preferences across sessions.

### Course Data Management

**Static Course Data**: Course structure is defined in [src/app/dashboard/course/data.json](src/app/dashboard/course/data.json)
- Used by the seed script to populate the database
- Contains 5 sections with 23 lessons total (Complete Web Development Bootcamp)
- Video lessons link to embedded YouTube tutorials
- Seeding maps JSON lesson IDs to actual YouTube video URLs

**Note**: The course data is static during seeding. For dynamic course management features, you would need to build admin UI for CRUD operations on courses, sections, and lessons.

### Prisma Client Singleton

[src/lib/prisma.ts](src/lib/prisma.ts) exports a singleton Prisma Client instance to prevent connection issues in development.

**Usage**:
```typescript
import prisma from "@/lib/prisma"

const user = await prisma.user.findUnique({ where: { email } })
```

### Email Service

[src/lib/email.ts](src/lib/email.ts) provides email functionality via **Resend**:
- `sendPasswordResetEmail()` - Sends password reset link with secure token
- Token-based reset links expire in 1 hour
- Professional HTML email templates

**Usage**:
```typescript
import { sendPasswordResetEmail } from "@/lib/email"

await sendPasswordResetEmail({
  to: user.email,
  name: user.name,
  resetToken: secureToken
})
```

## Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | Next.js 16, React 19, TypeScript 5 |
| Database | MySQL + Prisma ORM |
| Auth | iron-session, bcryptjs |
| Server Actions | next-safe-action |
| Forms | React Hook Form, Zod |
| Styling | Tailwind CSS v4, CVA |
| UI Components | Shadcn/UI (Radix UI primitives) |
| Icons | Lucide React |
| Notifications | Sonner (toast) |
| Charts | Recharts |
| Email | Resend |
| Package Manager | pnpm |

## Configuration

### Environment Variables
Required in `.env`:
- `DATABASE_URL` - MySQL connection string
- `SESSION_PASSWORD` - 32+ character secret for session encryption
- `RESEND_API_KEY` - Resend API key for sending emails (get from resend.com)
- `EMAIL_FROM` - Verified sender email address (e.g., "noreply@yourdomain.com")
- `NEXT_PUBLIC_APP_URL` - App URL for email links (defaults to http://localhost:3000)

### Key Config Files

- **next.config.ts** - React Compiler enabled
- **tsconfig.json** - Strict mode, `@/*` alias → `src/*`
- **components.json** - Shadcn config: new-york style, RSC enabled, Tailwind v4
- **prisma/schema.prisma** - Database schema with MySQL provider

## Development Patterns

### Adding a New Feature

1. **Define schema**: Create `feature-schemas.ts` with Zod schema
2. **Create actions**: Create `feature-actions.ts` with server actions using `actionClient`
3. **Build UI**: Create page/form component that uses `useAction` hook
4. **Database changes**: Update `schema.prisma` if needed, then run `prisma:generate` and `prisma:push`

### Adding UI Components

```bash
npx shadcn-ui@latest add <component-name>
# Or manually create in src/components/ui/
```

### Working with Sessions

```typescript
import { getSession } from "@/lib/session"

const session = await getSession()
if (session.isLoggedIn) {
  const userId = session.userId
}
```
