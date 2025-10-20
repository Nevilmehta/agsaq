# AGSAQ AI Chat Flow

Modern full‑stack template for an AI‑assisted sales/chat experience. The frontend is a React + Vite + TypeScript app styled with Tailwind and shadcn/ui. The backend is an Express (TypeScript) API with MySQL, JWT auth, file uploads, PDF summarization via a Python bridge (Gemini), and a WhatsApp‑style chat flow that can call an external Flask chatbot.

## Features
- React + Vite + TypeScript + Tailwind + shadcn/ui
- Express + TypeScript API, CORS, JWT auth, bcrypt password hashing
- MySQL persistence for users, password resets, trial submissions, uploads, chats/messages
- File uploads with Multer (PDF/DOC/DOCX), secure size/type checks
- PDF summarization via Python script + Google Gemini API
- WhatsApp‑style chat with optional Flask chatbot integration
- Email (Gmail SMTP) for signup welcome + password reset

## Monorepo Structure
- `src/` – Frontend app (Vite React)
- `backend/` – Node/Express API (TypeScript)
  - `backend/server.ts` – API routes
  - `backend/services/ailogics/` – AI utilities (Python + TS bridge)
  - `backend/uploads/` – Stored uploaded files (gitignored)

## Prerequisites
- Node.js 18+ and a package manager (pnpm, npm, or bun)
- MySQL 8+ (or compatible)
- Python 3.10+ (for PDF summarization bridge)
- Google Gemini API key (for PDF summaries)
- Gmail account/app password for SMTP (or adjust transporter)

## Environment Variables

Create `backend/.env` with:

```
# Server
PORT=5000
FRONTEND_URL=http://localhost:8080
NODE_ENV=development

# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=agsaq_db

# Auth
JWT_SECRET=change_me

# Email (Gmail example)
EMAIL_USER=your@gmail.com
EMAIL_PASSWORD=your_app_password

# Uploads
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760

# AI / External services
GEMINI_API_KEY=your_gemini_key
GEMINI_MODEL=gemini-2.0-flash
AI_OUTPUT_FOLDER=file_extracted
CHATBOT_API_URL=http://localhost:5001
```

Create `./.env.local` for the frontend (Vite):

```
VITE_API_URL=http://localhost:5000
```

## Database Schema (MySQL)

The API expects these tables.


## Install & Run

1) Install dependencies
- Frontend: `pnpm install` (or `npm install`)
- Backend: `cd backend && pnpm install` (or `npm install`)

2) Set up Python env for AI summarization
- `cd backend/services/ailogics`
- Windows: `python -m venv env && .\env\Scripts\pip install -r requirements.txt`
- macOS/Linux: `python3 -m venv env && ./env/bin/pip install -r requirements.txt`
- Note: The TS bridge points to `env/Scripts/python.exe` (Windows). On macOS/Linux, change the path in `backend/services/ailogics/pdf-summarization.ts` to `env/bin/python` or adjust accordingly.

3) Start services
- Backend API: `cd backend && pnpm dev` (or `npm run dev`) → http://localhost:5000
- Frontend app: `pnpm dev` (from repo root) → http://localhost:8080

## Key Scripts
- Frontend
  - `dev` – run Vite dev server
  - `build` – build for production
  - `preview` – preview production build
- Backend
  - `dev` – run Express TS via `tsx watch`
  - `start` – run Express TS once via `tsx`

## API Overview
- `GET /api/health` – health check
- Auth
  - `POST /api/auth/signup`
  - `POST /api/auth/login`
  - `GET /api/auth/profile` (Bearer)
  - `PUT /api/auth/profile` (Bearer)
  - `POST /api/auth/change-password` (Bearer)
  - `POST /api/auth/forgot-password`
  - `POST /api/auth/reset-password`
- Trial + Files (Bearer)
  - `POST /api/trial/submit` – form + files
  - `PUT /api/trial/update` – update + add files
  - `POST /api/trial/upload-temp` – quick upload
  - `GET /api/trial/submissions` – list
  - `GET /api/trial/latest` – latest + files
  - `DELETE /api/trial/files/:fileId` – delete
  - `GET /api/trial/files/:fileId/view?token=JWT` – download
  - `POST /api/trial/files/:fileId/summarize` – PDF → Gemini
- WhatsApp Chat (Bearer)
  - `POST /api/whatsapp/chat/init`
  - `POST /api/whatsapp/message/send`
  - `DELETE /api/whatsapp/chat/:chatId/clear`
  - `GET /api/whatsapp/chat/:chatId/messages`
  - `GET /api/whatsapp/chats`

## Notes & Troubleshooting
- If emails fail, verify `EMAIL_USER/EMAIL_PASSWORD` and allow app passwords.
- If PDF summarization fails, ensure Python venv exists and `GEMINI_API_KEY` is set.
- Flask chatbot is optional; set `CHATBOT_API_URL` or the API will fall back gracefully.
- Frontend expects `VITE_API_URL` to point to the backend base URL.

