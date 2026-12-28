import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { getSessionUser } from "./session";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext({
  req,
  res,
}: CreateExpressContextOptions): Promise<TrpcContext> {
  // O catálogo é público: uma falha ao ler a sessão não pode derrubá-lo.
  const user = await getSessionUser(req).catch(error => {
    console.error("[Auth] Falha ao ler a sessão:", error);
    return null;
  });
  return { req, res, user };
}
