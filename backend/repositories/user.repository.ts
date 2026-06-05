import { prisma, withRetry } from '../services/db.ts';

export class UserRepository {
  async findByEmail(email: string) {
    return withRetry(() => prisma.usuario.findUnique({
      where: { email },
      include: {
        ciudad: true,
        distrito: true,
      }
    }));
  }

  async findById(id: string) {
    return withRetry(() => prisma.usuario.findUnique({
      where: { id },
      include: {
        ciudad: true,
        distrito: true,
      }
    }));
  }

  async create(data: any) {
    return withRetry(() => prisma.usuario.create({
      data,
      include: {
        ciudad: true,
        distrito: true,
      }
    }));
  }

  async update(id: string, data: any) {
    return withRetry(() => prisma.usuario.update({
      where: { id },
      data,
      include: {
        ciudad: true,
        distrito: true,
      }
    }));
  }

  async updatePasswordHash(id: string, passwordHash: string) {
    return withRetry(() => prisma.usuario.update({
      where: { id },
      data: { passwordHash }
    }));
  }

  /**
   * Returns all admins and moderators for the admin user panel.
   */
  async findAdminsAndModerators() {
    return withRetry(() => prisma.usuario.findMany({
      where: {
        role: { in: ['ADMIN', 'MODERADOR'] }
      },
      select: {
        id: true,
        email: true,
        nombre: true,
        apellidos: true,
        role: true,
        telefono: true,
        whatsapp: true,
        createdAt: true,
        _count: {
          select: { publicaciones: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    }));
  }

  /**
   * Returns all users (any role) with optional email search — for the admin promote flow.
   */
  async findAll(opts?: { emailSearch?: string; skip?: number; take?: number }) {
    const { emailSearch, skip = 0, take = 50 } = opts || {};
    return withRetry(() => prisma.usuario.findMany({
      where: emailSearch
        ? { email: { contains: emailSearch, mode: 'insensitive' } }
        : undefined,
      select: {
        id: true,
        email: true,
        nombre: true,
        apellidos: true,
        role: true,
        telefono: true,
        createdAt: true,
        _count: {
          select: { publicaciones: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }));
  }

  /**
   * Searches a single user by exact email (case-insensitive) for promotion lookup.
   */
  async searchByEmail(email: string) {
    return withRetry(() => prisma.usuario.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      select: {
        id: true,
        email: true,
        nombre: true,
        apellidos: true,
        role: true,
      }
    }));
  }

  async delete(id: string) {
    return withRetry(() => prisma.usuario.delete({
      where: { id }
    }));
  }

  async count() {
    return withRetry(() => prisma.usuario.count());
  }
}

