# MediMitra - AI-Powered Health Companion

A complete, production-ready web application for AI-powered health management with medication reminders, symptom tracking, emotional support, and caregiver portal.

## 🎯 Features

### Patient Features
- 💬 **AI Chat Companion** - 24/7 personalized health guidance via Anthropic Claude with crisis detection
- 💊 **Medication Management** - Add medications, set reminders, track adherence with streaks
- 📋 **Symptom Tracking** - Log symptoms, view trends, export PDF reports
- 🧘 **Wellness Check-ins** - Daily emotional wellness tracking with AI responses
- 📊 **Dashboard** - Real-time health overview with adherence calendar
- 🚨 **Crisis Detection** - Emergency/crisis keyword detection with immediate resources
- 📱 **Mobile Optimized** - Fully responsive design for all devices

### Caregiver Features
- 👥 **Patient Monitoring** - Monitor linked patients' health metrics and adherence
- 🔔 **Smart Alerts** - Get notified on missed doses, low mood, or health concerns
- 📈 **Adherence Reports** - View medication adherence trends
- 📧 **Health Summaries** - Daily digest of patient updates

### Security & Compliance
- 🔐 JWT Authentication with refresh token rotation
- 🔑 MFA (mandatory for caregivers)
- 🛡️ DPDPA 2023 compliant
- 🔒 Encrypted health data storage

## Tech Stack

### Frontend
- React 18 + TypeScript
- Redux Toolkit for state management
- Tailwind CSS + Lucide React icons
- Recharts for data visualization
- React Router v6
- Vite for fast builds
- axios + React Hot Toast

### Backend
- Node.js + Express.js
- PostgreSQL 15+ database
- Redis 7+ for caching/sessions
- JWT authentication with MFA support
- Anthropic Claude AI integration
- Firebase Cloud Messaging
- Anthropic Claude API integration
- Node-cron for scheduling
- Firebase Cloud Messaging (FCM)

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 7+
- Docker (optional)

### Installation

1. Clone and setup:
```bash
git clone <repo>
cd medimitra
npm install
cd client && npm install
cd ../server && npm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your credentials
```

3. Start services:
```bash
# Option 1: Docker
docker-compose up

# Option 2: Manual
# Terminal 1: PostgreSQL & Redis
# Terminal 2: Server
cd server && npm run dev

# Terminal 3: Client
cd client && npm run dev
```

## Documentation

- [API Documentation](./docs/API.md)
- [Database Schema](./docs/SCHEMA.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

## Security

- JWT + Refresh Token rotation
- MFA mandatory for caregivers (TOTP)
- Rate limiting on all endpoints
- Input validation & sanitization
- HTTPS enforced in production
- PII encryption in database
- DPDPA 2023 compliant

## Crisis Support

The app detects emergency/crisis keywords and immediately provides resources:
- Emergency Hotline: 112
- iCall Crisis: 9152987821
- Vandrevala Foundation: 1860-2662-345

## License

Proprietary - MediMitra Health Technologies

## Support

For issues, contact: support@medimitra.in
