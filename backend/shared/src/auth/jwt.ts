import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env';

export interface JWTPayload {
  sub: string; // user ID
  email: string;
  role: 'ADMIN' | 'DRIVER';
  iat?: number;
  exp?: number;
}

export function signToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  const env = getEnv();
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: '1h',
    issuer: 'trackit',
  });
}

export function verifyToken(token: string): JWTPayload {
  const env = getEnv();
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      issuer: 'trackit',
    }) as JWTPayload;
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}

export function extractTokenFromHeader(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}
