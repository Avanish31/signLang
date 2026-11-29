import crypto from 'crypto';

export const SESSION_COOKIE_NAME = 'classassist_session';
export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET environment variable must be set in production.');
  }
  return 'dev-insecure-classassist-secret-change-me';
}

function signPayload(encodedPayload) {
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(encodedPayload)
    .digest('base64url');
}

/**
 * Create an HMAC-SHA256 signed session token containing the user ID and expiry.
 */
export function createSessionToken(userId) {
  const payload = {
    sub: String(userId),
    exp: Date.now() + SESSION_MAX_AGE_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

/**
 * Verify an HMAC-SHA256 signed session token and return the decoded payload, or null if invalid/expired.
 */
export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expectedSig = signPayload(encoded);
  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');

  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload?.sub || typeof payload.exp !== 'number' || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_MS,
  };
}

export function setSessionCookie(res, userId) {
  const token = createSessionToken(userId);
  res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions());
}

export function clearSessionCookie(res) {
  const { maxAge: _maxAge, ...clearOpts } = getCookieOptions();
  res.clearCookie(SESSION_COOKIE_NAME, clearOpts);
}
