# MissionFix - Machine Issue Reporting & Worker Assignment Platform

## Overview

MissionFix is a full-stack MERN-style web application where company users can upload photos of broken machine parts, describe issues, and assign workers to repair them. Workers can accept or reject tasks. The platform supports three user roles: Company, Worker, and Admin.

The application uses a monorepo structure with a React frontend (Vite + TypeScript), Express backend, PostgreSQL database with Drizzle ORM, and shadcn/ui component library.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with hot module replacement
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with CSS variables for theming
- **Component Library**: shadcn/ui (Radix UI primitives)
- **Forms**: React Hook Form with Zod validation
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Authentication**: Passport.js with Local Strategy, cookie-based sessions
- **Session Storage**: PostgreSQL via connect-pg-simple
- **API Pattern**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas for type-safe request/response validation
- **Database ORM**: Drizzle ORM with PostgreSQL dialect

### Data Storage
- **Database**: PostgreSQL (required via DATABASE_URL environment variable)
- **Schema Location**: `shared/schema.ts` - defines all tables using Drizzle's pgTable
- **Migrations**: Generated to `./migrations` directory via `drizzle-kit push`
- **Key Tables**: users, missions, missionApplications, reviews, reports, messages, portfolios

### Authentication Flow
- Cookie-based sessions with 30-day expiry
- Plain text passwords (MVP mode - noted in code)
- Session stored in PostgreSQL table (auto-created)
- Frontend uses `credentials: "include"` for all API requests

### Key Design Patterns
- **Shared Types**: Schema and route definitions in `shared/` folder used by both client and server
- **Storage Interface**: `IStorage` interface in `server/storage.ts` abstracts database operations
- **Protected Routes**: Role-based access control with company, worker, and admin roles
- **Theming**: Light/dark mode support via ThemeProvider context

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Schema management and query builder
- **connect-pg-simple**: Session storage in PostgreSQL

### UI Libraries
- **Radix UI**: Headless UI primitives (dialog, dropdown, tabs, etc.)
- **Recharts**: Admin dashboard analytics charts
- **Lucide React**: Icon library
- **Embla Carousel**: Carousel component
- **Vaul**: Drawer component

### Form & Validation
- **React Hook Form**: Form state management
- **Zod**: Schema validation (shared between client and server)
- **@hookform/resolvers**: Zod integration with React Hook Form

### Development Tools
- **Vite**: Frontend build and dev server
- **esbuild**: Server bundling for production
- **TSX**: TypeScript execution for development

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Session encryption key (defaults to "secret" in development)