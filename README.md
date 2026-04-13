# Talktrack

An AI simulation platform where managers practice difficult conversations before they happen in real life.

## Features

- **Scenario Library**: 5 core scenarios covering performance reviews, conflict mediation, difficult feedback, and terminations
- **Emotional AI Role-Player**: Responds with realistic emotional reactions (defensiveness, deflection, silence, tears)
- **Progress Tracking**: Identifies weak spots across practice sessions and measures improvement over time
- **Real-time Feedback**: Provides coaching insights after each practice conversation
- **Multi-tenant Support**: Team and individual pricing models

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **AI Integration**: OpenAI API for role-player responses
- **Authentication**: JWT with bcrypt password hashing
- **Deployment**: Docker, Kubernetes-ready

## Project Structure

```
talktrack/
├── frontend/          # Next.js React frontend
├── backend/           # Express API server
├── packages/          # Shared utilities and types
├── docker-compose.yml # Local development environment
└── README.md         # This file
```

## Getting Started

### Prerequisites

- Node.js 18+
- Yarn 3.6+
- PostgreSQL 14+
- OpenAI API key

### Installation

1. Clone and install dependencies:
```bash
yarn install
```

2. Configure environment variables:
```bash
cp .env.example .env.local
```

3. Set up the database:
```bash
yarn workspace backend migrate:dev
```

4. Start development servers:
```bash
yarn dev
```

Frontend runs on `http://localhost:3000`
Backend runs on `http://localhost:5000`

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/talktrack
JWT_SECRET=your-secret-key
OPENAI_API_KEY=sk-...
OPENAI_ORG_ID=org-...
NODE_ENV=development
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_ENV=development
```

## Development

### Running the dev environment
```bash
yarn dev
```

### Building for production
```bash
yarn build
```

### Type checking
```bash
yarn type-check
```

### Linting
```bash
yarn lint
```

## Architecture

### Frontend
- Scenario selection and practice interface
- Progress dashboard with analytics
- User authentication and onboarding
- Real-time conversation UI

### Backend
- RESTful API endpoints
- WebSocket for real-time conversation
- AI orchestration with OpenAI
- Progress tracking and analytics
- User and scenario management

### Database
- User accounts and authentication
- Scenario definitions and variants
- Practice session recordings
- Progress metrics and benchmarks
- Team and organization management

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token

### Scenarios
- `GET /api/scenarios` - List all scenarios
- `GET /api/scenarios/:id` - Get scenario details
- `POST /api/scenarios/:id/start` - Start practice session

### Sessions
- `POST /api/sessions` - Create session
- `GET /api/sessions/:id` - Get session details
- `POST /api/sessions/:id/message` - Send message in session
- `GET /api/sessions` - List user's sessions

### Progress
- `GET /api/progress` - Get progress dashboard
- `GET /api/progress/:scenarioId` - Get scenario-specific progress

## Deployment

### Docker
```bash
docker-compose up -d
```

### Production
Deployment configurations for Vercel (frontend) and Railway/Heroku (backend) are pre-configured. See deployment documentation for details.

## Core Scenarios

1. **Performance Review** - Delivering critical feedback during annual review
2. **Termination** - Having the termination conversation
3. **Conflict Mediation** - Resolving team conflicts
4. **Difficult Feedback** - Real-time feedback on problematic behavior
5. **Career Conversation** - Discussing growth, development, or career pivot

## Metrics

Success measured by:
- Return rate after practice (did managers replay after a real conversation went sideways?)
- Scenario completion rate
- Progress improvement over 10+ sessions
- User satisfaction and confidence scores

## Contributing

1. Create a branch: `git checkout -b feature/your-feature`
2. Make changes and test
3. Submit a pull request

## License

Proprietary - All rights reserved

## Contact

Built with ❤️ for managers who dread difficult conversations.
