import { COOKIE_NAME } from "@shared/const";
import { PRODUCT_SLUGS } from "@shared/products";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  createCreatorLead,
  getMarketplaceDashboard,
  getPaymentHistory,
  getPremiumEntitlement,
} from "./db";
import {
  createProCheckoutSession,
  createProductCheckoutSession,
  createStripeConnectOnboarding,
  getStripeConnectStatus,
  isStripeTestMode,
  refreshStripeConnectStatus,
} from "./payments";
import { createRateLimiter } from "./rateLimit";

const allowLead = createRateLimiter({ limit: 5, windowMs: 15 * 60 * 1000 });

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(({ ctx }) => ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      ctx.res.clearCookie(COOKIE_NAME, {
        ...getSessionCookieOptions(ctx.req),
        maxAge: -1,
      });
      return { success: true } as const;
    }),
  }),

  payments: router({
    createCheckout: protectedProcedure
      .input(z.object({ billingInterval: z.enum(["monthly", "annual"]) }))
      .mutation(({ ctx, input }) =>
        createProCheckoutSession(ctx.req, ctx.user, input.billingInterval)
      ),
    entitlement: protectedProcedure.query(async ({ ctx }) => {
      const entitlement = await getPremiumEntitlement(ctx.user.id);
      return (
        entitlement ?? {
          isActive: false,
          status: "none",
          planKey: null,
          currentPeriodEnd: null,
        }
      );
    }),
    history: protectedProcedure.query(({ ctx }) =>
      getPaymentHistory(ctx.user.id)
    ),
  }),

  marketplace: router({
    checkoutAvailable: publicProcedure.query(() => isStripeTestMode()),
    createCheckout: protectedProcedure
      .input(z.object({ productSlug: z.enum(PRODUCT_SLUGS) }).strict())
      .mutation(({ ctx, input }) =>
        createProductCheckoutSession(ctx.req, ctx.user, input.productSlug)
      ),
    dashboard: protectedProcedure.query(({ ctx }) =>
      getMarketplaceDashboard(ctx.user.id, ctx.user.role === "admin")
    ),
  }),

  connect: router({
    status: protectedProcedure.query(({ ctx }) =>
      getStripeConnectStatus(ctx.user.id)
    ),
    startOnboarding: protectedProcedure.mutation(({ ctx }) =>
      createStripeConnectOnboarding(ctx.req, ctx.user)
    ),
    refreshStatus: protectedProcedure.mutation(({ ctx }) =>
      refreshStripeConnectStatus(ctx.user.id)
    ),
  }),

  creatorLeads: router({
    create: publicProcedure
      .input(
        z
          .object({
            name: z.string().trim().min(2).max(160),
            email: z.string().trim().toLowerCase().email().max(320),
            category: z.string().trim().min(2).max(120),
            website: z.string().max(120).optional().default(""),
          })
          .strict()
      )
      .mutation(async ({ ctx, input }) => {
        // Campo invisível no formulário: quem preenche é robô, e recebe a mesma resposta de sucesso.
        if (input.website.trim()) return { success: true } as const;

        if (!allowLead(ctx.req.ip ?? "unknown")) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message:
              "Muitos cadastros em pouco tempo. Tente de novo em alguns minutos.",
          });
        }
        await createCreatorLead({
          name: input.name.replace(/\s+/g, " "),
          email: input.email,
          category: input.category,
        });
        return { success: true } as const;
      }),
  }),
});

export type AppRouter = typeof appRouter;
