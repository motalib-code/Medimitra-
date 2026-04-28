# MediMitra Quick Start Guide

**Get the app running in < 5 minutes** ⚡

## Option 1: Docker (Fastest - 2 minutes)

### Prerequisites
- Docker Desktop installed ([Download](https://www.docker.com/products/docker-desktop))

### Steps
```bash
# 1. Clone repository
git clone <repository-url>
cd medimitra

# 2. Create environment file
cat > .env << 'EOF'
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://medimitra_user:medimitra_pass@postgres:5432/medimitra
REDIS_URL=redis://redis:6379
JWT_SECRET=test-secret-key-minimum-64-characters-long-for-testing-only
JWT_REFRESH_SECRET=test-refresh-secret-minimum-64-characters-long-for-testing-only
ANTHROPIC_API_KEY=sk-ant-your-actual-api-key-here
VITE_API_BASE_URL=http://localhost:5000/api
EOF

# 3. Start all services
docker-compose up

# 4. Wait for "ready to accept connections" message (30 seconds)

# 5. Open browser
open http://localhost:3000  # Mac
# or
xdg-open http://localhost:3000  # Linux
# or
start http://localhost:3000  # Windows
```

**That's it!** The app is ready. Test with demo credentials:
- Email: `demo@medimitra.in`
- Password: `Demo@123456`

---

## Option 2: Manual Setup (5 minutes)

### Prerequisites
- Node.js v18+ ([Download](https://nodejs.org))
- PostgreSQL 15+ ([Download](https://www.postgresql.org/download))
- Redis 7+ ([Download](https://redis.io/download))

### Steps

#### 1. Setup Database
```bash
# Create database (Linux/Mac)
createdb medimitra
createuser medimitra_user --password  # Enter: medimitra_pass

# Or use pgAdmin/psql directly
```

#### 2. Start Redis
```bash
# Mac
brew services start redis

# Linux
redis-server

# Windows
redis-server.exe
```

#### 3. Install Dependencies
```bash
npm install  # Root dependencies
cd client && npm install && cd ..
cd server && npm install && cd ..
```

#### 4. Run Migrations
```bash
cd server
npm run migration:run
cd ..
```

#### 5. Create .env
```bash
cat > .env << 'EOF'
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://medimitra_user:medimitra_pass@localhost:5432/medimitra
REDIS_URL=redis://localhost:6379
JWT_SECRET=test-secret-key-minimum-64-characters-long-for-testing-only
JWT_REFRESH_SECRET=test-refresh-secret-minimum-64-characters-long-for-testing-only
ANTHROPIC_API_KEY=sk-ant-your-actual-api-key-here
VITE_API_BASE_URL=http://localhost:5000/api
EOF
```

#### 6. Start Services

**Terminal 1 - Backend**
```bash
cd server
npm run dev
# Should show: "Server running on http://localhost:5000"
```

**Terminal 2 - Frontend**
```bash
cd client
npm run dev
# Should show: "Local: http://localhost:3000"
```

#### 7. Open Browser
Visit: **http://localhost:3000**

---

## 🧪 Testing the App

### Create Test User
1. Click "Register" or "Get Started Free"
2. Enter details:
   - Email: `test@example.com`
   - Password: `Test@123456`
   - Name: `Test User`

### Or Use Demo Account
- Email: `demo@medimitra.in`
- Password: `Demo@123456`

### Test Features
1. **Chat**: Go to Chat, talk to MediMitra
2. **Medications**: Add a medication with any name
3. **Symptoms**: Log symptoms for a condition
4. **Mood**: Rate your mood with emojis
5. **Dashboard**: See all stats together

---

## 🔑 Get Anthropic API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign up or login
3. Create new API key
4. Copy and paste into `.env` as `ANTHROPIC_API_KEY=sk-ant-...`

---

## 🛑 Troubleshooting

### "Cannot connect to database"
```bash
# Check PostgreSQL is running
psql -U medimitra_user -d medimitra -c "SELECT 1"

# If fails, restart PostgreSQL
# Mac: brew services restart postgresql
# Linux: sudo systemctl restart postgresql
```

### "Redis connection refused"
```bash
# Check Redis is running
redis-cli ping
# Should return: PONG

# If fails:
# Mac: brew services restart redis
# Linux: redis-server
```

### "ANTHROPIC_API_KEY error"
- Ensure you added the key to `.env`
- Key should start with `sk-ant-`
- Restart server after editing .env

### "Port already in use"
```bash
# Find process on port 5000
# Mac/Linux:
lsof -i :5000
kill -9 <PID>

# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### "Blank page or CORS error"
- Check browser console (F12)
- Ensure backend is running on port 5000
- Check VITE_API_BASE_URL in .env

---

## 📁 Project Structure

```
medimitra/
├── client/              # React frontend
│   ├── src/
│   │   ├── pages/      # Page components
│   │   ├── components/ # UI components
│   │   ├── services/   # API calls
│   │   ├── store/      # Redux state
│   │   └── hooks/      # Custom hooks
│   └── package.json
├── server/             # Node.js backend
│   ├── src/
│   │   ├── routes/     # API endpoints
│   │   ├── models/     # Data models
│   │   ├── services/   # Business logic
│   │   └── config/     # Configuration
│   └── package.json
├── .env               # Environment config
└── docker-compose.yml # Multi-container setup
```

---

## 🔗 Important URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

---

## 📚 Next Steps

1. **Explore the code**: Check out `client/src/pages/` for UI
2. **Read documentation**: See `README.md` for detailed info
3. **Check build status**: See `BUILD_STATUS.md` for features list
4. **Deploy**: Follow `DEPLOYMENT.md` for production

---

## 💡 Tips

- **Hot Reload**: Changes auto-refresh in browser
- **Redux DevTools**: Install extension to debug state
- **React DevTools**: Install extension to inspect components
- **API Testing**: Use Postman/Insomnia to test endpoints
- **Database Inspection**: Use pgAdmin to inspect PostgreSQL

---

## 📞 Need Help?

1. Check error messages in terminal/browser console
2. Ensure all prerequisites are installed
3. Try restarting services
4. Check `.env` file for typos
5. Read full docs in `README.md`

---

**Let's build! 🚀**

- Frontend: Open http://localhost:3000 in browser
- Try the chat feature first - talk to MediMitra!
- Add a medication and track adherence
- Check your dashboard

Happy coding! 💚
