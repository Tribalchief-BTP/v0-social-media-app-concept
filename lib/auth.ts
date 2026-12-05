import { waitUntil } from '@vercel/functions';
import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { MongoClient, ObjectId } from 'mongodb';
import { getConnectedMongoClient, MONGO_DATABASE_NAME } from '@/lib/mongo-store';

const emailHtmlEscapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const emailHtmlEscape = (value: string) => value.replace(/[&<>"']/g, (character) => emailHtmlEscapes[character]);

async function sendVerificationEmail(email: string, name: string, url: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.RESEND_EMAIL_DOMAIN?.trim();
  if (!apiKey || !sender || /[\r\n<>]/.test(sender)) {
    throw new Error('Resend email delivery is not configured.');
  }

  const from = sender.includes('@') ? sender : `Championbandwagon <noreply@${sender}>`;
  const safeName = emailHtmlEscape(name || 'there');
  const safeUrl = emailHtmlEscape(url);
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: 'Verify your Championbandwagon profile',
      text: `Hi ${name || 'there'},\n\nVerify your email address to activate your Championbandwagon profile: ${url}\n\nIf you did not create this account, you can ignore this message.`,
      html: `<main style="font-family:Arial,sans-serif;line-height:1.6;color:#12352a"><h1>Welcome to Championbandwagon</h1><p>Hi ${safeName},</p><p>Verify your email address to activate your profile and join the community.</p><p><a href="${safeUrl}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#065f46;color:#fff;text-decoration:none;font-weight:700">Verify email</a></p><p>If you did not create this account, you can ignore this message.</p></main>`,
    }),
  });

  if (!response.ok) throw new Error(`Resend rejected the verification email (${response.status}).`);
}

function createAuth(mongoClient: MongoClient) {
  return betterAuth({
  database: mongodbAdapter(mongoClient.db(MONGO_DATABASE_NAME), { client: mongoClient }),
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    requireEmailVerification: true,
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60,
    sendVerificationEmail: async ({ user, url }) => {
      waitUntil(sendVerificationEmail(user.email, user.name, url).catch((error) => {
        console.error('Verification email delivery failed:', error instanceof Error ? error.message : 'Unknown error');
      }));
    },
  },
  trustedOrigins: [
    ...(process.env.NODE_ENV === 'development'
      ? [
          'http://localhost:3000',
          ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
          ...(process.env.V0_DEV_APP_URL ? [process.env.V0_DEV_APP_URL] : []),
          ...(process.env.V0_BUILD_URL ? [process.env.V0_BUILD_URL] : []),
          ...(process.env.V0_SANDBOX_URL ? [process.env.V0_SANDBOX_URL] : []),
        ]
      : []),
    ...(process.env.NODE_ENV === 'production'
      ? [
          ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
          ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
            : []),
        ]
      : []),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  advanced: {
    database: {
      generateId: () => new ObjectId().toHexString(),
    },
    ...(process.env.NODE_ENV === 'development'
      ? {
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        }
      : {}),
  },
  });
}

export type Auth = ReturnType<typeof createAuth>;
let cachedAuth: { client: MongoClient; auth: Auth } | undefined;

export async function getAuth(): Promise<Auth> {
  const client = await getConnectedMongoClient();
  if (!cachedAuth || cachedAuth.client !== client) {
    cachedAuth = { client, auth: createAuth(client) };
  }
  return cachedAuth.auth;
}
