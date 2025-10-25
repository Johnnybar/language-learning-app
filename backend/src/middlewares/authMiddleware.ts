import type { Request, Response, NextFunction } from 'express';
import { getSupabaseClient, isMockSupabaseEnabled } from '../services/dbService.ts';

/**
 * Verifies Supabase user based on the Bearer token sent by the frontend.
 * The frontend should forward supabase.auth.getSession()?.access_token.
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  // In mock mode, bypass auth and inject a mock user for local development.
  if (isMockSupabaseEnabled()) {
    (req as any).user = { id: 'mock-user', email: 'mock@example.com' };
    return next();
  }

  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing Bearer token' });

  try {
    const supabase = getSupabaseClient();
    // Lightweight check: load user via getUser
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) return res.status(401).json({ error: 'Invalid token' });
    (req as any).user = data.user;
    next();
  } catch (e) {
    next(e);
  }
}
