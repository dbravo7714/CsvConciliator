# DataRecon Pro - Architecture Overview

## Overview

DataRecon Pro is a full-stack data reconciliation application built with a modern tech stack. The application allows users to upload CSV files, configure table structures, and perform data reconciliation operations with comprehensive reporting capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Technology Stack
- **Frontend**: React 18 with TypeScript, Vite for build tooling
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **UI Components**: Radix UI with Tailwind CSS (shadcn/ui)
- **State Management**: TanStack Query for server state
- **File Handling**: Multer for CSV uploads
- **Routing**: Wouter for client-side routing

### Architectural Pattern
The application follows a **monorepo structure** with clear separation between client, server, and shared code:
- `/client` - React frontend application
- `/server` - Express.js backend API
- `/shared` - Shared TypeScript schemas and types

## Key Components

### Frontend Architecture
- **Component-based architecture** using React functional components
- **UI component library** built on Radix UI primitives with consistent styling
- **Type-safe data fetching** using TanStack Query with custom query functions
- **Responsive design** with Tailwind CSS and mobile-first approach
- **Page-based routing** with dedicated pages for each major feature
- **VAS_NEGOCIO Module**: Specialized submenu system with six entity management pages

### Backend Architecture
- **RESTful API design** with Express.js routes
- **Type-safe database operations** using Drizzle ORM
- **In-memory storage implementation** (MemStorage class) for development/testing
- **File upload handling** with validation and processing capabilities
- **Structured error handling** and logging middleware
- **VAS_NEGOCIO API endpoints**: Complete CRUD operations for all six entities

### Database Schema
The application now uses nine main entities organized around the VAS_NEGOCIO system:

**Core System Entities:**
- **Files**: Metadata for uploaded CSV files with processing status
- **Reconciliations**: Processing records linking files to configurations
- **Activities**: Audit trail for system operations

**VAS_NEGOCIO Entities:**
- **Integradores**: Business integrators with commercial names, ESME types (comercial/bancario), and active status
- **Servicios**: Available services (initially SMS and PORTAL) with descriptions
- **Subservicios**: Sub-services linked to parent services
- **ShortCode**: Short codes assigned to integrators
- **ContentId**: Content identifiers linked to short codes
- **TipoSms**: SMS message types for categorization

**Relational Tables:**
- **IntegradorServicio**: Many-to-many relationship between integrators and services
- **IntegradorSubservicio**: Many-to-many relationship between integrators and sub-services

## Data Flow

### File Upload Process
1. User uploads CSV file through drag-and-drop interface
2. Multer middleware processes and stores file
3. File metadata saved to database with "uploaded" status
4. Background processing validates and analyzes file structure
5. File status updated to "processed" or "error"

### VAS_NEGOCIO Entity Management
1. **Integrator Management**: Users create business integrators with commercial names and ESME classification
2. **Service Assignment**: Drag-and-drop interface allows assigning services to integrators
3. **Hierarchical Structure**: Subservices are created under parent services
4. **Code Management**: Short codes and content IDs are assigned to integrators
5. **SMS Classification**: Different SMS types can be categorized for business rules
6. **Active/Inactive Status**: All entities use status toggle instead of delete operations

### Reconciliation Process
1. User selects a processed file and system configuration
2. System creates reconciliation record with "pending" status
3. Background process matches file data against VAS_NEGOCIO structure
4. Results stored with detailed success/error metrics
5. Status updated to "completed" or "error"

### Relationship Management
1. **Integrator-Service Relations**: Many-to-many relationships managed through dedicated endpoints
2. **Drag-and-Drop Interface**: Visual assignment of services and subservices to integrators
3. **Hierarchical Dependencies**: Subservices automatically inherit parent service relationships

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL connection for Neon database
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI component primitives
- **multer**: File upload handling
- **wouter**: Lightweight React router

### Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across the entire stack
- **Tailwind CSS**: Utility-first CSS framework
- **ESBuild**: Fast JavaScript bundler for production

## Recent Changes (January 2025)

### VAS_NEGOCIO System Implementation
- **Complete schema redesign**: Replaced table configuration system with specialized VAS_NEGOCIO entities
- **Six entity types**: Integradores, Servicios, Subservicios, ShortCode, ContentId, TipoSMS
- **Navigation update**: Replaced "Configurar Tablas" with expandable VAS_NEGOCIO submenu
- **CRUD interfaces**: Full create, read, update operations with active/inactive status management
- **Default data initialization**: SMS and PORTAL services pre-loaded in system
- **Relational capabilities**: Support for integrator-service and integrator-subservice many-to-many relationships

## Deployment Strategy

### Build Process
- **Development**: Vite dev server with HMR for frontend, tsx for backend
- **Production**: Vite builds static assets, ESBuild bundles server code
- **Type Checking**: Shared TypeScript configuration across all packages

### Environment Configuration
- **Database**: Uses DATABASE_URL environment variable for PostgreSQL connection
- **File Storage**: Local filesystem storage with configurable upload directory
- **Asset Serving**: Static file serving in production, Vite middleware in development

### Production Considerations
- **Database migrations**: Drizzle Kit for schema management
- **File uploads**: 10MB size limit with CSV validation
- **Error handling**: Comprehensive error boundaries and API error responses
- **Performance**: Query caching with TanStack Query, optimistic updates
- **VAS_NEGOCIO scaling**: In-memory storage with initialization for development, ready for database migration