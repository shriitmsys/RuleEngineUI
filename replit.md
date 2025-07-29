# Dynamic Rule Engine

## Overview

This is a full-stack TypeScript application that provides a dynamic rule engine with a drag-and-drop interface for building and managing business rules. The application consists of a React frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration using Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (July 29, 2025)

### Complete Rule Management System
- **Rules Management Screen**: Main dashboard displaying existing rules with user group assignments
- **Rule Builder Modal**: Comprehensive popup with tabbed interface for creating/editing rules
- **User Group Assignment**: Default "All" with options for specific groups (Admins, Managers, Team Leads, Individual)
- **Advanced Rule Builder**: Full operator categories, database columns, points/multipliers, badges
- **Sample Data**: Pre-loaded with example rules showing different configurations and user assignments

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom configuration for monorepo structure

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **API Pattern**: RESTful API with centralized route registration
- **Validation**: Zod schemas shared between frontend and backend
- **Development**: Hot reload with Vite integration

## Key Components

### Database Schema (shared/schema.ts)
- **Users**: Authentication with username/password
- **Rules**: Core rule entities with conditions, actions, and expressions
- **Operators**: Available operators categorized by type (comparison, logical, arithmetic, etc.)
- **Database Columns**: Metadata about available database columns for rule building

### Frontend Components
- **Rule Builder Form**: Main interface for creating and editing rules
- **Condition Builder**: Drag-and-drop interface for building rule conditions
- **Database Columns Sidebar**: Draggable list of available database fields
- **Operators Sidebar**: Categorized list of available operators
- **Test Results Modal**: Interface for viewing rule test results

### Backend Services
- **Storage Layer**: Abstracted storage interface with in-memory implementation
- **Route Handlers**: RESTful endpoints for rules, operators, and database columns
- **Validation**: Server-side validation using shared Zod schemas

## Data Flow

1. **Rule Creation**: Users drag database columns and operators to build conditions
2. **Validation**: Client-side validation with React Hook Form and Zod
3. **API Communication**: TanStack Query manages server state and caching
4. **Persistence**: Rules stored in PostgreSQL with JSON fields for complex data
5. **Testing**: Built-in rule testing with results visualization

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL connection for serverless environments
- **drizzle-orm**: Type-safe database queries and migrations
- **@tanstack/react-query**: Server state management
- **react-hook-form**: Form state management
- **@radix-ui/***: Headless UI components
- **tailwindcss**: Utility-first CSS framework
- **zod**: Schema validation

### Development Dependencies
- **@replit/vite-plugin-***: Replit-specific development tools
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Fast JavaScript bundler for production builds

## Deployment Strategy

### Development
- Uses Vite dev server with Express middleware integration
- Hot module replacement for both frontend and backend
- TypeScript compilation on-the-fly with tsx

### Production Build
1. Frontend built with Vite to `dist/public`
2. Backend bundled with esbuild to `dist/index.js`
3. Single Node.js process serves both static files and API

### Database
- Drizzle migrations in `./migrations` directory
- Environment variable `DATABASE_URL` required for database connection
- Push-based schema updates with `npm run db:push`

### Architecture Decisions

**Monorepo Structure**: Chosen to share TypeScript types and Zod schemas between frontend and backend, reducing duplication and ensuring type safety across the stack.

**Drizzle ORM**: Selected for type safety and excellent TypeScript integration, with support for PostgreSQL-specific features like JSONB columns for complex rule data.

**In-Memory Storage Fallback**: Implemented to allow development without immediate database setup, with easy migration path to full PostgreSQL integration.

**Drag-and-Drop Interface**: Provides intuitive rule building experience, allowing users to visually construct complex business logic without writing code.

**shadcn/ui Components**: Offers consistent, accessible UI components with customizable theming and excellent TypeScript support.