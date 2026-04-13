# Deployment Guide

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- OpenAI API key
- Docker & Docker Compose (optional)

## Local Development

### Quick Start

```bash
# Setup database and install dependencies
bash setup.sh

# Start development servers
yarn dev
```

The local dev stack uses:
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5001`

### Manual Setup

1. Start PostgreSQL:
```bash
docker-compose up -d postgres
```

2. Install dependencies:
```bash
yarn install
```

3. Setup database:
```bash
cd backend
yarn migrate:dev
yarn db:seed
cd ..
```

4. Create `.env.local`:
```bash
cp .env.example .env.local
# Edit with your OpenAI API key
```

5. Start development:
```bash
yarn dev
```

## Production Deployment

### Environment Variables

Set these in your production environment:

**Backend:**
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Strong random secret for JWT
- `OPENAI_API_KEY` - Your OpenAI API key
- `NODE_ENV` - Set to "production"

**Frontend:**
- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_ENV` - Set to "production"

### Recommended Free Stack

For a free auto-deploy setup, use:
- GitHub for source control
- Render for hosting the frontend and backend services
- Neon or Supabase for Postgres

Each push to `main` can trigger a fresh deploy once the repo is connected.

### Docker Deployment

1. Build image:
```bash
docker build -t talktrack:latest .
```

2. Run container:
```bash
docker run -p 3000:3000 -p 5000:5000 \
  -e DATABASE_URL="..." \
  -e JWT_SECRET="..." \
  -e OPENAI_API_KEY="..." \
  talktrack:latest
```

### Cloud Deployment

#### Render (Frontend and Backend)

1. Connect your GitHub repo to Render
2. Create a web service for `frontend` and a web service for `backend`
3. Set `NEXT_PUBLIC_API_URL` in the frontend service to the backend URL
4. Set `DATABASE_URL`, `JWT_SECRET`, and `OPENAI_API_KEY` in the backend service
5. Deploy automatically on push to `main`

#### Alternate Option

You can also connect the frontend to Vercel and the backend to Render if you prefer separate hosting providers. The important part is that both services are linked to GitHub so pushes redeploy automatically.

## Database Management

### Create migration
```bash
cd backend
yarn prisma migrate dev --name <migration-name>
```

### Reset database (dev only)
```bash
cd backend
yarn prisma migrate reset
```

### View database (UI)
```bash
cd backend
yarn prisma studio
```

## Monitoring

### Logs
Backend logs are written to console and can be configured in `src/utils/logger.ts`

### Database
Connect to PostgreSQL:
```bash
psql postgresql://user:password@localhost:5432/talktrack_dev
```

## Performance Optimization

1. **Frontend:** Next.js automatic optimization (image optimization, code splitting)
2. **Backend:** Rate limiting, compression, connection pooling via Prisma
3. **Database:** Indexes on frequently queried columns (userId, scenarioId)

## Security Checklist

- [ ] JWT secret is strong and unique
- [ ] Database password is strong
- [ ] OpenAI API key is rotated regularly
- [ ] HTTPS enabled in production
- [ ] CORS properly configured for your domain
- [ ] Rate limiting enabled
- [ ] Input validation on all endpoints
- [ ] SQL injection protection (Prisma ORM)
- [ ] XSS protection (Next.js CSP)
- [ ] CSRF protection on mutations

## Troubleshooting

### Database connection fails
- Check `DATABASE_URL` is correct
- Ensure PostgreSQL is running
- Check database user permissions

### OpenAI API errors
- Verify API key is valid
- Check rate limits
- Ensure API key has chat completions access

### Frontend can't reach backend
- Check `NEXT_PUBLIC_API_URL` is correct
- Verify backend is running
- Check CORS configuration in backend
