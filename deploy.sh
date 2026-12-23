#!/bin/bash

# Kenshop Deployment Script
echo "🚀 Starting Kenshop deployment..."

# Step 1: Install dependencies
echo "📦 Installing dependencies..."
npm install

# Step 2: Build the project
echo "🔨 Building project..."
npm run build

# Step 3: Verify build was successful
if [ ! -d "dist" ]; then
  echo "❌ Build failed!"
  exit 1
fi

echo "✅ Build successful!"

# Step 4: Git commit and push
echo "📤 Pushing to GitHub..."
git add -A
git commit -m "Deploy: Fix Supabase URL and rebuild" || echo "No changes to commit"
git push

echo "✅ Pushed to GitHub!"
echo ""
echo "🎉 Deployment initiated!"
echo ""
echo "⚠️  IMPORTANT: You still need to manually update Netlify environment variables:"
echo "1. Go to https://app.netlify.com"
echo "2. Click your 'kenshop1' site"
echo "3. Site settings → Build & deploy → Environment"
echo "4. Edit VITE_SUPABASE_URL = https://gqrkjzohowfozliawifg.supabase.co (WITHOUT /rest/v1/)"
echo "5. Edit VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
echo "6. Click Deploys → Trigger deploy"
echo ""
echo "Then check: https://kenshop1.netlify.app/"
