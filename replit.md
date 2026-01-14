# Namibia Karate Federation - Official Website

---

## 🔒 GOVERNANCE DOCUMENT v1.0 (BINDING)

**This section is the single source of truth for scope, behavior, and change control.**
**Final authority on scope, UX, and structural decisions rests with De Wet Moolman (DM/RDM).**

### Non-Negotiables (Must Not Break)

#### Admin & Governance
- Password-protected Admin Mode Toggle (`NKF2025!`)
- Admin can manage: Events (CRUD), Hero content, Featured athletes, Executive committee, Section backgrounds

#### Event System
- Event registration flow: dialog → form → database save
- Quick event registration from event cards
- Events navigation: Year toggle, Month toggle, Arrow navigation

#### Interaction Model (Critical)
- Hover-expand sections with click-to-lock behavior
- Mutual exclusivity across 6 lockable sections
- Hero stats overlay functionality

#### Data Integrity
- Database schema integrity must be preserved
- ID column types and relationships must not change silently

### Canonical Routes (Locked)
- `/` — Home (single-page, section-based)
- `/athlete-registration` — Athlete registration portal
- `/event-registration` — Event registration portal

### Mobile-First Requirement
- Website must be mobile-friendly (current mobile UX needs improvement)
- Hover behaviors adapted for touch (tap equivalents)
- Desktop UX must not regress from mobile improvements

### Refactor Authority Boundary
Replit may refactor internally for performance or cleanliness **only if**:
- Public behavior, UI, UX, routes, API contracts, and database schema remain identical
- Any intentional change to UI/UX/routes/schema/behavior must be explicitly approved and logged
- A quick regression check against Non-Negotiables is required before deployment

### Change Control (Mandatory)
Approval required for any change affecting:
- UI or UX behavior
- Navigation or routes
- Registration flows
- Database schema
- Auth or admin model
- Public API behavior

### Release Checklist (Before Deploying)
- [ ] Admin toggle works
- [ ] Event CRUD works
- [ ] Quick registration saves correctly
- [ ] Click-to-lock exclusivity verified
- [ ] Year/Month navigation works
- [ ] No console errors
- [ ] Mobile smoke test (home + events + registration)

### Known Issues (Acknowledged)
- Type mismatches in `featured-athletes-simple.tsx`
- Browserslist database warning (cosmetic)

---

## Overview

This project is a modern, full-stack web application for the Namibia Karate Federation (NKF). It's built as a single-page application (SPA) using React with TypeScript on the frontend and Express.js on the backend. The application serves as the official website for NKF, providing information about events, athletes, governance, and contact details. 

**Recent Updates (February 3, 2025):**
- Added comprehensive athlete and event registration portals
- Integrated PostgreSQL database with Drizzle ORM for data persistence
- Enhanced hero section with custom Namibian karate banner image
- Added karate-themed SVG images to all event cards
- Implemented full registration workflow with form validation and error handling
- Added national athlete rankings section with official WKF competition categories
- Updated governance section with real executive committee and official affiliations
- Implemented alternating color scheme: dark slate (bg-slate-900) sections alternate with light blue/gray gradients
- Unified admin management system - removed separate "Governance Admin" button, integrated all admin functionality under main admin mode with password protection
- Renamed "Event Calendar" section to "Upcoming Events"
- **Enhanced hero banner with stats overlay and social media icons**: Integrated statistics display directly into hero section (invisible card, visible text), added Facebook/Twitter/Instagram social media icons, implemented admin editing capabilities for hero content with database persistence
- **Removed separate stats section**: Consolidated stats display into hero banner overlay, updated page layout and section numbering
- **Implemented hover expand functionality for National Athletes Rankings and Featured Athletes sections** (February 6, 2025): Both sections now use the same interaction pattern as Development Programs, Executive Committee, and Official Affiliations - displaying minimal information when collapsed and full details on hover with smooth transitions

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query (React Query) for server state management
- **Build Tool**: Vite for development and building
- **Component System**: Radix UI primitives with custom styling

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Module System**: ESM (ECMAScript Modules)
- **Development**: tsx for TypeScript execution in development
- **Production Build**: esbuild for server bundling

