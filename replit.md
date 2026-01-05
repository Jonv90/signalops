# SignalOps - Traffic Intersection Management System

## Overview

SignalOps is a full-stack web application for managing and tracking traffic intersection maintenance. It enables field technicians to log maintenance activities, monitor asset health status (Green/Yellow/Red), and view trends across intersections. The system includes AI-powered error diagnosis to suggest fix actions based on error codes.

**Key Features:**
- Dashboard with KPIs and maintenance trend analytics
- Intersection management with health status tracking
- Field log creation with AI-assisted error diagnosis via OpenAI
- Data import from Excel spreadsheets

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework:** React 18 with TypeScript
- **Routing:** Wouter (lightweight React router)
- **State Management:** TanStack React Query for server state
- **UI Components:** shadcn/ui component library with Radix UI primitives
- **Styling:** Tailwind CSS with custom theme variables (CSS custom properties)
- **Charts:** Recharts for dashboard visualizations
- **Build Tool:** Vite with path aliases (@/, @shared/, @assets/)

### Backend Architecture
- **Runtime:** Node.js with Express
- **Language:** TypeScript (ESM modules)
- **API Pattern:** RESTful API with typed route definitions in shared/routes.ts
- **Development:** tsx for TypeScript execution, Vite dev server with HMR

### Data Layer
- **ORM:** Drizzle ORM with PostgreSQL dialect
- **Database:** PostgreSQL (connection via DATABASE_URL environment variable)
- **Schema Location:** shared/schema.ts (shared between client and server)
- **Migrations:** Drizzle Kit with `db:push` command

### Data Models
1. **Intersections** - Traffic intersection locations with customId, locationName, and assetHealth (Green/Yellow/Red enum)
2. **Field Logs** - Maintenance records with intersectionId, date, errorCode, and fixAction
3. **Conversations/Messages** - Chat models for AI integration features

### AI Integration
- **Provider:** OpenAI via Replit AI Integrations
- **Features:** Error diagnosis endpoint that suggests fix actions based on error codes
- **Configuration:** Uses AI_INTEGRATIONS_OPENAI_API_KEY and AI_INTEGRATIONS_OPENAI_BASE_URL environment variables
- **Utilities:** Includes batch processing, chat, and image generation modules in server/replit_integrations/

### Project Structure
```
├── client/src/          # React frontend
│   ├── components/      # UI components including shadcn/ui
│   ├── hooks/           # Custom React hooks for data fetching
│   ├── pages/           # Page components (Dashboard, Intersections, Logs)
│   └── lib/             # Utilities and query client
├── server/              # Express backend
│   ├── routes.ts        # API route handlers
│   ├── storage.ts       # Database access layer
│   └── replit_integrations/  # AI integration modules
├── shared/              # Shared code between client/server
│   ├── schema.ts        # Drizzle database schema
│   └── routes.ts        # API route definitions with Zod validation
└── migrations/          # Database migrations
```

## External Dependencies

### Database
- **PostgreSQL** - Primary data store, configured via DATABASE_URL environment variable

### AI Services
- **OpenAI API** - Used for error diagnosis feature, accessed via Replit AI Integrations proxy

### Key NPM Packages
- **drizzle-orm** / **drizzle-kit** - Database ORM and migration tooling
- **@tanstack/react-query** - Server state management
- **zod** / **drizzle-zod** - Schema validation
- **xlsx** - Excel file parsing for data import
- **date-fns** - Date formatting utilities
- **recharts** - Dashboard charts

### Build & Development
- **Vite** - Frontend build tool with HMR
- **esbuild** - Server bundling for production
- **tsx** - TypeScript execution for development