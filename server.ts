import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const PRIVATE_ASSETS_DIR = path.resolve(__dirname, 'private_assets');
const DIST_DIR = path.resolve(__dirname, 'dist');

const SESSION_COOKIE_NAME = 'saba_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

// Allowed private image assets served strictly to authenticated sessions
const ALLOWED_MEDIA_FILES = new Set([
  'saba-dp.png',
  'saba-album.png',
  'saba-album-second.png',
]);

const VALID_FRIENDSHIP_OPTIONS = new Set([
  'Yes, forever! ♡',
  'Of course, always!',
  "Let's make it even stronger.",
  "I'm not sure yet.",
]);

// One-time owner-claimed hashed password fallback (only active if SITE_PASSWORD env var is unset)
interface HashedPasswordRecord {
  salt: Buffer;
  hash: Buffer;
}
let claimedPasswordRecord: HashedPasswordRecord | null = null;

function getConfiguredSitePassword(): string | null {
  const value = process.env.SITE_PASSWORD;
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return null;
}

function isPasswordConfigured(): boolean {
  return getConfiguredSitePassword() !== null || claimedPasswordRecord !== null;
}

function verifyPasswordConstantTime(candidate: string): boolean {
  if (typeof candidate !== 'string' || candidate.length === 0 || candidate.length > 256) {
    return false;
  }

  // Configured server-side environment variable always takes precedence
  const envPassword = getConfiguredSitePassword();
  if (envPassword !== null) {
    const candidateDigest = crypto.createHash('sha256').update(candidate, 'utf8').digest();
    const expectedDigest = crypto.createHash('sha256').update(envPassword, 'utf8').digest();
    return crypto.timingSafeEqual(candidateDigest, expectedDigest);
  }

  if (claimedPasswordRecord !== null) {
    const derived = crypto.scryptSync(candidate, claimedPasswordRecord.salt, 64);
    return crypto.timingSafeEqual(derived, claimedPasswordRecord.hash);
  }

  return false;
}

// --- Signed HttpOnly Session Tokens ---
interface SessionPayload {
  sub: 'saba';
  iat: number;
  exp: number;
  nonce: string;
}

function createSignedSessionToken(): string {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: 'saba',
    iat: now,
    exp: now + SESSION_TTL_SECONDS * 1000,
    nonce: crypto.randomBytes(12).toString('base64url'),
  };
  const payloadEncoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadEncoded)
    .digest('base64url');
  return `${payloadEncoded}.${signature}`;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    if (key) {
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const dotIndex = token.indexOf('.');
  if (dotIndex === -1) return false;

  const payloadEncoded = token.slice(0, dotIndex);
  const providedSig = token.slice(dotIndex + 1);
  if (!payloadEncoded || !providedSig) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadEncoded)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadEncoded, 'base64url').toString('utf8')
    ) as Partial<SessionPayload>;
    if (parsed.sub !== 'saba') return false;
    if (typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

function isRequestAuthenticated(req: Request): boolean {
  const cookies = parseCookies(req.headers.cookie);
  return verifySessionToken(cookies[SESSION_COOKIE_NAME]);
}

function setSessionCookie(res: Response, token: string): void {
  const cookieAttrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ].join('; ');
  res.setHeader('Set-Cookie', cookieAttrs);
}

function clearSessionCookie(res: Response): void {
  const cookieAttrs = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
    'Max-Age=0',
  ].join('; ');
  res.setHeader('Set-Cookie', cookieAttrs);
}

// --- Same-Origin / CSRF Verification on Mutating Routes ---
function verifySameOriginOrHeader(req: Request, res: Response, next: NextFunction): void {
  const originHeader = req.headers.origin;
  const hostHeader = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
  const xRequestedWith = req.headers['x-requested-with'];

  if (originHeader && hostHeader) {
    try {
      const originHost = new URL(originHeader).host;
      const expectedHost = hostHeader.split(',')[0].trim();
      if (originHost !== expectedHost) {
        res.status(403).json({ error: 'Cross-origin request rejected.' });
        return;
      }
      next();
      return;
    } catch {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
  }

  if (xRequestedWith === 'XMLHttpRequest') {
    next();
    return;
  }

  res.status(403).json({ error: 'Missing required request verification header.' });
}

// --- Sliding-Window Rate Limiter for Incorrect Password Attempts ---
const RATE_LIMIT_MAX_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_TRACKED_IPS = 2000;

interface RateLimitEntry {
  attempts: number[];
}

const failedAttemptsByIp = new Map<string, RateLimitEntry>();

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function getRateLimitStatus(ip: string): {
  blocked: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
} {
  const now = Date.now();
  const entry = failedAttemptsByIp.get(ip);
  if (!entry) {
    return {
      blocked: false,
      retryAfterSeconds: 0,
      remainingAttempts: RATE_LIMIT_MAX_ATTEMPTS,
    };
  }

  const recent = entry.attempts.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length === 0) {
    failedAttemptsByIp.delete(ip);
    return {
      blocked: false,
      retryAfterSeconds: 0,
      remainingAttempts: RATE_LIMIT_MAX_ATTEMPTS,
    };
  }

  entry.attempts = recent;

  if (recent.length >= RATE_LIMIT_MAX_ATTEMPTS) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    return {
      blocked: true,
      retryAfterSeconds,
      remainingAttempts: 0,
    };
  }

  return {
    blocked: false,
    retryAfterSeconds: 0,
    remainingAttempts: RATE_LIMIT_MAX_ATTEMPTS - recent.length,
  };
}

