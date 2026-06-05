import { PrismaClient } from '@prisma/client';

// Connection config: Supabase drops idle connections after ~5 min.
// We use a singleton client with retry-on-disconnect logic.
function createPrismaClient() {
  return new PrismaClient({
    log: ['error', 'warn'],
    datasourceUrl: process.env.DATABASE_URL,
  });
}

let prisma: PrismaClient;

if (process.env.NODE_ENV === 'production') {
  prisma = createPrismaClient();
} else {
  // Prevent multiple instances of Prisma Client in development (HMR safe)
  if (!(global as any).__prisma) {
    (global as any).__prisma = createPrismaClient();
  }
  prisma = (global as any).__prisma;
}

/**
 * Wraps a Prisma query with automatic exponential-backoff retry.
 * Handles Supabase idle-connection drops (P1017, P1001) transparently.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  retries = 5,
  delayMs = 300
): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    const isConnectionError =
      err?.code === 'P1017' || // Connection closed by server
      err?.code === 'P1001' || // Can't reach database
      err?.code === 'P1002' || // Timeout
      err?.message?.includes('Connection pool timeout') ||
      err?.message?.includes('Connection closed') ||
      err?.message?.includes('ECONNRESET') ||
      err?.message?.includes('ETIMEDOUT');

    if (isConnectionError && retries > 0) {
      console.warn(`[DB] Conexión caída (${err?.code || 'red'}). Reintentando en ${delayMs}ms... (${retries} intentos restantes)`);
      // Force reconnect by disconnecting first
      try { await prisma.$disconnect(); } catch (_) {}
      await new Promise(res => setTimeout(res, delayMs));
      // Recreate client on persistent failures
      if (retries <= 2) {
        prisma = createPrismaClient();
        if (process.env.NODE_ENV !== 'production') {
          (global as any).__prisma = prisma;
        }
      }
      return withRetry(fn, retries - 1, Math.min(delayMs * 2, 5000));
    }

    throw err;
  }
}

export { prisma };
