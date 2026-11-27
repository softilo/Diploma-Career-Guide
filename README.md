# Diploma Career Guide (DCG) — Frontend Web App

Bangla-first responsive web client for **Diploma Career Guide (DCG)** built with Next.js App Router and Tailwind CSS. Designed specifically for polytechnic and diploma engineering students in Bangladesh.

Powered by [Softilo](https://softilo.io).

## Features (V1 Release)

- **Home & Catalog**: Hero banner with high-contrast call-to-actions, track highlights with entry roles, tools, and salary indicators.
- **Track Comparison (`/compare`)**: Side-by-side comparison between tracks. On mobile (360px), both answers are grouped cleanly under each question with zero horizontal scroll. On desktop, structured side-by-side columns.
- **Interactive Track Guides (`/departments/[slug]/tracks/[trackSlug]`)**:
  - Step-by-step roadmap with stable step IDs.
  - Direct free learning resources per step.
  - Beginner practical task with an interactive verification checklist.
  - Tangible portfolio project outcome.
  - Guide author, reviewer, and last-reviewed date metadata.
- **"আমার প্ল্যান" (My Plan) (`/plan`)**:
  - Saved tracks and progress with resume action.
  - Local device storage with clear "এই ডিভাইসে সংরক্ষিত (Device-only)" banner for guest students.
  - One-time consent-based progress merge upon signing in.
- **Community Q&A (`/community`)**:
  - Publicly visible questions and mentor answers.
  - Question submission with optional GitHub/live project URLs.
  - Mentor attribution with department badges.
- **Staff Operations Dashboard (`/staff`)**:
  - Single dashboard shell with role-aware tab navigation:
    - **Revisions Queue**: Draft new revisions, submit for review, request changes, and publish with optimistic concurrency protection.
    - **Questions & Triage**: Moderate questions, flag spam with recorded reason, and assign threads to mentors.
    - **Memberships**: Manage department staff appointments (`DEPARTMENT_ADMIN`, `MENTOR`, `MODERATOR`).
- **Same-Origin API Proxy (`/api/v1/[...path]`)**:
  - Securely forwards requests and session cookies to NestJS backend (`API_ORIGIN`).

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack, React 19)
- **Styling**: Tailwind CSS, restrained purple accent (`#7c3aed`), dark ink, white surface
- **Typography**: Optimized Bengali typography support
- **State & Auth**: Client context (`AuthContext`) with cookie-based session hydration

## Environment Configuration

Create a `.env.local` file based on `.env.example`:

```env
API_ORIGIN=http://127.0.0.1:5000
NEXT_PUBLIC_APP_NAME="Diploma Career Guide"
NEXT_PUBLIC_APP_SHORT_NAME="DCG"
```

## Quick Start

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Build for Production
```bash
pnpm run build
```

### 3. Run Development Server
```bash
pnpm run dev
# App opens at http://localhost:3000
```

## Demo Credentials

You can test all roles using pre-seeded accounts:
- **Student**: `student@dcg.local` / `Student@123456`
- **Mentor**: `mentor.cse@dcg.local` / `Mentor@123456`
- **Department Admin**: `deptadmin.cse@dcg.local` / `DeptAdmin@123456`
- **Moderator**: `moderator.cse@dcg.local` / `Moderator@123456`
- **Platform Admin**: `admin@dcg.local` / `Admin@123456`
