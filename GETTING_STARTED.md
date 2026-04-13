# Getting Started with Talktrack

## Project Overview

Talktrack is a full-stack AI simulation platform where managers practice difficult conversations. The architecture includes:

- **Frontend:** Next.js 14 (React, TypeScript, Tailwind CSS)
- **Backend:** Express.js (Node.js, TypeScript)
- **Database:** PostgreSQL with Prisma ORM
- **AI:** OpenAI GPT-4 for role-player responses

## Project Structure

```
talktrack/
├── frontend/                 # Next.js React application
│   ├── app/                 # App router pages
│   ├── components/          # Reusable React components
│   ├── lib/                 # Utilities (API client, auth store)
│   ├── styles/              # Global CSS and Tailwind
│   └── package.json
├── backend/                 # Express API server
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Business logic
│   │   ├── middleware/     # Auth, validation, error handling
│   │   ├── utils/          # Helpers (auth, OpenAI, logger)
│   │   ├── types/          # TypeScript types
│   │   └── index.ts        # Main server file
│   ├── prisma/
│   │   ├── schema.prisma   # Database schema
│   │   └── seed.ts         # Seed data (5 scenarios + AI characters)
│   └── package.json
├── packages/               # Shared packages (future)
├── docker-compose.yml      # Local PostgreSQL
├── Dockerfile             # Production build
└── README.md
```

## Quick Start (5 minutes)

### 1. Prerequisites
- Node.js 18+
- Yarn 3.6+
- Docker (for PostgreSQL)
- OpenAI API key (get at https://platform.openai.com/)

### 2. Setup
```bash
cd talktrack

# Start PostgreSQL
docker-compose up -d postgres

# Install all dependencies
yarn install

# Setup database
cd backend
yarn migrate:dev
yarn db:seed
cd ..

# Configure environment
cp .env.example .env.local
# Edit .env.local and add your OpenAI API key
```

### 3. Run
```bash
yarn dev
```

- Frontend: http://localhost:3000
- Backend: http://localhost:5001

## Key Features Implemented

### Authentication
- User registration and login with JWT
- Password hashing with bcrypt
- Protected API endpoints

### Scenarios (5 Core)
1. **Performance Review** - Delivering critical feedback (Intermediate)
2. **Termination** - Handling termination conversations (Advanced)
3. **Conflict Mediation** - Resolving team conflicts (Intermediate)
4. **Difficult Feedback** - Real-time behavior feedback (Beginner)
5. **Career Conversation** - Growth & development talks (Beginner)

### AI Role-Player
- GPT-4 powered realistic responses
- Emotional state tracking (defensive, sad, listening, etc.)
- Context-aware character behavior
- Real-time feedback generation

### Progress Tracking
- Session history and scoring
- Improvement metrics by scenario
- Dashboard with analytics
- Best scores and attempt tracking

### User Experience
- Clean, intuitive UI with Tailwind CSS
- Real-time conversation interface
- Progress visualization with charts
- Mobile responsive design

## API Endpoints

### Auth
```
POST   /api/auth/register         - Create account
POST   /api/auth/login            - Login
POST   /api/auth/refresh          - Refresh token
```

### Scenarios
```
GET    /api/scenarios             - List all scenarios
GET    /api/scenarios/:id         - Get scenario details
POST   /api/scenarios/:id/start   - Start practice session
```

### Sessions
```
GET    /api/sessions/:id          - Get session details
POST   /api/sessions/:id/message  - Send user message → get AI response
```

### Progress
```
GET    /api/progress              - Get user dashboard
GET    /api/progress/:scenarioId  - Get scenario stats
```

## Development Workflow

### Running Tests
```bash
yarn test
```

### Type Checking
```bash
yarn type-check
```

### Linting
```bash
yarn lint
```

### Format Code
```bash
yarn format
```

### Database Management
```bash
# Create migration
cd backend && yarn prisma migrate dev --name <name>

# View database UI
cd backend && yarn prisma studio

# Reset database (dev only)
cd backend && yarn prisma migrate reset
```

## Important Configuration

### Environment Variables (`.env.local`)
```
DATABASE_URL=postgresql://talktrack_user:talktrack_password@localhost:5432/talktrack_dev
JWT_SECRET=your-super-secret-key
OPENAI_API_KEY=sk-your-api-key
NEXT_PUBLIC_API_URL=http://localhost:5001
NODE_ENV=development
```

### Database
- Automatically created when you run `yarn migrate:dev`
- Seeded with 5 AI characters and 5 scenarios
- Based on PostgreSQL 15

### Frontend Config
- TypeScript strict mode enabled
- Tailwind CSS for styling
- Next.js app router
- Client-side auth state with Zustand

### Backend Config
- TypeScript strict mode
- Express with full middleware stack
- Rate limiting, CORS, compression
- Structured logging with Winston

## Next Steps

1. **Customize Scenarios:** Edit scenarios in `backend/prisma/seed.ts`
2. **Enhance AI:** Adjust prompts in `backend/src/utils/openai.ts`
3. **Add Analytics:** Implement custom metrics in `backend/src/services/progress.ts`
4. **Deploy:** Follow [DEPLOYMENT.md](./DEPLOYMENT.md)

## Common Tasks

### Add New Scenario
1. Create AI Character in database
2. Add Scenario in `backend/prisma/seed.ts`
3. Run `yarn migrate:dev` and `yarn db:seed`

### Change AI Behavior
1. Edit character personality in seed data
2. Modify system prompt in `backend/src/utils/openai.ts`
3. Redeploy

### Deploy to Vercel (Frontend)
```bash
vercel deploy
```

### Deploy to Railway (Backend)
```bash
railway up
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `DATABASE_URL not set` | Copy `.env.example` to `.env.local` and update |
| `Cannot connect to port 5432` | Run `docker-compose up -d postgres` |
| `OpenAI API errors` | Verify API key is valid at https://platform.openai.com/account/api-keys |
| `Migrations fail` | Run `yarn prisma migrate reset` in backend/ |
| `Module not found` | Run `yarn install` in project root |

## Production Checklist

- [ ] Set strong JWT secret
- [ ] Configure PostgreSQL on production server
- [ ] Deploy frontend to Vercel or similar
- [ ] Deploy backend to Railway, Heroku, or own server
- [ ] Setup automated backups for database
- [ ] Configure HTTPS/SSL
- [ ] Set up monitoring and logging
- [ ] Configure email notifications (optional)
- [ ] Test full user flow end-to-end
- [ ] Document deployment and runbooks

## Support

For issues, questions, or feature requests, check:
- [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment questions
- Backend [README.md](./backend/README.md) for API details
- Frontend [package.json](./frontend/package.json) for dependencies

---

**Ready to practice? The app is ready to be published!** 🚀
