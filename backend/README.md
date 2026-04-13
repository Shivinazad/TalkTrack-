# Backend - Talktrack API Server

Express.js backend API server for the Talktrack platform.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment:
```bash
cp .env.example .env
```

3. Setup database:
```bash
npm run migrate:dev
npm run db:seed
```

4. Start development server:
```bash
npm run dev
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token

### Scenarios
- `GET /api/scenarios` - List all scenarios
- `GET /api/scenarios/:id` - Get scenario details
- `POST /api/scenarios/:id/start` - Start practice session

### Sessions
- `GET /api/sessions/:id` - Get session details
- `POST /api/sessions/:id/message` - Send message

### Progress
- `GET /api/progress` - Get user progress dashboard
- `GET /api/progress/:scenarioId` - Get scenario progress

## Environment Variables

```
DATABASE_URL=postgresql://user:password@localhost:5432/talktrack_dev
JWT_SECRET=your-secret-key
OPENAI_API_KEY=sk-your-key
NODE_ENV=development
PORT=5000
```

## Technologies

- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- OpenAI API
- JWT Authentication
