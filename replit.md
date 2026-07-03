# Oceans VC Website

## Overview
Oceans is India's most curated invite-only community of VC/PE professionals. This is a modern, Accel-like VC website with a reports library, admin panel, and community features.

## Architecture
- **Frontend**: React + TypeScript + Tailwind CSS + shadcn/ui + wouter (routing) + TanStack Query
- **Backend**: Express.js + PostgreSQL (Neon) + Drizzle ORM
- **Styling**: Inter font, warm cream background (HSL 40 33% 97%), deep indigo/blue accent, minimal VC aesthetic
- **AI (optional)**: OpenAI integration for metadata extraction and thumbnail generation (graceful fallback when key not present)

## Pages
- `/` - Home page (Hero with background video, Logo Wall marquee, Why Join, ResearchVault, Featured Reports, Team)
- `/people/:slug` - Individual team member profile pages (ayush-mittal, arun-biju, sidharth-verma, manas-kumar)
- `/reports` - Reports library with filters, search, upload modal
- `/faqs` - FAQ accordion
- `/contact` - Contact form
- `/admin/reports` - Admin panel (email-restricted access for whitelisted admins)

## Admin Access
- Email-based authentication (no password)
- Whitelisted emails: `mail2manaskr@gmail.com`
- Whitelist is configured in `server/routes.ts` via `ADMIN_EMAILS` array

## Database Tables
- `reports` - VC/PE research reports with title, author, sector, status, etc.
- `contact_submissions` - Contact form submissions
- `users` - User accounts (future use)

## Key Files
- `shared/schema.ts` - Drizzle schemas and types
- `server/routes.ts` - API routes (admin auth, PDF upload, AI integration)
- `server/storage.ts` - Database storage layer
- `server/seed.ts` - 24 seed reports
- `client/src/lib/constants.ts` - Sectors, sub-sectors, authors, logos, team, FAQs
- `client/src/components/` - UI components (Navbar, Footer, home/*, reports/*)
- `client/src/pages/` - Page components

## API Endpoints
- `GET /api/reports` - List approved reports (with optional search/status filter)
- `GET /api/reports/all` - List all reports (admin)
- `GET /api/reports/:id` - Get single report
- `POST /api/reports` - Create report
- `POST /api/reports/upload-pdf` - Upload PDF file (multipart/form-data, returns extracted metadata)
- `PATCH /api/reports/:id` - Update report
- `PATCH /api/reports/:id/status` - Update report status
- `DELETE /api/reports/:id` - Delete report
- `POST /api/reports/bulk-upload` - Bulk upload reports from Excel/CSV file (multipart/form-data)
- `GET /api/reports/bulk-upload/:jobId` - Poll bulk upload progress
- `POST /api/autofill` - Auto-fill report metadata from URL (enhanced with AI when available)
- `POST /api/contact` - Submit contact form
- `POST /api/admin/login` - Admin login (email-based whitelist)
- `POST /api/ai-search` - AI-powered search across report library (GPT-4o, approved reports only)
- `GET /api/admin/check-ai` - Check if AI features are available

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `OPENAI_API_KEY` - Enables AI-powered metadata extraction (GPT-4o) and thumbnail generation (DALL-E 3)
- `SESSION_SECRET` - Session secret

## Session Management
- Sessions stored in PostgreSQL via `connect-pg-simple` (persists across server restarts)
- Session table (`session`) auto-created if missing

## Features
- PDF upload support via multer (50MB limit, stored in persistent /uploads directory)
- URL autofill via web scraping with SSRF protection
- AI-enhanced autofill (extracts title, author, sector, sub-sector, year, report type, description via GPT-4o)
- AI sector list updated to 32 sectors: AI & Deeptech, Agritech, Automobiles, Climate & Sustainability, Consumer Tech, Content & Media, Education and Training, Employment, EV & Renewables, Financial Services, Healthcare, Hospitality QSR & Food, Human Resources, India GDP, India Stack, Industrials Materials & Manufacturing, Infrastructure & Security, Insurance, IT & Outsourcing, Jewelry, National Infrastructure, National Security, Natural Resources, Real Estate, Research & Development, Retail, Social & Advertising, Software, Space & Aerospaces, Telecom, Travel & Tourism, Venture Capital & Private Equity
- PDF first-page cover extraction via pdftoppm (poppler_utils) — used as thumbnail before falling back to AI
- PDF download uses browser-like headers with retry, validates via %PDF magic bytes (scans first 1KB), handles redirects
- All thumbnails stored locally in /uploads/ — never expire
- AI fallback: even when page fetch fails (403, etc.), tries PDF download first, then infers metadata from URL using AI
- Partial autofill toast: user sees clear message when thumbnail or metadata extraction is limited
- AI-powered search bar on Reports page — ask questions about markets/industries, get answers based on report library
- Report moderation with approve/reject/pending workflow
