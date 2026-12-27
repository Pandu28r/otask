#!/bin/sh
# Starts the app container: .env, packages, database tables, then the dev server.
set -e

[ -f .env ] || cp .env.example .env
if grep -q '^BETTER_AUTH_SECRET=""' .env; then
  secret=$(node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))")
  sed -i "s|^BETTER_AUTH_SECRET=\"\"|BETTER_AUTH_SECRET=\"$secret\"|" .env
fi

# node_modules is a volume, so packages are installed only when package-lock.json changes
if ! cmp -s package-lock.json node_modules/.installed-lock; then
  echo "Installing packages. The first time takes a few minutes, with no output in between."
  npm ci
  cp package-lock.json node_modules/.installed-lock
fi

npx prisma generate
npx prisma migrate deploy
exec npm run dev
