#!/bin/sh
# Starts an isolated admin backend for the end-to-end tests: a throwaway password,
# temporary copies of the course content, and its own port. The real course files
# and backend/.env are never used.
set -e
TMP=$(mktemp -d)
cp ../backend/generated_content/all_topics.json "$TMP/backend_topics.json"
cp "$TMP/backend_topics.json" "$TMP/frontend_topics.json"
export CONTENT_FILE="$TMP/backend_topics.json"
export FRONTEND_CONTENT_FILE="$TMP/frontend_topics.json"
export ADMIN_PASSWORD="e2e-test-only"
export ALLOWED_ORIGINS="http://localhost:4173"
cd ../backend
exec venv/bin/python -c "import app; app.app.run(port=5002)"