### Data Architecture
- **Database**: PostgreSQL (via Drizzle configuration)
- **ORM**: Drizzle ORM with Zod for schema validation
- **Connection**: Neon Database serverless connection
- **Migrations**: Drizzle Kit for database migrations
- **Current Storage**: In-memory storage implementation (MemStorage) as temporary solution

## Key Components

### Frontend Components
1. **Layout Components**:
   - Navigation with smooth scrolling
   - Hero section with call-to-action buttons
   - Footer with comprehensive links

2. **Content Sections**:
   - Stats display for federation metrics
   - Events showcase with different event types
   - Athletes section with featured athletes and programs
   - Governance section with executive committee and regional information
   - Contact form with validation

3. **UI Components**: Complete shadcn/ui implementation including:
   - Form controls (Input, Textarea, Select, Button)
   - Navigation components (Dialog, Popover, Tooltip)
   - Data display (Card, Badge, Avatar, Table)
   - Feedback components (Toast, Alert)

### Backend Components
1. **Server Setup**: Express application with middleware for JSON parsing and logging
2. **Route Registration**: Modular route system with HTTP server creation
3. **Storage Interface**: Abstract storage interface with in-memory implementation
4. **Development Tools**: Vite integration for development mode

### Data Models
- **User Schema**: Basic user structure with username/password
- **Type Definitions**: Comprehensive TypeScript interfaces for:
  - Federation statistics
  - Events with different types (Competition, Training, International)
  - Athletes with achievements and disciplines
  - Executive committee members
  - Regional information
  - Contact form data

## Data Flow

1. **Static Content**: All content is currently hardcoded in components as mock data
2. **User Interactions**: 
   - Navigation uses smooth scrolling to sections
   - Contact form includes client-side validation
   - Toast notifications for user feedback
3. **API Ready**: Backend structure prepared for API endpoints with storage interface
4. **Database Ready**: Drizzle configuration set up for PostgreSQL integration

## External Dependencies

### Core Dependencies
- **UI Framework**: React ecosystem with TypeScript support
- **Styling**: Tailwind CSS with PostCSS processing
- **Database**: Drizzle ORM with Neon Database connector
- **Development**: Vite with HMR and error overlay
- **Form Handling**: React Hook Form with Hookform Resolvers

### UI Dependencies
- **Component Library**: Complete Radix UI primitive collection
- **Icons**: Lucide React for consistent iconography
- **Utilities**: clsx and tailwind-merge for conditional styling
- **Date Handling**: date-fns for date formatting

### Development Tools
- **Build Tools**: esbuild for production builds
- **TypeScript**: Full TypeScript configuration with path mapping
- **Development Server**: Replit integration with error modal and cartographer

## Deployment Strategy

### Development Mode
- Vite development server with HMR
- Express server running via tsx
- Environment variable: `NODE_ENV=development`
- Replit-specific development tools integration

### Production Build
1. **Frontend Build**: Vite builds React app to `dist/public`
2. **Backend Build**: esbuild bundles Express server to `dist/index.js`
3. **Static Serving**: Express serves built React app in production
4. **Environment**: `NODE_ENV=production`

### Database Setup
- **Configuration**: Drizzle config points to PostgreSQL via `DATABASE_URL`
- **Migrations**: Available via `npm run db:push`
- **Schema Location**: `shared/schema.ts` for cross-platform type sharing

### Key Architectural Decisions

1. **Monorepo Structure**: Single repository with shared types between client and server
2. **TypeScript Throughout**: Full TypeScript implementation for type safety
3. **Component-First Design**: Modular, reusable component architecture
4. **Mock Data Strategy**: Hardcoded data allowing for easy backend integration later
5. **Modern Tooling**: Vite for fast development, esbuild for efficient production builds
6. **Database Abstraction**: Storage interface allows for easy database implementation switching
7. **Environment Flexibility**: Configuration supports both development and production deployments

The application is designed as a professional showcase website with the foundation for dynamic content management through the prepared backend infrastructure.