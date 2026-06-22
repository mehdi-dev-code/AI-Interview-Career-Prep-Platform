# AI Interview & Career Prep Platform

An AI-powered platform that helps job seekers practice for interviews and improve their resumes using real-time conversational AI.

## Overview

The platform gives candidates two core tools:

- **Resume Analyzer** — Upload a PDF resume and get instant, structured AI feedback (score, strengths, gaps, missing keywords) tailored to a target role.
- **AI Mock Interview** — A live, real-time chat-based interview session where an AI interviewer asks role-specific questions, adapts follow-ups based on your answers, and delivers a final performance score with feedback.

Built with the MERN stack, real-time communication via Socket.io, and Google's Gemini API for all AI reasoning.

## Tech Stack

**Frontend**
- React 18 + Vite
- Tailwind CSS
- Zustand (state management)
- React Router
- Socket.io Client
- Axios

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- Socket.io
- JSON Web Tokens (auth)
- bcryptjs (password hashing)
- Multer (file upload)
- pdf-parse (resume text extraction)
- Google Generative AI SDK (Gemini)

## Features

- JWT-based authentication (register/login)
- PDF resume upload with AI-generated feedback:
  - Overall score (0–100)
  - Strengths
  - Areas to improve
  - Missing keywords for the target role
  - Summary
- Real-time AI mock interview via Socket.io:
  - Adaptive follow-up questions based on previous answers
  - Auto-completes after 6 exchanges
  - Final score, strengths, improvements, and summary
- Dashboard with session history and average score tracking
- Fully protected routes on both frontend and backend

## Project Structure

```
ai-interview-platform/
├── frontend/
│   ├── src/
│   │   ├── api/          # Axios client + endpoint calls
│   │   ├── components/   # Navbar, ProtectedRoute
│   │   ├── pages/        # Login, Register, Dashboard, ResumeUpload, MockInterview
│   │   ├── store/        # Zustand stores (auth, interview)
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── backend/
    ├── src/
    │   ├── config/       # MongoDB connection
    │   ├── controllers/  # Auth, Resume, Interview
    │   ├── middleware/   # JWT auth guard, Multer upload
    │   ├── models/       # User, Resume, InterviewSession
    │   ├── routes/       # REST endpoints
    │   ├── services/     # Gemini AI service, PDF parsing, JWT helpers
    │   ├── sockets/       # Socket.io interview engine + auth
    │   ├── app.js
    │   └── server.js
    └── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local instance or MongoDB Atlas)
- A Gemini API key ([Google AI Studio](https://aistudio.google.com/app/apikey))

### 1. Clone the repo

```bash
git clone https://github.com/<your-username>/ai-interview-platform.git
cd ai-interview-platform
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/ai-interview-platform
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-1.5-flash
CLIENT_URL=http://localhost:5173
```

Run the server:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`.

### 3. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `.env` if needed:

```
VITE_SOCKET_URL=http://localhost:5000
```

Run the dev server:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`.

### 4. Use the app

1. Register a new account.
2. Upload a PDF resume with a target role to get AI feedback.
3. Start a mock interview by specifying a domain and role.
4. Answer questions in the live chat; end the session to receive your score and feedback.

## API Endpoints

| Method | Endpoint                  | Description                     | Auth |
|--------|----------------------------|----------------------------------|------|
| POST   | `/api/auth/register`       | Register a new user             | No   |
| POST   | `/api/auth/login`          | Log in                          | No   |
| GET    | `/api/auth/me`              | Get current user                | Yes  |
| POST   | `/api/resume/upload`       | Upload resume + get AI feedback | Yes  |
| GET    | `/api/resume/:id/feedback` | Get stored feedback by ID       | Yes  |
| GET    | `/api/interview/history`   | Get past interview sessions     | Yes  |
| GET    | `/api/interview/:id`       | Get a specific session          | Yes  |

## Socket.io Events

| Event                | Direction       | Description                              |
|------------------------|----------------|-------------------------------------------|
| `interview:start`    | Client → Server | Start a session with `{ domain, role }`  |
| `interview:question` | Server → Client | Sends the next AI-generated question     |
| `interview:answer`   | Client → Server | Submit `{ sessionId, answer }`           |
| `interview:end`       | Client → Server | End session and trigger final scoring    |
| `interview:complete` | Server → Client | Final `{ score, strengths, improvements, summary }` |
| `interview:error`    | Server → Client | Error message                            |

## Built For

[HireOnRank Vibe Coding Competition 2026](https://app.hireonrank.com) — a 24-hour full-stack hackathon focused on AI-powered development.

## Author

**Mehdi Ali** — Full-Stack Developer (MERN), Lahore, Pakistan
GitHub: [github.com/mehdi-dev-code](https://github.com/mehdi-dev-code)

## License

Feel free to fork and extend it.
