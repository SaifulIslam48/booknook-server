import { createRemoteJWKSet, jwtVerify } from 'jose';
import { HttpError } from '../utils/http.js';

let jwks;
const getJwks = () => (jwks ??= createRemoteJWKSet(new URL(process.env.AUTH_JWKS_URL)));

async function readPayload(token) {
  if (process.env.JWT_SECRET) {
    const key = new TextEncoder().encode(process.env.JWT_SECRET);
    return (await jwtVerify(token, key, { algorithms: ['HS256'] })).payload;
  }

  if (!process.env.AUTH_JWKS_URL) {
    throw new HttpError(500, 'Server auth is not configured');
  }
  const options = process.env.AUTH_ISSUER
    ? { issuer: process.env.AUTH_ISSUER, audience: process.env.AUTH_ISSUER }
    : {};
  return (await jwtVerify(token, getJwks(), options)).payload;
}

export async function verifyJWT(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Unauthorized: missing token' });
  }

  try {
    const payload = await readPayload(token);
    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    if (!email) {
      return res.status(401).json({ message: 'Unauthorized: token has no email' });
    }
    req.user = {
      id: payload.id || payload.sub || null,
      email,
      name: payload.name || email.split('@')[0],
    };
    next();
  } catch (err) {
    if (err instanceof HttpError) return next(err);
    res.status(401).json({ message: 'Unauthorized: invalid or expired token' });
  }
}
