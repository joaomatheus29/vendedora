import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { parse as parseCookies } from "cookie";
import { randomUUID } from "crypto";
import type { Express, Request, Response } from "express";
import { decodeJwt } from "jose";
import { upsertUser } from "../db";
import { COOKIE_OPTIONS } from "./cookies";
import { ENV } from "./env";
import { createSessionToken } from "./session";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"];
const CALLBACK_PATH = "/api/auth/google/callback";
const STATE_COOKIE = "__Host-oauth_state";
const STATE_MAX_AGE_MS = 30 * 60 * 1000;

// A hospedagem entrega o endereço público em X-Forwarded-Host ou Host.
// Só o acesso local direto usa HTTP.
export function publicOrigin(req: Request): string {
  const host = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "")
    .split(",")[0]
    .trim();
  return `${/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? "http" : "https"}://${host}`;
}

async function fetchGoogleProfile(code: string, redirectUri: string) {
  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: ENV.googleClientId,
      client_secret: ENV.googleClientSecret,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(
      `Google recusou o código (${response.status} ${body?.error ?? ""})`
    );

  // O token vem direto do Google por HTTPS, o que dispensa conferir a assinatura.
  const claims = decodeJwt(body.id_token);
  if (
    !claims.sub ||
    claims.aud !== ENV.googleClientId ||
    !GOOGLE_ISSUERS.includes(claims.iss ?? "")
  )
    throw new Error("Resposta de login do Google inválida");

  return {
    openId: `google:${claims.sub}`,
    name: typeof claims.name === "string" ? claims.name : null,
    email:
      claims.email_verified === true && typeof claims.email === "string"
        ? claims.email.toLowerCase()
        : null,
  };
}

function loginFailed(
  res: Response,
  reason: "access_denied" | "server_error",
  error?: unknown
) {
  if (error) console.error("[Auth] Falha no login:", error);
  res.redirect(`/?login_error=${reason}`);
}

export function registerOAuthRoutes(app: Express) {
  app.get("/api/auth/google", (req, res) => {
    try {
      const state = randomUUID();
      const url = new URL(GOOGLE_AUTH_URL);
      url.search = new URLSearchParams({
        client_id: ENV.googleClientId,
        redirect_uri: publicOrigin(req) + CALLBACK_PATH,
        response_type: "code",
        scope: "openid email profile",
        prompt: "select_account",
        state,
      }).toString();
      res.cookie(STATE_COOKIE, state, {
        ...COOKIE_OPTIONS,
        maxAge: STATE_MAX_AGE_MS,
      });
      res.redirect(url.toString());
    } catch (error) {
      loginFailed(res, "server_error", error);
    }
  });

  app.get(CALLBACK_PATH, async (req, res) => {
    const { code, state, error } = req.query;
    const expectedState = parseCookies(req.headers.cookie ?? "")[STATE_COOKIE];
    res.clearCookie(STATE_COOKIE, COOKIE_OPTIONS);

    if (error === "access_denied") return loginFailed(res, "access_denied");
    // Sem o cookie de quem começou o login, o link pode ter vindo de outra pessoa.
    if (typeof code !== "string" || !expectedState || state !== expectedState)
      return loginFailed(res, "server_error");

    try {
      const profile = await fetchGoogleProfile(
        code,
        publicOrigin(req) + CALLBACK_PATH
      );
      await upsertUser({
        ...profile,
        loginMethod: "google",
        lastSignedIn: new Date(),
        ...(profile.email && profile.email === ENV.adminEmail
          ? { role: "admin" as const }
          : {}),
      });
      const token = await createSessionToken(profile.openId);
      res.cookie(COOKIE_NAME, token, {
        ...COOKIE_OPTIONS,
        maxAge: ONE_YEAR_MS,
      });
      res.redirect("/");
    } catch (error) {
      loginFailed(res, "server_error", error);
    }
  });
}
