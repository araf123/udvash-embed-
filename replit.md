# StudyHub - Educational Video Management System

## Overview
StudyHub is a full-stack web application designed for organizing and managing educational video collections. The system allows users to upload text files containing YouTube video links and automatically parses them into structured categories, subjects, and chapters. It supports two main learning categories: Master Classes (intensive learning modules) and Marathon Classes (extended study sessions).

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client uses a modern React-based architecture with TypeScript:

- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: TailwindCSS with shadcn/ui component library for consistent design
- **State Management**: TanStack Query (React Query) for server state management
- **Build Tool**: Vite for fast development and optimized builds
- **Component Structure**: Component composition pattern with reusable UI components

**Design Decisions**: 
- Chose Vite over Create React App for faster build times and better development experience
- Selected TanStack Query to handle server state, caching, and synchronization
- Used shadcn/ui for consistent, accessible UI components with customizable theming

### Backend Architecture
The server follows a REST API pattern with Express.js:

- **Framework**: Express.js with TypeScript
- **Database Layer**: Drizzle ORM for type-safe database operations
- **File Processing**: Multer for handling file uploads with text parsing capabilities
- **Session Management**: Express sessions with PostgreSQL store
- **API Design**: RESTful endpoints with JSON responses

**Design Decisions**:
- Chose Express.js for its simplicity and extensive ecosystem
- Used Drizzle ORM for better TypeScript integration compared to traditional ORMs
- Implemented repository pattern through storage layer for better separation of concerns

### Data Storage Solutions
The application uses Neon serverless PostgreSQL as the primary database:

- **Database**: Neon serverless PostgreSQL with WebSocket connections
- **Schema Design**: Hierarchical structure (Categories → Subjects → Chapters → Videos)
- **ORM**: Drizzle ORM with Zod schema validation
- **Migrations**: Drizzle Kit for database migrations and schema management
- **Connection**: Uses @neondatabase/serverless with WebSocket support

**Schema Structure**:
- Categories (master/marathon learning types)
- Subjects (Physics, Chemistry, Mathematics, etc.)
- Chapters (organized by subject)
- Videos (YouTube content with metadata)
- Uploaded Files (tracking file processing)

### Authentication and Authorization
Currently uses basic session-based authentication:

- **Session Store**: PostgreSQL-backed sessions via connect-pg-simple
- **User Management**: Basic user creation and authentication
- **Security**: Password hashing and session management

**Note**: The current implementation focuses on content management rather than complex user roles.

### File Processing Pipeline
Custom text file parser for educational content:

- **Upload Handling**: Multer with memory storage for .txt files only
- **Content Parsing**: Custom parser that extracts YouTube URLs and organizes them by subject/chapter
- **YouTube Integration**: Automatic video ID extraction and metadata retrieval
- **Bulk Operations**: Efficient batch insertion for large content sets

**Processing Flow**:
1. User uploads .txt file with structured content
2. Parser identifies subjects, chapters, and YouTube URLs
3. System extracts YouTube video IDs and fetches metadata
4. Content is bulk-inserted into database with proper relationships
5. UI automatically updates to show new content structure

## External Dependencies

### Core Runtime Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless connection
- **drizzle-orm**: Type-safe database ORM
- **express**: Web application framework
- **@tanstack/react-query**: Server state management
- **wouter**: Lightweight React router

### UI and Styling
- **@radix-ui/***: Accessible component primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe component variants
- **lucide-react**: Icon library

### Development and Build Tools
- **vite**: Build tool and development server
- **typescript**: Type checking and compilation
- **drizzle-kit**: Database migrations and introspection
- **tsx**: TypeScript execution for development

### File Processing
- **multer**: File upload handling
- **react-dropzone**: Drag-and-drop file upload UI

### Database and Session Management
- **connect-pg-simple**: PostgreSQL session store
- **ws**: WebSocket support for Neon database connections

**Integration Notes**:
- YouTube API integration available but optional (graceful fallback)
- Neon database provides serverless PostgreSQL with connection pooling
- All external services are configured via environment variables