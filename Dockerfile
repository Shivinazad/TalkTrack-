FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Copy backend and build
COPY backend ./backend
COPY packages ./packages
WORKDIR /app/backend
RUN yarn build

# Copy frontend and build
WORKDIR /app
COPY frontend ./frontend
WORKDIR /app/frontend
RUN yarn build

# Setup production runtime
WORKDIR /app
FROM node:18-alpine
WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production

COPY --from=0 /app/backend/dist ./backend/dist
COPY --from=0 /app/frontend/.next ./frontend/.next

EXPOSE 5000 3000

CMD ["node", "backend/dist/index.js"]
