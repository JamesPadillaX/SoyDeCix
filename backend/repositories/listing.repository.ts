import { prisma, withRetry } from '../services/db.ts';

export class ListingRepository {
  async findMany(whereClause: any, skip?: number, take?: number) {
    return withRetry(() => prisma.publicacion.findMany({
      where: whereClause,
      skip: skip !== undefined ? skip : undefined,
      take: take !== undefined ? take : undefined,
      include: {
        categoria: true,
        usuario: {
          select: {
            nombre: true,
            apellidos: true,
            email: true,
          }
        },
        ciudad: true,
        distrito: true,
        imagenes: true,
        plan: true,
        estadisticas: true,
      },
      orderBy: [
        { destacada: 'desc' },
        { createdAt: 'desc' },
      ],
    }));
  }

  async findById(id: string) {
    return withRetry(() => prisma.publicacion.findUnique({
      where: { id },
      include: {
        categoria: true,
        usuario: {
          select: {
            id: true,
            nombre: true,
            apellidos: true,
            email: true,
            telefono: true,
            whatsapp: true,
          }
        },
        ciudad: true,
        distrito: true,
        imagenes: true,
        plan: true,
        estadisticas: true,
      }
    }));
  }

  async create(data: any) {
    return withRetry(() => prisma.publicacion.create({ data }));
  }

  async update(id: string, data: any) {
    return withRetry(() => prisma.publicacion.update({
      where: { id },
      data
    }));
  }

  async delete(id: string) {
    return withRetry(() => prisma.publicacion.delete({ where: { id } }));
  }

  async count(whereClause?: any) {
    return withRetry(() => prisma.publicacion.count({ where: whereClause }));
  }

  // Statistics
  async findStatistic(publicacionId: string) {
    return withRetry(() => prisma.estadistica.findFirst({ where: { publicacionId } }));
  }

  async createStatistic(data: any) {
    return withRetry(() => prisma.estadistica.create({ data }));
  }

  async updateStatistic(id: string, data: any) {
    return withRetry(() => prisma.estadistica.update({ where: { id }, data }));
  }

  async aggregateViewsAndClicks() {
    return withRetry(() => prisma.estadistica.aggregate({
      _sum: {
        vistas: true,
        clicksWhatsapp: true,
      }
    }));
  }

  // Images
  async createImagen(data: any) {
    return withRetry(() => prisma.imagen.create({ data }));
  }

  async findPrincipalImage(publicacionId: string) {
    return withRetry(() => prisma.imagen.findFirst({
      where: { publicacionId, isPrincipal: true }
    }));
  }

  async updateImagen(id: string, data: any) {
    return withRetry(() => prisma.imagen.update({ where: { id }, data }));
  }

  async deleteSecondaryImages(publicacionId: string) {
    return withRetry(() => prisma.imagen.deleteMany({
      where: {
        publicacionId,
        isPrincipal: false,
      }
    }));
  }

  // Favorites
  async findFavorites(usuarioId: string) {
    return withRetry(() => prisma.favorito.findMany({
      where: { usuarioId },
      include: {
        publicacion: {
          include: {
            categoria: true,
            ciudad: true,
            distrito: true,
            imagenes: true,
            usuario: {
              select: { nombre: true, apellidos: true }
            }
          }
        }
      }
    }));
  }

  async findFavorite(usuarioId: string, publicacionId: string) {
    return withRetry(() => prisma.favorito.findUnique({
      where: {
        usuarioId_publicacionId: {
          usuarioId,
          publicacionId
        }
      }
    }));
  }

  async createFavorite(usuarioId: string, publicacionId: string) {
    return withRetry(() => prisma.favorito.create({
      data: { usuarioId, publicacionId }
    }));
  }

  async deleteFavorite(id: string) {
    return withRetry(() => prisma.favorito.delete({ where: { id } }));
  }
}
