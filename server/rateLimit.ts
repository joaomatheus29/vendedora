type Options = { limit: number; windowMs: number };

/** Janela fixa em memória. shortcut: conta por processo, usar armazenamento comum ao rodar várias instâncias. */
export function createRateLimiter({ limit, windowMs }: Options) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  return function allow(key: string, now = Date.now()) {
    for (const [storedKey, { resetAt }] of windows) {
      if (resetAt <= now) windows.delete(storedKey);
    }
    const current = windows.get(key) ?? { count: 0, resetAt: now + windowMs };
    if (current.count >= limit) return false;
    windows.set(key, { ...current, count: current.count + 1 });
    return true;
  };
}
