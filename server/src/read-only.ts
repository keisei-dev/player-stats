import type { RequestHandler } from "express";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// The public deployment has no login, so it must not accept writes.
// Vercel sets VERCEL on its own. Local development keeps full CRUD.
export function isReadOnly(): boolean {
  return Boolean(process.env.VERCEL);
}

export const blockWritesWhenReadOnly: RequestHandler = (req, res, next) => {
  if (!isReadOnly() || SAFE_METHODS.has(req.method)) return next();
  res.status(403).json({ error: "This public demo is read-only" });
};
