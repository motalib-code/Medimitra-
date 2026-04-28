# 🏥 MediMitra — AI-Powered Health Companion

> Your Health Companion, Always There For You

MediMitra is a comprehensive, production-ready web application that serves as an AI-powered health companion. It helps patients manage medications, track symptoms, monitor emotional wellness, and stay connected with caregivers — all between doctor visits.

## ✨ Features

### 🤖 AI Chatbot
- Powered by Anthropic Claude API (claude-sonnet-4-20250514)
- Context-aware health conversations with user profile integration
- Multi-tier crisis detection (Tier 1-3) with automatic emergency escalation
- Emergency keyword scanning on every message
- Medical disclaimer on all health information responses

### 💊 Medication Management
- Add, edit, pause, and resume medications
- Drug name autocomplete via OpenFDA
- Customizable reminder schedules with push notifications
- Adherence calendar heatmap (30-day view)
- Streak tracking with gamification

### 📋 Symptom Tracking
- Condition-specific symptom questionnaires (Diabetes, Hypertension, COPD, etc.)
- Severity slider (1-10) with color-coded indicators
- 7-day and 30-day trend charts (Recharts)
- PDF health report export with charts
- Worsening trend alerts

### 🧘 Emotional Wellness
- Daily mood check-in with 5-emoji scale
- AI-generated personalized mood responses
- 5 interactive wellness activities:
  - Box Breathing (animated circle)
  - Body Scan Relaxation
  - Gratitude Reflection
  - Gentle Movement Guide
  - Hydration Tracker

### 👨‍⚕️ Caregiver Portal
- MFA-secured caregiver accounts
- Patient health summary dashboard
- Real-time alert feed (missed doses, crisis events, low mood)
- Care script configuration

### 📊 Dashboard
- Personalized greeting with AI wellness summary
- Today's adherence progress ring
- Streak counter
- Upcoming medication reminders
- Quick action buttons

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + TypeScript |
| Styling | Tailwind CSS |
| State Management | Redux Toolkit |
| Routing | React Router v6 |
| Charts | Recharts |
| Backend | Node.js + Express.js |
| Database | PostgreSQL 15 |
| Caching | Redis 7 |
| AI | Anthropic Claude API |
| Auth | JWT + bcrypt + TOTP MFA |
| Notifications | Firebase Cloud Messaging |
| Email | Nodemailer + SendGrid |
| PDF Export | jsPDF + html2canvas |

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- PostgreSQL 15
- Redis 7
- Docker (optional, recommended)

### Using Docker (Recommended)
```bash
# Clone and start
git clone https://github.com/motalib-code/Medimitra-.git
cd Medimitra-

# Start all services
docker-compose up -d

# App available at:
# Frontend: http://localhost:3000
# Backend:  http://localhost:5000
# Health:   http://localhost:5000/health
```

### Manual Setup
```bash
# 1. Install dependencies
cd client && npm install
cd ../server && npm install

# 2. Set up environment
cp .env.example .env
# Edit .env with your credentials

# 3. Start PostgreSQL and Redis
# (ensure they are running locally)

# 4. Start the server
cd server && npm run dev

# 5. Start the client (new terminal)
cd client && npm run dev
```

## 📁 Project Structure

```
medimitra/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── layout/        # Navbar, Sidebar, Layout
│   │   │   ├── chatbot/       # Chat UI components
│   │   │   ├── medications/   # Medication cards, forms
│   │   │   ├── symptoms/      # Symptom logging, charts
│   │   │   ├── emotional/     # Mood check-in, wellness
│   │   │   ├── dashboard/     # Dashboard widgets
│   │   │   ├── caregiver/     # Caregiver portal
│   │   │   └── onboarding/    # 5-step onboarding wizard
│   │   ├── pages/             # Route-level page components
│   │   ├── store/             # Redux Toolkit slices
│   │   ├── hooks/             # Custom React hooks
│   │   ├── services/          # API service layer
│   │   ├── utils/             # Crisis keywords, formatters
│   │   └── types/             # TypeScript definitions
│   └── tailwind.config.ts
│
├── server/                    # Express.js backend
│   ├── src/
│   │   ├── config/            # DB, Redis, Firebase config
│   │   ├── routes/            # API route handlers
│   │   ├── services/          # Business logic services
│   │   ├── middleware/        # Auth, rate limit, safety
│   │   ├── models/            # Database models
│   │   ├── prompts/           # AI system prompts
│   │   └── utils/             # Logger, keywords
│   └── package.json
│
├── .env.example
├── docker-compose.yml
└── README.md
```

## 🔐 Security

- JWT with 15-min access tokens + 7-day refresh token rotation
- bcrypt (cost factor 12) password hashing
- TOTP MFA mandatory for caregiver accounts
- Rate limiting (login: 5/15min, chat: 50/hour)
- Input sanitization and parameterized SQL queries
- CORS, Helmet, and HSTS headers
- No API keys exposed in frontend code

## ♿ Accessibility (WCAG 2.1 AA)

- Configurable font size (16px → 24px)
- High contrast mode toggle
- Keyboard navigation for all interactive elements
- Visible focus indicators
- Meaningful alt text on all images
- Color + icon + text for all differentiators

## 📱 Responsive Design

- Mobile-first breakpoints: 320px / 768px / 1280px
- Bottom tab bar navigation on mobile
- Touch-friendly tap targets
- Proper form scrolling on small screens

## 🇮🇳 DPDPA 2023 Compliance

- Data export (JSON) for users
- 30-day account deletion window
- Consent management for AI model improvement
- Data residency in AWS ap-south-1 (Mumbai)
- Medical disclaimer on every health response

## 📄 License

© 2025 MediMitra Health Technologies. All rights reserved.

---

*Built with ❤️ for better health outcomes between doctor visits.*
