import express from "express";
import { SignJWT } from "jose";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { COOKIE_NAME } from "../shared/const";

const db = vi.hoisted(() => ({
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
}));
vi.mock("./db", () => db);

import { registerOAuthRoutes } from "./_core/oauth";
import { createSessionToken, getSessionUser } from "./_core/session";

const realFetch = globalThis.fetch;
const google = vi.fn();
let server: Server;
let origin: string;

async function idToken(claims: Record<string, unknown> = {}) {
  const token = await new SignJWT({
    iss: "https://accounts.google.com",
    aud: "client-id",
    sub: "123",
    name: "Ana",
    email: "Ana@Example.com",
    email_verified: true,
    ...claims,
  })
    .setProtectedHeader({ alg: "HS256" })
    .sign(new TextEncoder().encode("google"));
  return Response.json({ id_token: token });
}

const get = (path: string, cookie = "") =>
  realFetch(origin + path, { redirect: "manual", headers: { cookie } });

async function finishLogin(cookieState = "s1") {
  return get(
    "/api/auth/google/callback?code=c&state=s1",
    `__Host-oauth_state=${cookieState}`
  );
}

const requestWith = (token: string) =>
  ({ headers: { cookie: `${COOKIE_NAME}=${token}` } }) as never;

beforeAll(async () => {
  vi.stubGlobal("fetch", google);
  const app = express();
  registerOAuthRoutes(app);
  await new Promise<void>(done => (server = app.listen(0, "127.0.0.1", done)));
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("GOOGLE_CLIENT_ID", "client-id");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "client-secret");
  vi.stubEnv("SESSION_SECRET", "x".repeat(32));
  vi.stubEnv("ADMIN_EMAIL", "dona@example.com");
});

afterAll(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  server.close();
});

describe("login com Google", () => {
  it("leva ao Google com o mesmo state do cookie", async () => {
    const response = await get("/api/auth/google");
    const url = new URL(response.headers.get("location")!);
    expect(url.origin).toBe("https://accounts.google.com");
    expect(url.searchParams.get("redirect_uri")).toBe(
      `${origin}/api/auth/google/callback`
    );
    expect(response.headers.get("set-cookie")).toContain(
      `__Host-oauth_state=${url.searchParams.get("state")}`
    );
  });

  it("cria o usuário e uma sessão válida", async () => {
    google.mockResolvedValue(await idToken());
    const response = await finishLogin();
    expect(response.headers.get("location")).toBe("/");
    expect(db.upsertUser).toHaveBeenCalledWith(
      expect.objectContaining({
        openId: "google:123",
        name: "Ana",
        email: "ana@example.com",
      })
    );
    expect(db.upsertUser.mock.calls[0][0]).not.toHaveProperty("role");

    const token = response.headers
      .get("set-cookie")!
      .match(new RegExp(`${COOKIE_NAME}=([^;]+)`))![1];
    db.getUserByOpenId.mockResolvedValue({ id: 7 });
    expect(await getSessionUser(requestWith(token))).toEqual({ id: 7 });
    expect(db.getUserByOpenId).toHaveBeenCalledWith("google:123");
  });

  it.each([
    [true, "admin"],
    [false, undefined],
  ])(
    "só dá acesso de administrador com e-mail verificado (%s)",
    async (verified, role) => {
      google.mockResolvedValue(
        await idToken({ email: "Dona@example.com", email_verified: verified })
      );
      await finishLogin();
      expect(db.upsertUser.mock.calls[0][0].role).toBe(role);
    }
  );

  it("recusa um retorno que não começou neste navegador", async () => {
    const response = await finishLogin("outro");
    expect(response.headers.get("location")).toBe("/?login_error=server_error");
    expect(google).not.toHaveBeenCalled();
  });

  it("recusa um token emitido para outro aplicativo", async () => {
    google.mockResolvedValue(await idToken({ aud: "outro-app" }));
    const response = await finishLogin();
    expect(response.headers.get("location")).toBe("/?login_error=server_error");
    expect(db.upsertUser).not.toHaveBeenCalled();
  });

  it("avisa quando a pessoa cancela", async () => {
    const response = await get("/api/auth/google/callback?error=access_denied");
    expect(response.headers.get("location")).toBe(
      "/?login_error=access_denied"
    );
  });

  it("não aceita sessão assinada com outra chave nem chave curta", async () => {
    const token = await createSessionToken("google:123");
    vi.stubEnv("SESSION_SECRET", "y".repeat(32));
    expect(await getSessionUser(requestWith(token))).toBeNull();
    vi.stubEnv("SESSION_SECRET", "curta");
    expect(() => createSessionToken("google:123")).toThrow("SESSION_SECRET");
  });
});
