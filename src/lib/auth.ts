import { hash, verify } from '@node-rs/argon2';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { nextCookies } from 'better-auth/next-js';
import { emailField, MAX_NAME } from '@/schemas/auth';
import { hasText } from '@/schemas/text';
import { APIError } from 'better-auth/api';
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
  // The app has no profile page, so nothing may change a profile through the API either
  disabledPaths: ['/update-user'],
  databaseHooks: {
    user: {
      create: {
        // Our form checks this too, but Better Auth's own endpoint can be called without it.
        // A wrong name is repaired, not refused, because a Google user cannot change it here: a long one is cut,
        // an empty one becomes the part before the @. Line breaks and characters that turn the text around
        // become spaces, so a name always reads the way it is stored.
        before: async (user) => {
          if (!emailField.safeParse(user.email).success) throw new APIError('BAD_REQUEST', { code: 'INVALID_EMAIL', message: 'Invalid email' });
          const name = (user.name ?? '').replace(/[\p{Cc}\p{Bidi_Control}]/gu, ' ').trim().slice(0, MAX_NAME);
          return { data: { ...user, name: hasText(name) ? name : user.email.split('@')[0], image: null } }; // avatars are initials
        },
      },
    },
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
