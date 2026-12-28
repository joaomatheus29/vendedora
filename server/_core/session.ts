import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { parse as parseCookies } from "cookie";
import type { Request } from "express";
import { SignJWT, jwtVerify } from "jose";
import type { User } from "../../drizzle/schema";
import { getUserByOpenId } from "../db";
import { ENV } from "./env";

export function createSessionToken(openId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(openId)
    .setIssuedAt()
    .setExpirationTime(new Date(Date.now() + ONE_YEAR_MS))
    .sign(ENV.sessionSecret);
}

export async function getSessionUser(req: Request): Promise<User | null> {
  const token = parseCookies(req.headers.cookie ?? "")[COOKIE_NAME];
  if (!token) return null;
  const secret = ENV.sessionSecret;
  const openId = await jwtVerify(token, secret, { algorithms: ["HS256"] }).then(
    ({ payload }) => payload.sub,
    () => undefined
  );
  return openId ? ((await getUserByOpenId(openId)) ?? null) : null;
}
