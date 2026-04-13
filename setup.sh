#!/bin/bash

# Setup script for Talktrack

echo "🚀 Starting Talktrack setup..."

# Check for required tools
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi

if ! command -v yarn &> /dev/null; then
    echo "❌ Yarn not found. Please install Yarn 3.6+"
    exit 1
fi

if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Please install Docker"
    exit 1
fi

# Start PostgreSQL
echo "📦 Starting PostgreSQL..."
docker-compose up -d postgres
sleep 5

# Install dependencies
echo "📥 Installing dependencies..."
yarn install

# Setup backend database
echo "🗄️  Setting up database..."
cd backend
yarn migrate:dev
yarn db:seed
cd ..

# Environment setup
echo "⚙️  Setting up environment..."
cp .env.example .env.local

echo ""
echo "✅ Setup complete!"
echo ""
echo "Start development with: yarn dev"
echo "Frontend runs on: http://localhost:3000"
echo "Backend runs on: http://localhost:5000"
echo ""
echo "Don't forget to set your OpenAI API key in .env.local"
