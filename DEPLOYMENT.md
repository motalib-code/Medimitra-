# MediMitra Deployment Guide

## Local Development Setup

### Prerequisites
- Node.js v18+
- PostgreSQL 15+
- Redis 7+
- Git
- Docker & Docker Compose (optional)

### Quick Start (3 minutes)

#### Option 1: Docker (Recommended)

```bash
# 1. Clone repository
git clone <repository-url>
cd medimitra

# 2. Create .env file
cp .env.example .env

# 3. Add required secrets
# Edit .env and add:
# - ANTHROPIC_API_KEY (from https://console.anthropic.com)
# - JWT_SECRET and JWT_REFRESH_SECRET

# 4. Start all services
docker-compose up

# 5. Access the app
# Frontend: http://localhost:3000
# API: http://localhost:5000/api
# Database: localhost:5432
# Redis: localhost:6379
```

#### Option 2: Manual Setup

```bash
# 1. Install dependencies
npm install  # Root
cd client && npm install
cd ../server && npm install
cd ..

# 2. Create .env
cp .env.example .env
# Add ANTHROPIC_API_KEY and JWT secrets

# 3. Start PostgreSQL (Mac/Linux)
brew install postgresql
brew services start postgresql

# 4. Start Redis (Mac/Linux)
brew install redis
brew services start redis

# 5. Run database migrations
cd server
npm run migration:run

# 6. Start backend (Terminal 1)
cd server
npm run dev

# 7. Start frontend (Terminal 2)
cd client
npm run dev

# 8. Open http://localhost:3000
```

## Database Setup

### Create Database & User

```bash
# Connect to PostgreSQL
psql postgres

# Create database and user
CREATE DATABASE medimitra;
CREATE USER medimitra_user WITH PASSWORD 'medimitra_pass';
GRANT ALL PRIVILEGES ON DATABASE medimitra TO medimitra_user;
\c medimitra
GRANT ALL PRIVILEGES ON SCHEMA public TO medimitra_user;
```

### Run Migrations

```bash
cd server
npm run migration:run
```

### Seed Test Data (Optional)

```bash
npm run seed
```

## Production Deployment

### Prerequisites
- Docker & Docker Compose
- PostgreSQL managed service (AWS RDS, Azure Database, etc.)
- Redis managed service (AWS ElastiCache, Azure Cache, etc.)
- Anthropic API key
- SendGrid API key (for email)
- Firebase admin credentials (for FCM)

### Step 1: Prepare Environment

```bash
# Create production .env
cat > .env.production << EOF
NODE_ENV=production
PORT=5000

DATABASE_URL=postgresql://user:pass@prod-db-host:5432/medimitra
REDIS_URL=redis://prod-redis-host:6379

JWT_SECRET=$(openssl rand -base64 32)
JWT_REFRESH_SECRET=$(openssl rand -base64 32)

ANTHROPIC_API_KEY=sk-ant-...
SENDGRID_API_KEY=SG....

VITE_API_BASE_URL=https://api.medimitra.in
CORS_ORIGIN=https://medimitra.in

# Firebase config...
EOF
```

### Step 2: Build Docker Images

```bash
docker build -t medimitra-server:latest ./server
docker build -t medimitra-client:latest ./client
```

### Step 3: Push to Registry

```bash
# Using Docker Hub
docker tag medimitra-server:latest yourusername/medimitra-server:latest
docker tag medimitra-client:latest yourusername/medimitra-client:latest

docker push yourusername/medimitra-server:latest
docker push yourusername/medimitra-client:latest
```

### Step 4: Deploy to Kubernetes

```bash
# Create namespace
kubectl create namespace medimitra

# Create secrets
kubectl create secret generic medimitra-env \
  --from-file=.env.production \
  -n medimitra

# Deploy
kubectl apply -f k8s/deployment.yaml -n medimitra
```

### Step 5: Configure DNS & SSL

