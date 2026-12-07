#!/usr/bin/env bash
# build.sh — Production build script for Render deployment
set -o errexit

# 1. Build the React frontend bundle
cd frontend
npm install --include=dev
npm run build
cd ..

# 2. Install Django dependencies, run migrations, seed demo data, and collect static files
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
python manage.py collectstatic --noinput
