import { hash, verify } from '@node-rs/argon2';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { nextCookies } from 'better-auth/next-js';
import { db } from './db';

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;

/** The app also runs without Google credentials. The button is shown but disabled then, with a note. */
export const googleEnabled = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: 'postgresql' }),
  user: {
    additionalFields: {
      // input: false, so nobody can sign up as an admin
      role: { type: 'string', input: false, required: false },
    },
    deleteUser: { enabled: false },
  },
  account: {
    encryptOAuthTokens: true,
    // Never merge a Google login into an existing password account
    accountLinking: { disableImplicitLinking: true },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    password: {
      hash: (password) => hash(password), // argon2id by default
      verify: ({ hash: stored, password }) => verify(stored, password),
    },
  },
  socialProviders: googleEnabled
    ? { google: { clientId: GOOGLE_CLIENT_ID!, clientSecret: GOOGLE_CLIENT_SECRET!, prompt: 'select_account' } } // always asks which Google account
    : {},
  // For failures where Better Auth no longer knows our own errorCallbackURL
  onAPIError: { errorURL: '/login' },
  plugins: [nextCookies()], // must stay last
});
