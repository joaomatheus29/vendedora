import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createProCheckoutSession } from "./payments";
import { getPaymentHistory, getPremiumEntitlement } from "./db";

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

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