function recordFailedAttempt(ip: string): { remainingAttempts: number; blocked: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  if (failedAttemptsByIp.size >= MAX_TRACKED_IPS) {
    const firstKey = failedAttemptsByIp.keys().next().value;
    if (firstKey) failedAttemptsByIp.delete(firstKey);
  }
  const existing = failedAttemptsByIp.get(ip);
  const recent = existing
    ? existing.attempts.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS)
    : [];
  recent.push(now);
  failedAttemptsByIp.set(ip, { attempts: recent });

  if (recent.length >= RATE_LIMIT_MAX_ATTEMPTS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((recent[0] + RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    return { remainingAttempts: 0, blocked: true, retryAfterSeconds };
  }

  return {
    remainingAttempts: RATE_LIMIT_MAX_ATTEMPTS - recent.length,
    blocked: false,
    retryAfterSeconds: 0,
  };
}

function clearFailedAttempts(ip: string): void {
  failedAttemptsByIp.delete(ip);
}

// --- Authenticated Route Guard ---
function requireAuthenticatedSession(req: Request, res: Response, next: NextFunction): void {
  if (!isRequestAuthenticated(req)) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  next();
}

// --- Protected Private Experience Data (Only delivered after server-side unlock) ---
const PRIVATE_EXPERIENCE_CONTENT = {
  portraitUrl: '/api/private/media/saba-dp.png',
  backdropUrl: '/api/private/media/saba-album.png',
  albumFrames: [
    {
      id: 'primary',
      src: '/api/private/media/saba-album-second.png',
      label: 'Memory I',
      alt: 'Saba golden sunset moments photo collage album',
    },
    {
      id: 'second',
      src: '/api/private/media/saba-album.png',
      label: 'Memory II',
      alt: 'Saba cinematic golden-hour double-exposure friendship photo album',
    },
  ],
  letter: {
    salutation: 'Dear Saba,',
    paragraphs: [
      "After a long time, I finally found a friend like you, and I'm genuinely happy to have you in my life.",
      'One thing I really like about you is that whenever I talk to you, I feel better and happier. Somehow, our conversations give me positive energy and motivate me to do something new and creative.',
      "Having a female best friend is special in its own way, and I'm glad I found someone like you with whom I can share my thoughts and simply be myself.",
      "This little website is just my way of expressing how much I appreciate our friendship. I hope you like the design, the little surprises, and everything I've created for you.",
      'I hope everything is going well in your life and that our friendship always remains this beautiful.',
      'Keep smiling, stay happy, and never change the wonderful person you are.',
    ],
    closing: 'Best Friends, Forever & Always. ♡',
  },
};

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);

  // Security headers (no X-Frame-Options so AI Studio preview iframe works seamlessly)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  // 1. Check current HttpOnly session status
  app.get('/api/auth/session', (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    res.json({
      authenticated: isRequestAuthenticated(req),
      passwordConfigured: isPasswordConfigured(),
      envPasswordConfigured: getConfiguredSitePassword() !== null,
    });
  });

  // 2. First-run one-time owner password claim (only enabled when SITE_PASSWORD env var is unset and unclaimed)
  app.post('/api/auth/setup', verifySameOriginOrHeader, (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');

    if (getConfiguredSitePassword() !== null || claimedPasswordRecord !== null) {
      res.status(403).json({
        error: 'Entrance password is already configured on the server.',
      });
      return;
    }

    const rawPassword = req.body?.password;
    if (typeof rawPassword !== 'string' || rawPassword.length < 4 || rawPassword.length > 128) {
      res.status(400).json({
        error: 'Please enter a password between 4 and 128 characters.',
      });
      return;
    }

    const salt = crypto.randomBytes(16);
    const hash = crypto.scryptSync(rawPassword, salt, 64);
    claimedPasswordRecord = { salt, hash };

    res.status(200).json({
      configured: true,
    });
  });

  // 3. Case-sensitive server-side password unlock with rate limiting & HttpOnly session cookie
  app.post('/api/auth/unlock', verifySameOriginOrHeader, (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');

    if (!isPasswordConfigured()) {
      res.status(503).json({
        error: 'Entrance password has not been configured on the server yet.',
        passwordConfigured: false,
      });
      return;
    }

    const clientIp = getClientIp(req);
    const limitStatus = getRateLimitStatus(clientIp);
    if (limitStatus.blocked) {
      res.setHeader('Retry-After', String(limitStatus.retryAfterSeconds));
      res.status(429).json({
        error: `Too many incorrect attempts. Please wait ${Math.ceil(limitStatus.retryAfterSeconds / 60)} minute(s) and try again. ♡`,
        retryAfterSeconds: limitStatus.retryAfterSeconds,
      });
      return;
    }

    const candidate = req.body?.password;
    if (typeof candidate !== 'string' || candidate.length === 0) {
      res.status(400).json({
        error: "Oops! That's not the secret password. Try again. ♡",
      });
      return;
    }

    if (!verifyPasswordConstantTime(candidate)) {
      const updatedLimit = recordFailedAttempt(clientIp);
      if (updatedLimit.blocked) {
        res.setHeader('Retry-After', String(updatedLimit.retryAfterSeconds));
        res.status(429).json({
          error: `Too many incorrect attempts. Please wait ${Math.ceil(updatedLimit.retryAfterSeconds / 60)} minute(s) and try again. ♡`,
          retryAfterSeconds: updatedLimit.retryAfterSeconds,
        });
        return;
      }

      res.status(401).json({
        error: "Oops! That's not the secret password. Try again. ♡",
        remainingAttempts: updatedLimit.remainingAttempts,
      });
      return;
    }

    clearFailedAttempts(clientIp);
    const sessionToken = createSignedSessionToken();
    setSessionCookie(res, sessionToken);

    res.status(200).json({
      authenticated: true,
    });
  });

  // 4. Logout / clear session cookie
  app.post('/api/auth/logout', verifySameOriginOrHeader, (_req, res) => {
    clearSessionCookie(res);
    res.status(200).json({ authenticated: false });
  });

  // 5. Protected private content endpoint (blocked for unauthenticated callers)
  app.get('/api/private/content', requireAuthenticatedSession, (_req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    res.status(200).json(PRIVATE_EXPERIENCE_CONTENT);
  });

  // 6. Protected private media endpoint (strictly allowlisted + path-confined + session-verified)
  app.get('/api/private/media/:filename', requireAuthenticatedSession, (req, res) => {
    const requestedFile = req.params.filename;
    if (typeof requestedFile !== 'string' || !ALLOWED_MEDIA_FILES.has(requestedFile)) {
      res.status(404).json({ error: 'Not found.' });
      return;
    }

    const resolvedPath = path.resolve(PRIVATE_ASSETS_DIR, requestedFile);
    if (!resolvedPath.startsWith(PRIVATE_ASSETS_DIR + path.sep)) {
      res.status(403).json({ error: 'Forbidden.' });
      return;
    }

    if (!fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'Media asset unavailable.' });
      return;
    }

    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Content-Type', 'image/png');
    res.sendFile(resolvedPath);
  });

  // 7. Protected feedback submission verification endpoint (prevents unauthenticated feedback submission)
  app.post(
    '/api/private/feedback',
    verifySameOriginOrHeader,
    requireAuthenticatedSession,
    (req, res) => {
      res.setHeader('Cache-Control', 'private, no-store');

      const friendshipAnswer =
        typeof req.body?.friendship_answer === 'string'
          ? req.body.friendship_answer.trim()
          : '';
      const rating = Number(req.body?.rating);
      const message =
        typeof req.body?.message === 'string' ? req.body.message.trim() : '';

      if (!VALID_FRIENDSHIP_OPTIONS.has(friendshipAnswer)) {
        res.status(400).json({ error: 'Please choose a valid answer for the first question.' });
        return;
      }

      if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
        res.status(400).json({ error: 'Please select a friendship rating from 1 to 10.' });
        return;
      }

      if (!message || message.length > 1500) {
        res.status(400).json({
          error: 'Please write a message between 1 and 1500 characters.',
        });
        return;
      }

      res.status(200).json({
        authorized: true,
        verifiedAt: new Date().toISOString(),
      });
    }
  );

  // Return 404 JSON for unknown /api/* routes instead of serving SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  // Mount Vite middleware in development or static dist/ in production
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(DIST_DIR, {
        index: false,
      })
    );
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
