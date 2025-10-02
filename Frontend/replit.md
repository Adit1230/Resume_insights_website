# Resume Insights Analyzer

## Overview

Resume Insights Analyzer is a productivity tool that provides AI-powered analysis of PDF resumes. The application processes uploaded resumes to predict job field classifications, analyze skills, and generate personalized improvement recommendations. Built with a modern React frontend and Express backend, it uses machine learning models for resume analysis and provides a professional, utility-focused user experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client uses a **React SPA (Single Page Application)** approach with TypeScript and modern tooling:

- **Component System**: Shadcn/ui component library for consistent, professional UI components
- **Styling**: Tailwind CSS with custom design system supporting light/dark themes
- **State Management**: React Query for server state management and React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds

The application follows a **three-stage user flow**:
1. Upload stage - drag-and-drop PDF upload interface
2. Analysis stage - progress indicator showing processing steps
3. Results stage - comprehensive analysis display with job predictions, skill matching, and improvement suggestions

### Backend Architecture
The server implements a **RESTful API** using Express.js with TypeScript:

- **Runtime**: Node.js with ES modules
- **Framework**: Express.js for HTTP server and API routing
- **Development Integration**: Vite middleware for seamless development experience
- **File Processing**: Designed to integrate with Python-based ML models for PDF analysis

The backend is structured to handle resume uploads and coordinate with machine learning models that perform:
- PDF text extraction using OCR (Tesseract) and PyMuPDF
- Job field classification using trained SVM models
- Skill extraction and matching
- Formatting and improvement suggestion generation

### Data Storage
The application uses **Drizzle ORM** with PostgreSQL for structured data persistence:

- **Database**: PostgreSQL (configured for Neon serverless)
- **ORM**: Drizzle for type-safe database operations
- **Migrations**: Drizzle Kit for schema management
- **Session Storage**: Connect-pg-simple for PostgreSQL-backed sessions

Current schema includes user management with plans for storing analysis results and user history.

### Authentication & Authorization
Basic user authentication system implemented with:

- **User Schema**: Username/password authentication
- **Session Management**: Express sessions with PostgreSQL storage
- **Security**: Password hashing and secure session handling

### UI/UX Design System
Professional utility-focused design approach:

- **Design Philosophy**: Clean, trustworthy interface prioritizing functionality
- **Color Palette**: Deep navy primary colors for professionalism with comprehensive light/dark mode support
- **Typography**: Inter font family for readability
- **Component Strategy**: Consistent spacing using Tailwind units (2, 4, 6, 8) with card-based layouts for analysis results

## External Dependencies

### Core Framework Dependencies
- **React 18+**: Frontend framework with hooks and modern patterns
- **Express.js**: Backend web framework
- **TypeScript**: Type safety across the entire stack
- **Vite**: Build tool and development server

### UI and Styling
- **Tailwind CSS**: Utility-first CSS framework
- **Shadcn/ui**: Pre-built component library with Radix UI primitives
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Component variant management

### Database and ORM
- **Drizzle ORM**: Type-safe database toolkit
- **Neon Database**: Serverless PostgreSQL database
- **Connect-pg-simple**: PostgreSQL session store

### Development and Build
- **TSX**: TypeScript execution for development
- **ESBuild**: Fast JavaScript bundler for production
- **PostCSS**: CSS processing with Autoprefixer

### Machine Learning Integration
The application is designed to integrate with Python-based ML models:
- **Flask** (referenced in attached assets): Python web framework for ML model serving
- **PyMuPDF (fitz)**: PDF text extraction
- **Tesseract OCR**: Image-to-text conversion for scanned documents
- **Scikit-learn**: Machine learning models for job classification
- **Pandas/NumPy**: Data processing and analysis

### State Management and Data Fetching
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema definition

The architecture supports seamless integration between the TypeScript web application and Python ML models, providing a professional resume analysis tool with modern web technologies and proven machine learning approaches.