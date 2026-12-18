# AI Career Navigator

A bilingual (**English & Telugu / తెలుగు**) career exploration web application built for Indian students in **Classes 9 and 10**, along with **Parents/Guardians**, **Career Counselors**, and **Administrators**.

> **Important Guidance Principle**: AI Career Navigator is an **exploratory educational guidance tool**, not a predictive system or psychological diagnostic. It never predicts a student's future, equates exam marks with intelligence, or guarantees salaries, cutoffs, or college admission outcomes. Sample assessment items in the initial question bank are explicitly marked for review by qualified career counselors and psychometricians before institutional deployment.

---

## Core Modules & Features

1. **Bilingual Interface (`EN` / `తెలుగు`)**
   - Full English and Telugu UI switching across navigation, assessments, stream explorer, career library, roadmaps, reports, and AI mentor responses.
2. **Class 9 & Class 10 Exploratory Assessments**
   - Separate age-appropriate assessments covering 8 dimensions (`interest`, `subject_preference`, `logical`, `numerical`, `verbal`, `creativity`, `problem_solving`, `work_style`).
   - Mixes scenario-based questions, MCQs, and 5-point rating scales with save-and-resume progress persistence.
3. **Deterministic, Explainable Scoring Engine (`src/lib/scoringEngine.ts`)**
   - Independent from Gemini AI. Normalizes dimensions to a `0–100` scale, calculates response coverage and confidence levels (`low`, `moderate`, `high`), exposes transparent contributing factors and evidence limitations, and supports admin-editable category weights.
   - Excludes protected or sensitive attributes (gender, caste, religion, disability, family income) and raw marks from matching logic.
4. **Career Library & Class 10 Stream Explorer**
   - 15+ structured career profiles across Technology, Engineering, Science, Healthcare, Commerce & Finance, Design, Law & Humanities, Education, Agriculture, Defence, Skilled Trades, Sports, Entrepreneurship, and Sustainability.
   - Side-by-side Class 10 pathway comparison (**MPC, BiPC, MEC, CEC, NSQF Vocational, Polytechnic, ITI**) with verified general guidance, source URLs, and last-verified dates.
5. **Server-Side Gemini AI Career Mentor (`/api/ai/mentor`)**
   - Uses `@google/genai` (`ai.interactions.create` with `store: false`) strictly on the Express server.
   - Verifies Firebase ID tokens before responding, strips all PII, and only attaches anonymized learning preferences if the student explicitly opts in.
6. **Career Roadmaps & Print-Ready Exploratory Reports**
   - Interactive 6-stage roadmaps with editable milestones, alternate academic/vocational routes, and printable exploratory summaries.
7. **Role-Based Portals & Indian DPDP Child Privacy Workflows**
   - **Student**: Onboarding, assessments, saved/compared careers, roadmaps, privacy controls.
   - **Parent/Guardian**: Verifiable Guardian Link Code connection, DPDP consent grant/withdrawal, authorized read-only view of linked student progress.
   - **Counselor**: Authorized review of linked students, structured counselor feedback, and exploration next steps.
   - **Admin**: Scoring weight calibration, career & assessment catalog seeding/editing, user role management, and audit logs.
   - **Privacy Settings**: JSON data export, consent withdrawal, account deletion request logging, and DPDP compliance review checklist.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend Server**: Node.js + Express (`server.ts`) serving Vite middleware in development and `dist/` in production
- **AI Integration**: `@google/genai` Interactions API (server-side only)
- **Database & Auth**: Firebase Authentication (Google Sign-In) & Cloud Firestore (`firebase-blueprint.json`, `firestore.rules`)
- **Testing & Quality**: Vitest, TypeScript (`tsc --noEmit`), ESLint + `@firebase/eslint-plugin-security-rules`

---

## Prerequisites

- **Node.js** v20+ (tested on Node v22)
- **Gemini API Key** (configured as `GEMINI_API_KEY` in environment secrets for `/api/ai/mentor`)
- **Firebase Project** configured via `firebase-applet-config.json` (with Firestore and Google Sign-In enabled)

---

## Setup & Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` and supply your runtime secrets (never commit real keys):
   ```bash
   cp .env.example .env
   ```
   Variables used by `server.ts`:
   - `GEMINI_API_KEY`: Required server-side key for the AI Career Mentor endpoint (`/api/ai/mentor`).
   - `APP_URL`: Public URL where the app is hosted.
   - `PORT`: Server port (defaults to `3000`).
   - `FIREBASE_PROJECT_ID`: Optional override if not loaded from `firebase-applet-config.json`.

3. **Firebase Setup & Security Rules**
   - The Firestore data model is documented in `firebase-blueprint.json` and security invariants in `security_spec.md`.
   - Client config lives in `firebase-applet-config.json` (`projectId`, `firestoreDatabaseId`, etc.).
   - Validate Firestore rules with ESLint before deploying:
     ```bash
     npx eslint firestore.rules
     ```
   - Key collections: `users`, `users/{uid}/private/info` (PII isolation), `student_profiles`, `guardian_links`, `guardian_consents`, `assessments`, `assessment_questions`, `student_answers`, `assessment_results`, `careers`, `recommendations`, `saved_careers`, `roadmaps`, `reports`, `counselor_feedback`, `scoring_config`, `audit_logs`, and `admins`.

---

## Running Locally

- **Development server (Express + Vite middleware on port 3000):**
  ```bash
  npm run dev
  ```
- **Production build & start:**
  ```bash
  npm run build
  npm start
  ```

---

## Running Tests & Linting

- **Run unit & security-rule invariant tests (Vitest):**
  ```bash
  npm test
  ```
- **Typecheck (`tsc --noEmit`):**
  ```bash
  npm run lint
  ```
- **Lint Firestore security rules:**
  ```bash
  npx eslint firestore.rules
  ```

---

## Deployment Notes

1. Set `NODE_ENV=production` and configure `GEMINI_API_KEY` in your hosting environment secrets (e.g., Cloud Run or AI Studio Deploy).
2. Run `npm run build` to bundle the frontend into `dist/` (Vite automatically copies generated images from `src/assets/` into `dist/src/assets/`).
3. Start the Node server with `npm start` (`NODE_ENV=production tsx server.ts`) listening on `0.0.0.0:3000` (or `process.env.PORT`).
4. Ensure `firestore.rules` is deployed to your Firebase project and authorized redirect/origin domains are added in the Firebase Authentication Console.
