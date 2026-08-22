## Elevora – AI Skill Gap & Career Recommendation Platform

A production-ready full-stack web application that analyzes resumes, identifies skill gaps, and provides personalized career recommendations with learning roadmaps.

### 🏗️ Architecture

**Monorepo Structure:**
- `frontend/` – React + TypeScript + Tailwind CSS + Recharts
- `backend/` – Node.js + Express + MongoDB + JWT Auth
- `ai-service/` – Python + FastAPI + Sentence Transformers + NLP

**Communication Flow:**
- Frontend → Backend (REST API)
- Backend → AI Service (HTTP)
- AI Service never talks directly to Frontend

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18+)
- **Python** (v3.9+)
- **MongoDB** (local or Atlas)
- **npm** or **yarn**

### Step 1: Install Dependencies

```bash
# Install Node.js dependencies (frontend + backend)
npm install

# Install Python dependencies (ai-service)
cd ai-service
python -m venv .venv

# Windows PowerShell:
. .venv/Scripts/Activate.ps1

# Windows CMD:
# .venv\Scripts\activate

# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cd ..
```

### Step 2: Configure Environment Variables

**Backend** (`backend/.env`):
```env
PORT=4000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/elevora
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
AI_SERVICE_URL=http://localhost:8000
UPLOAD_PATH=./uploads
```

**AI Service** (`ai-service/.env`, never commit this file):
```env
GEMINI_API_KEY=your-gemini-api-key
PORT=8000
```

Copy `ai-service/.env.example` to `ai-service/.env` for local development. For Render,
add `GEMINI_API_KEY` in the AI service's Environment settings before deploying.

### Step 3: Start MongoDB

**Option A: Local MongoDB**
```bash
# Make sure MongoDB is running on localhost:27017
mongod
```

**Option B: MongoDB Atlas**
- Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
- Update `MONGO_URI` in `backend/.env` with your connection string

### Step 4: Run All Services

**Terminal 1 - AI Service:**
```bash
cd ai-service
. .venv/Scripts/Activate.ps1  # or activate your venv
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

### Step 5: Access the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:4000
- **AI Service:** http://localhost:8000

---

## 📋 Features

### ✅ Implemented

- **User Authentication**
  - Register/Login with JWT
  - Protected routes
  - Session persistence

- **Resume Upload**
  - PDF and DOCX support
  - File validation
  - Secure storage

- **Skill Gap Analysis**
  - Resume parsing (PDF/DOCX)
  - Skill extraction using embeddings
  - Match score calculation (0-100)
  - Matched vs Missing skills

- **Career Recommendations**
  - Role-based matching
  - Alternative role suggestions
  - Match score with reasoning

- **Learning Roadmap**
  - Week-wise learning plan
  - Curated free resources
  - Skill-focused curriculum

- **Dashboard**
  - Visual charts (Pie & Bar)
  - Match score display
  - Skills breakdown
  - Recommended roles
  - Learning roadmap

- **History**
  - View all past analyses
  - Quick access to previous results
  - Date-stamped records

---

## 🛠️ Development

### Backend API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register user |
| POST | `/api/auth/login` | No | Login user |
| GET | `/api/auth/me` | Yes | Get current user |
| POST | `/api/resumes/upload` | Yes | Upload resume |
| GET | `/api/resumes` | Yes | Get user's resumes |
| POST | `/api/analyses` | Yes | Create analysis |
| GET | `/api/analyses` | Yes | Get user's analyses |
| GET | `/api/roles` | No | Get all roles |

### AI Service Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/analyze` | Analyze resume (multipart/form-data) |

---

## 📁 Project Structure

```
elevora/
├── frontend/
│   ├── src/
│   │   ├── api/          # API client & endpoints
│   │   ├── components/   # Reusable components
│   │   ├── context/      # React context (Auth)
│   │   ├── pages/        # Page components
│   │   └── App.tsx       # Main app router
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/       # Config & database
│   │   ├── middleware/   # Auth & error handlers
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # API routes
│   │   └── server.ts     # Express app
│   └── package.json
│
└── ai-service/
    ├── app/
    │   ├── services/     # NLP & ML logic
    │   ├── schemas.py    # Pydantic models
    │   └── main.py       # FastAPI app
    ├── data/             # JSON data (skills, roles, resources)
    └── requirements.txt
```

---

## 🧪 Testing the Application

1. **Register a new account** at http://localhost:5173/register
2. **Login** with your credentials
3. **Upload a resume** (PDF or DOCX) and select a target role
4. **View your analysis** on the Dashboard
5. **Check History** to see all past analyses

---

## 🔧 Troubleshooting

**Backend won't start:**
- Check MongoDB is running
- Verify `.env` file exists in `backend/`
- Check port 4000 is not in use

**AI Service errors:**
- Ensure Python venv is activated
- Check all dependencies installed: `pip install -r requirements.txt`
- First run downloads sentence-transformers model (~90MB) - be patient

**Frontend build errors:**
- Run `npm install` in `frontend/` directory
- Check Node.js version (v18+)

**CORS errors:**
- Ensure backend CORS is enabled (already configured)
- Check API base URL in `frontend/src/api/client.ts`

---

## 📝 Notes

- **First AI analysis** may take 30-60 seconds (model loading)
- **Resume files** are stored locally in `backend/uploads/`
- **JWT tokens** expire after 7 days (configurable)
- **Stub responses** are returned if AI service is unavailable (for development)

---

## 🤖 AI-Powered Analysis (Optional)

The system now supports **AI-powered skill gap analysis** using OpenAI API:

- **More accurate** skill gap detection
- **Personalized** learning roadmaps
- **Context-aware** resource recommendations
- **Better** role suggestions

**Setup (Optional):**
1. Get OpenAI API key from https://platform.openai.com
2. Add to `ai-service/.env`: `OPENAI_API_KEY=your-key`
3. Install: `pip install openai`
4. Restart AI service

**Works without API too!** The system falls back to rule-based analysis if no API key is provided.

See `ai-service/AI_API_SETUP.md` for detailed setup instructions.

---

## 🎯 Next Steps (Optional Enhancements)

- [ ] Add unit tests (Jest/Vitest)
- [ ] Add E2E tests (Playwright/Cypress)
- [ ] Dockerize all services
- [ ] Add CI/CD pipeline
- [ ] Deploy to cloud (Vercel/Railway/Render)
- [ ] Add email notifications
- [ ] Implement role-based access control
- [ ] Add resume templates
- [ ] Export analysis as PDF

---

## 📄 License

This project is built for portfolio/resume purposes. Feel free to use and modify.

---

## 🙏 Credits

Built with:
- React + TypeScript + Tailwind CSS
- Node.js + Express + MongoDB
- Python + FastAPI + Sentence Transformers
- Recharts for visualizations

