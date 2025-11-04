# E-Learning App - Architecture Guide

## Project Overview

This is a modern e-learning web application built with **Next.js 16** (App Router), **React 19**, and **TypeScript**. The project uses a comprehensive component library powered by **Shadcn/UI** with **Radix UI** primitives and **Tailwind CSS v4** for styling.

---

## Available Scripts

All scripts are defined in `package.json`:

### Development
```bash
npm run dev
# or
pnpm dev
```
Starts the Next.js development server on `http://localhost:3000` with hot module reloading.

### Production Build
```bash
npm run build
# or
pnpm build
```
Builds the application for production, compiling TypeScript and optimizing assets.

### Production Server
```bash
npm start
# or
pnpm start
```
Runs the production build locally (must run `build` first).

### Linting
```bash
npm run lint
# or
pnpm lint
```
Runs ESLint to check code quality. Configuration uses Next.js recommended rules with TypeScript support.

---

## Project Structure

```
src/
├── app/                        # Next.js App Router directory
│   ├── layout.tsx              # Root layout with metadata and font setup
│   ├── page.tsx                # Home page component
│   └── globals.css             # Global styles with Tailwind & CSS variables
│
├── components/
│   └── ui/                     # Shadcn/UI component library (53 components)
│       ├── button.tsx          # Button with CVA variants
│       ├── button-group.tsx    # Button group with orientation support
│       ├── card.tsx            # Card with subcomponents
│       ├── accordion.tsx
│       ├── alert.tsx
│       ├── avatar.tsx
│       ├── badge.tsx
│       ├── breadcrumb.tsx
│       ├── calendar.tsx
│       ├── carousel.tsx
│       ├── checkbox.tsx
│       ├── collapsible.tsx
│       ├── command.tsx
│       ├── context-menu.tsx
│       ├── dialog.tsx
│       ├── dropdown-menu.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── popover.tsx
│       ├── radio-group.tsx
│       ├── select.tsx
│       ├── separator.tsx
│       ├── sheet.tsx
│       ├── sidebar.tsx
│       ├── table.tsx
│       ├── tabs.tsx
│       ├── textarea.tsx
│       ├── toggle.tsx
│       ├── tooltip.tsx
│       ├── slider.tsx
│       ├── progress.tsx
│       ├── scroll-area.tsx
│       ├── switch.tsx
│       ├── form.tsx
│       ├── chart.tsx
│       ├── sonner.tsx
│       ├── skeleton.tsx
│       ├── spinner.tsx
│       ├── alert-dialog.tsx
│       ├── menubar.tsx
│       ├── navigation-menu.tsx
│       ├── pagination.tsx
│       ├── hover-card.tsx
│       ├── input-otp.tsx
│       ├── input-group.tsx
│       ├── toggle-group.tsx
│       ├── field.tsx
│       ├── item.tsx
│       ├── resizable.tsx
│       ├── empty.tsx
│       ├── kbd.tsx
│       ├── aspect-ratio.tsx
│       └── drawer.tsx
│
├── hooks/
│   └── use-mobile.ts            # Custom hook for mobile detection
│
└── lib/
    └── utils.ts                # Utility function: cn() for className merging
```

---

## Key Dependencies

### Core Framework
- **next** (16.0.1) - React framework with App Router
- **react** (19.2.0) - UI library
- **react-dom** (19.2.0) - React DOM rendering