1. Point your domain to load balancer IP
2. Install SSL certificate (Let's Encrypt)
3. Configure Nginx reverse proxy

### Step 6: Health Checks

```bash
# Check server health
curl https://api.medimitra.in/health

# Check database
curl https://api.medimitra.in/api/auth/health-db

# Check Redis
curl https://api.medimitra.in/api/auth/health-cache
```

## Monitoring

### Logs

```bash
# Docker Compose
docker-compose logs -f server
docker-compose logs -f client

# Kubernetes
kubectl logs -f deployment/medimitra-server -n medimitra
kubectl logs -f deployment/medimitra-client -n medimitra
```

### Performance Monitoring

1. Set up Sentry for error tracking:
   ```env
   SENTRY_DSN=https://xxxxx@sentry.io/xxxxxx
   ```

2. Configure CloudWatch/Datadog for metrics

3. Set up alerts for:
   - Database connection pool exhaustion
   - High CPU usage
   - Memory leaks
   - API response time > 1s

## Scaling

### Horizontal Scaling

1. **Load Balancer**: Use Nginx/HAProxy to distribute traffic
2. **Database**: Configure read replicas for read operations
3. **Cache**: Scale Redis with cluster mode
4. **API**: Run multiple server instances (12-factor app ready)

### Configuration

```yaml
# docker-compose.yml example
version: '3.8'
services:
  server-1:
    image: medimitra-server:latest
    ports:
      - "5001:5000"
  server-2:
    image: medimitra-server:latest
    ports:
      - "5002:5000"
  nginx:
    image: nginx:latest
    ports:
      - "5000:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
```

## Backups

### Database Backup

```bash
# Full backup
pg_dump medimitra > backup_$(date +%Y%m%d).sql

# Restore
psql medimitra < backup_20240101.sql

# Automated backups (daily)
0 2 * * * pg_dump medimitra > /backups/medimitra_$(date +\%Y\%m\%d).sql
```

### Redis Backup

```bash
# Enable AOF persistence in Redis
echo "appendonly yes" | redis-cli CONFIG SET appendonly yes

# Create backup
redis-cli --rdb /backups/redis_$(date +%Y%m%d).rdb
```

## Security

### SSL/TLS

```bash
# Generate self-signed cert (dev only)
openssl req -x509 -newkey rsa:4096 -nodes -out cert.pem -keyout key.pem -days 365

# Production: Use Let's Encrypt
certbot certonly --standalone -d medimitra.in
```

### Rate Limiting

Configured in environment:
```env
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100  # Per window
```

### Database Encryption

PostgreSQL with pgcrypto:
```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
```

## Troubleshooting

### Cannot connect to database
- Check connection string format
- Verify database credentials
- Ensure database is running: `psql -U medimitra_user -d medimitra -c "SELECT 1"`

### Redis connection errors
- Verify Redis is running: `redis-cli ping`
- Check REDIS_URL format
- Confirm firewall rules

### CORS errors
- Update CORS_ORIGIN in .env to match frontend domain
- Restart server after change

### High memory usage
- Check for memory leaks: `npm install -g heapdump`
- Monitor with: `node --inspect server/dist/app.js`

### Slow queries
- Enable query logging: `SET log_statement = 'all';`
- Analyze with: `EXPLAIN ANALYZE <query>`
- Add indexes as needed

## Rollback Procedure

```bash
# Rollback to previous image
docker-compose down
git checkout <previous-commit>
docker-compose up

# Kubernetes rollback
kubectl rollout history deployment/medimitra-server -n medimitra
kubectl rollout undo deployment/medimitra-server -n medimitra --to-revision=1
```

## Performance Optimization

1. **Frontend**:
   - Enable gzip compression
   - Optimize bundle with webpack
   - Use CDN for static assets
   - Enable browser caching

2. **Backend**:
   - Use connection pooling (configured)
   - Implement query caching with Redis
   - Add database indexes on frequently filtered columns
   - Use pagination for list endpoints

3. **Database**:
   - Regular vacuum/analyze
   - Monitor slow query log
   - Archive old chat messages monthly

---

For support: support@medimitra.in
