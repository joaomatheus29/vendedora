import crypto from "node:crypto";
import { describe, expect, test } from "vitest";
import { verifyStripeSignature } from "./payments";

describe("verifyStripeSignature", () => {
  const secret = "whsec_vendora_test";
  const body = Buffer.from(
    JSON.stringify({ id: "evt_test", type: "checkout.session.completed" })
  );
  const timestamp = 1_800_000_000;

  function signatureFor(payload: Buffer, at: number, signingSecret = secret) {
    const digest = crypto
      .createHmac("sha256", signingSecret)
      .update(`${at}.${payload.toString("utf8")}`)
      .digest("hex");
    return `t=${at},v1=${digest}`;
  }

  test("aceita assinatura válida para o corpo exato", () => {
    expect(
      verifyStripeSignature(
        body,
        signatureFor(body, timestamp),
        secret,
        timestamp
      )
    ).toBe(true);
  });

  test("rejeita corpo alterado, segredo errado e timestamp expirado", () => {
    expect(
      verifyStripeSignature(
        Buffer.from(`${body.toString()} `),
        signatureFor(body, timestamp),
        secret,
        timestamp
      )
    ).toBe(false);
    expect(
      verifyStripeSignature(
        body,
        signatureFor(body, timestamp, "whsec_wrong"),
        secret,
        timestamp
      )
    ).toBe(false);
    expect(
      verifyStripeSignature(
        body,
        signatureFor(body, timestamp - 301),
        secret,
        timestamp
      )
    ).toBe(false);
  });
});
