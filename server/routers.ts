import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createProductCheckoutSession, createProCheckoutSession } from "./payments";
import { createStripeConnectOnboarding, getStripeConnectStatus, refreshStripeConnectStatus } from "./payments";
import { createCreatorLead, getMarketplaceDashboard, getPaymentHistory, getPremiumEntitlement } from "./db";

const leadAttempts = new Map<string, { count: number; resetAt: number }>();
const LEAD_WINDOW_MS = 15 * 60 * 1000;
const LEAD_LIMIT = 5;

function clientKey(req: { headers: Record<string, string | string[] | undefined>; socket?: { remoteAddress?: string } }) {
  const forwarded = req.headers["x-forwarded-for"];
  const forwardedValue = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return (forwardedValue?.split(",")[0]?.trim() || req.socket?.remoteAddress || "unknown").slice(0, 120);
}

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  payments: router({
    createCheckout: protectedProcedure
      .input(z.object({ billingInterval: z.enum(["monthly", "annual"]) }))
      .mutation(async ({ ctx, input }) => {
        return createProCheckoutSession(ctx.req, ctx.user, input.billingInterval);
      }),
    entitlement: protectedProcedure.query(async ({ ctx }) => {
      const entitlement = await getPremiumEntitlement(ctx.user.id);
      return entitlement ?? {
        isActive: false,
        status: "none",
        planKey: null,
        currentPeriodEnd: null,
      };
    }),
    history: protectedProcedure.query(({ ctx }) => getPaymentHistory(ctx.user.id)),
  }),

  marketplace: router({
    createCheckout: protectedProcedure
      .input(z.object({ productSlug: z.string().min(1).max(160) }))
      .mutation(({ ctx, input }) => createProductCheckoutSession(ctx.req, ctx.user, input.productSlug)),
    dashboard: protectedProcedure.query(({ ctx }) =>
      getMarketplaceDashboard(ctx.user.id, ctx.user.role === "admin")),
  }),

  connect: router({
    status: protectedProcedure.query(({ ctx }) => getStripeConnectStatus(ctx.user.id)),
    startOnboarding: protectedProcedure.mutation(({ ctx }) =>
      createStripeConnectOnboarding(ctx.req, ctx.user)),
    refreshStatus: protectedProcedure.mutation(({ ctx }) =>
      refreshStripeConnectStatus(ctx.user.id)),
  }),

  creatorLeads: router({
    create: publicProcedure
      .input(z.object({
        name: z.string().trim().min(2).max(160),
        email: z.string().trim().toLowerCase().email().max(320),
        category: z.string().trim().min(2).max(120),
        website: z.string().max(120).optional().default(""),
      }))
      .mutation(async ({ ctx, input }) => {
        const now = Date.now();
        const key = clientKey(ctx.req);
        const attempt = leadAttempts.get(key);
        if (!attempt || attempt.resetAt <= now) {
          leadAttempts.set(key, { count: 1, resetAt: now + LEAD_WINDOW_MS });
        } else if (attempt.count >= LEAD_LIMIT) {
          return { success: true } as const;
        } else {
          attempt.count += 1;
        }

        // The field is intentionally invisible in the UI. Bots that fill it
        // receive the same generic success response without touching the DB.
        if (input.website.trim()) return { success: true } as const;

        await createCreatorLead({
          name: input.name.replace(/\s+/g, " "),
          email: input.email,
          category: input.category,
        });
        return { success: true } as const;
      }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