### UI Components & Styling
- **@radix-ui/** - 20+ accessibility-first component primitives
- **class-variance-authority** - Type-safe CSS class management
- **tailwindcss** (4) - Utility-first CSS framework
- **lucide-react** - SVG icon library

### Form & Validation
- **react-hook-form** (7.66.0) - Efficient form library
- **@hookform/resolvers** - Schema validation
- **zod** (4.1.12) - TypeScript schema validation

### Features
- **sonner** - Toast notifications
- **recharts** - Data visualization
- **date-fns** - Date utilities
- **next-themes** - Dark mode support
- **nextjs-toploader** - Progress bar

---

## Architecture Patterns

### 1. Component Architecture
- **UI Component Library**: All components in `src/components/ui/`
- **Shadcn/UI Pattern**: Radix UI primitives + Tailwind styling
- **Data Slot Pattern**: `data-slot="name"` for styling hooks

### 2. Styling Strategy
- **Tailwind CSS v4**: Utility-first with CSS variables
- **CSS Variables**: Theme colors in OKLch color space
- **CVA**: Type-safe variant management for components
- **cn() Utility**: Safe className merging

### 3. Type Safety
- **TypeScript Strict Mode**: Enabled
- **Prop Typing**: React.ComponentProps for all components
- **Path Aliases**: `@/*` maps to `src/*`

### 4. Form Patterns
- **React Hook Form**: Minimal re-renders
- **Zod Validation**: Runtime type checking
- **Resolver Pattern**: Form + validation integration

### 5. Responsive Design
- **Mobile Breakpoint**: 768px
- **useIsMobile Hook**: Responsive logic
- **Tailwind Responsive**: sm:, md: prefixes

### 6. Next.js Optimization
- **App Router**: File-based routing
- **React Compiler**: Enabled for auto-optimization
- **Server Components**: Default (RSC)
- **Font Optimization**: next/font with Geist
- **Image Optimization**: next/image

---

## Recent Git History

- **f09622b**: Added button group and UI component functionality
  - ButtonGroup component with horizontal/vertical orientation
  - ButtonGroupText and ButtonGroupSeparator sub-components
  
- **fb5bd66**: Initial commit from Create Next App

---

## Development Workflow

### Start Development
```bash
pnpm install
pnpm dev
# Edit src/app/page.tsx
```

### Add Components
```bash
npx shadcn-ui@latest add <component>
# Or manually create in src/components/ui/
```

### Check Code Quality
```bash
pnpm lint
```

### Theming
Modify CSS variables in `src/app/globals.css`:
- OKLch color space for perceptually uniform colors
- Dark mode: `.dark` class
- Light mode: `:root`

---

## Tech Stack Summary

| Layer | Tech |
|-------|------|
| Framework | Next.js 16, React 19, TypeScript 5 |
| Styling | Tailwind CSS v4, CSS Variables, CVA |
| Components | Shadcn/UI (Radix UI) |
| Forms | React Hook Form, Zod |
| Icons | Lucide React |
| Notifications | Sonner |
| Charts | Recharts |
| Theming | Next Themes |
| Linting | ESLint 9 |
| Package Manager | pnpm |

---

## Configuration Files

### next.config.ts
- React Compiler: Enabled for optimization

### tsconfig.json
- Target: ES2017
- Strict mode: Enabled
- Path alias: @/* -> src/*
- JSX: react-jsx (new transform)

### components.json (Shadcn/UI)
- Style: new-york
- RSC: Enabled (React Server Components)
- Tailwind CSS v4
- Icon library: lucide-react

### globals.css
- Imports Tailwind v4 and animations
- Defines theme variables in OKLch space
- Light and dark mode support
- Chart and sidebar colors
- Custom radius system

### postcss.config.mjs
- Plugin: @tailwindcss/postcss (Tailwind v4)

### eslint.config.mjs
- Next.js core web vitals
- TypeScript support
- Proper ignore patterns

---

## Component Examples

### Button Component
- Uses CVA for 6 variants: default, destructive, outline, secondary, ghost, link
- 4 size options: default, sm, lg, and icon variants
- Accessible focus states with ring colors
- SVG icon support with auto-sizing

### Card Component
- Composable sub-components: Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter
- Data slot attributes for easy styling
- Container query support on card header
- Responsive layout with automatic borders

### Button Group Component
- Supports horizontal and vertical orientations
- Automatic border and radius management
- Integrated separator support
- Full keyboard navigation

---

## Important Notes

1. **Package Manager**: Uses pnpm (see pnpm-lock.yaml)
2. **Tailwind v4**: New @import syntax, native CSS nesting support
3. **React 19**: Automatic batching, concurrent features, new JSX transform
4. **ESLint 9**: Flat config format (no eslintrc files)
5. **TypeScript 5**: Latest features and improvements

