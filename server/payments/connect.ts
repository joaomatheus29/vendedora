import type { Request, Response } from "express";
import { sdk, type AuthenticatedUser } from "../_core/sdk";
import {
  getStripeConnectedAccount,
  getStripeConnectedAccountByStripeId,
  upsertStripeConnectedAccount,
} from "../db";
import {
  getString,
  siteOrigin,
  stripeRequest,
  type StripeObject,
} from "./stripe";

const FAILURE_MESSAGE =
  "A Stripe não conseguiu processar o onboarding. Tente novamente.";

const NO_ACCOUNT = {
  hasAccount: false,
  country: null,
  accountType: null,
  detailsSubmitted: false,
  chargesEnabled: false,
  payoutsEnabled: false,
  onboardingStatus: "not_started",
  updatedAt: null,
};

function onboardingStatus(account: StripeObject) {
  if (account.payouts_enabled === true) return "payouts_enabled";
  if (account.charges_enabled === true) return "charges_enabled";
  if (account.details_submitted === true) return "requirements_pending";
  return "in_progress";
}

async function saveAccount(userId: number, account: StripeObject) {
  const stripeAccountId = getString(account.id);
  if (!stripeAccountId)
    throw new Error("A Stripe não retornou uma conta conectada válida");
  await upsertStripeConnectedAccount({
    userId,
    stripeAccountId,
    country: (getString(account.country) ?? "BR").toUpperCase(),
    accountType: getString(account.type) ?? "express",
    detailsSubmitted: account.details_submitted === true,
    chargesEnabled: account.charges_enabled === true,
    payoutsEnabled: account.payouts_enabled === true,
    onboardingStatus: onboardingStatus(account),
  });
  return stripeAccountId;
}

function fetchAccount(stripeAccountId: string) {
  return stripeRequest(`/accounts/${encodeURIComponent(stripeAccountId)}`, {
    method: "GET",
    failureMessage: FAILURE_MESSAGE,
  });
}

function createAccount(user: AuthenticatedUser) {
  return stripeRequest("/accounts", {
    params: {
      type: "express",
      country: "BR",
      ...(user.email ? { email: user.email } : {}),
      "capabilities[card_payments][requested]": true,
      "capabilities[transfers][requested]": true,
      "metadata[user_id]": user.id,
    },
    failureMessage: FAILURE_MESSAGE,
  });
}

export async function getStripeConnectStatus(userId: number) {
  const account = await getStripeConnectedAccount(userId);
  if (!account) return NO_ACCOUNT;
  return {
    hasAccount: true,
    country: account.country,
    accountType: account.accountType,
    detailsSubmitted: account.detailsSubmitted,
    chargesEnabled: account.chargesEnabled,
    payoutsEnabled: account.payoutsEnabled,
    onboardingStatus: account.onboardingStatus,
    updatedAt: account.updatedAt,
  };
}

export async function createStripeConnectOnboarding(
  req: Request,
  user: AuthenticatedUser
) {
  const origin = siteOrigin(req);
  const existing = await getStripeConnectedAccount(user.id);
  const account = existing
    ? await fetchAccount(existing.stripeAccountId)
    : await createAccount(user);
  const stripeAccountId = await saveAccount(user.id, account);

  const link = await stripeRequest("/account_links", {
    params: {
      account: stripeAccountId,
      refresh_url: `${origin}/api/stripe/connect/refresh`,
      return_url: `${origin}/financeiro?connect=return`,
      type: "account_onboarding",
    },
    failureMessage: FAILURE_MESSAGE,
  });
  const url = getString(link.url);
  if (!url)
    throw new Error("A Stripe não retornou um link de onboarding válido");
  // O link vale uma única vez e dá acesso ao cadastro: não gravar nem registrar em log.
  return { url };
}

export async function refreshStripeConnectStatus(userId: number) {
  const existing = await getStripeConnectedAccount(userId);
  if (!existing) return NO_ACCOUNT;
  await saveAccount(userId, await fetchAccount(existing.stripeAccountId));
  return getStripeConnectStatus(userId);
}

export async function handleAccountUpdated(
  eventAccountId: string | undefined,
  account: StripeObject
) {
  const stripeAccountId = eventAccountId ?? getString(account.id);
  if (!stripeAccountId) return;
  const existing = await getStripeConnectedAccountByStripeId(stripeAccountId);
  if (existing)
    await saveAccount(existing.userId, { ...account, id: stripeAccountId });
}

export async function stripeConnectRefreshHandler(req: Request, res: Response) {
  let user: AuthenticatedUser;
  try {
    user = await sdk.authenticateRequest(req);
  } catch {
    res.status(401).send("Entre na Vendedora para continuar o cadastro.");
    return;
  }

  try {
    const { url } = await createStripeConnectOnboarding(req, user);
    res.redirect(303, url);
  } catch (error) {
    console.error(
      "[Stripe] Falha ao recriar o link de onboarding:",
      (error as Error).message
    );
    res
      .status(500)
      .send(
        "Não foi possível renovar o cadastro agora. Volte ao painel financeiro e tente novamente."
      );
  }
}
