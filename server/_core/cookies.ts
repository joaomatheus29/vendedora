import type { CookieOptions } from "express";

// "lax" porque o Google e a Stripe trazem o visitante de volta por um link comum.
export const COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  path: "/",
  sameSite: "lax",
  secure: true,
};
