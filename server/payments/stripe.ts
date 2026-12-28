import crypto from "node:crypto";
import { TRPCError } from "@trpc/server";
import type { Request } from "express";
import { publicOrigin } from "../_core/oauth";

export type StripeObject = Record<string, any>;

const STRIPE_API_URL = "https://api.stripe.com/v1";
const SIGNATURE_TOLERANCE_SECONDS = 300;

function requireEnv(name: "STRIPE_SECRET_KEY" | "STRIPE_WEBHOOK_SECRET") {
  const value = process.env[name];
  if (!value) throw new Error(`${name} não está configurada neste ambiente`);
  return value;
}

export const getWebhookSecret = () => requireEnv("STRIPE_WEBHOOK_SECRET");

export function isStripeTestMode() {
  return /^(sk|rk)_test_/.test(process.env.STRIPE_SECRET_KEY ?? "");
}

export function getString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

type StripeRequest = {
  method?: "GET" | "POST";
  params?: Record<string, string | number | boolean>;
  /** Mensagem mostrada ao usuário. O erro original da Stripe nunca sai do servidor. */
  failureMessage: string;
};

export async function stripeRequest(
  path: string,
  { method = "POST", params, failureMessage }: StripeRequest
) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${requireEnv("STRIPE_SECRET_KEY")}`,
  };
  if (method === "POST") {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    headers["Idempotency-Key"] = crypto.randomUUID();
  }
  const body = params
    ? new URLSearchParams(
        Object.entries(params).map(([key, value]) => [key, String(value)])
      ).toString()
    : undefined;

  const response = await fetch(`${STRIPE_API_URL}${path}`, {
    method,
    headers,
    body,
    signal: AbortSignal.timeout(20_000),
  });
  const payload = (await response
    .json()
    .catch(() => null)) as StripeObject | null;
  if (!response.ok || !payload) {
    console.error(
      `[Stripe] ${method} ${path.split("/")[1]} falhou (${response.status})`
    );
    throw new TRPCError({ code: "BAD_GATEWAY", message: failureMessage });
  }
  return payload;
}

/**
 * Origem usada nos links de retorno. Não usa Referer: quando a Stripe devolve o
 * vendedor ao site, o Referer é o domínio dela, e não o nosso.
 */
export function siteOrigin(req: Request) {
  const { origin } = new URL(
    getString(req.headers.origin) ?? publicOrigin(req)
  );
  return origin;
}

export function verifyStripeSignature(
  rawBody: Buffer,
  signature: string,
  secret: string,
  now = Math.floor(Date.now() / 1000)
) {
  const parts = signature.split(",");
  const timestamp = Number(parts.find(part => part.startsWith("t="))?.slice(2));
  const signatures = parts
    .filter(part => part.startsWith("v1="))
    .map(part => part.slice(3));
  if (
    !Number.isFinite(timestamp) ||
    Math.abs(now - timestamp) > SIGNATURE_TOLERANCE_SECONDS
  )
    return false;

  const expected = Buffer.from(
    crypto
      .createHmac("sha256", secret)
      .update(`${timestamp}.`)
      .update(rawBody)
      .digest("hex")
  );
  return signatures.some(candidate => {
    const received = Buffer.from(candidate);
    return (
      received.length === expected.length &&
      crypto.timingSafeEqual(received, expected)
    );
  });
}
