import { prisma, withRetry } from '../services/db.ts';

export class AuditRepository {
  async create(data: { usuarioId: string | null; accion: string; detalles: string; ipAddress?: string }) {
    return withRetry(() => prisma.auditoria.create({
      data: {
        usuarioId: data.usuarioId,
        accion: data.accion,
        detalles: data.detalles,
        ipAddress: data.ipAddress || null,
      }
    }));
  }
}
