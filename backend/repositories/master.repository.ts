import { prisma, withRetry } from '../services/db.ts';
import { cacheService } from '../services/cache.service.ts';

export class MasterRepository {
  // Cities & Districts
  async findCities() {
    const cacheKey = 'master_cities';
    const cached = cacheService.get<any>(cacheKey);
    if (cached) return cached;

    const data = await withRetry(() => prisma.ciudad.findMany({
      include: { distritos: true }
    }));
    cacheService.set(cacheKey, data, 600); // 10 minutes cache
    return data;
  }

  async findFirstCity(nombre: string) {
    return withRetry(() => prisma.ciudad.findFirst({ where: { nombre } }));
  }

  // Categories
  async findCategories() {
    const cacheKey = 'master_categories';
    const cached = cacheService.get<any>(cacheKey);
    if (cached) return cached;

    const data = await withRetry(() => prisma.categoria.findMany({
      orderBy: { nombre: 'asc' }
    }));
    cacheService.set(cacheKey, data, 300); // 5 minutes cache
    return data;
  }

  async findCategoryById(id: string) {
    return withRetry(() => prisma.categoria.findUnique({ where: { id } }));
  }

  async findCategoryBySlug(slug: string) {
    return withRetry(() => prisma.categoria.findUnique({ where: { slug } }));
  }

  async findCategoryByName(nombre: string) {
    return withRetry(() => prisma.categoria.findFirst({ where: { nombre } }));
  }

  async createCategory(data: any) {
    const result = await withRetry(() => prisma.categoria.create({ data }));
    cacheService.delete('master_categories');
    return result;
  }

  async updateCategory(id: string, data: any) {
    const result = await withRetry(() => prisma.categoria.update({ where: { id }, data }));
    cacheService.delete('master_categories');
    return result;
  }

  async deleteCategory(id: string) {
    const result = await withRetry(() => prisma.categoria.delete({ where: { id } }));
    cacheService.delete('master_categories');
    return result;
  }

  // Plans
  async findPlans() {
    const cacheKey = 'master_plans';
    const cached = cacheService.get<any>(cacheKey);
    if (cached) return cached;

    const data = await withRetry(() => prisma.plan.findMany({ orderBy: { precio: 'asc' } }));
    cacheService.set(cacheKey, data, 900); // 15 minutes cache
    return data;
  }

  async findPlanById(id: string) {
    return withRetry(() => prisma.plan.findUnique({ where: { id } }));
  }

  // Banners
  async findActiveBanners() {
    const cacheKey = 'master_active_banners';
    const cached = cacheService.get<any>(cacheKey);
    if (cached) return cached;

    const data = await withRetry(() => prisma.banner.findMany({ where: { activo: true } }));
    cacheService.set(cacheKey, data, 120); // 2 minutes cache
    return data;
  }

  async findBannerById(id: string) {
    return withRetry(() => prisma.banner.findUnique({ where: { id } }));
  }

  async createBanner(data: any) {
    const result = await withRetry(() => prisma.banner.create({ data }));
    cacheService.delete('master_active_banners');
    return result;
  }

  async updateBanner(id: string, data: any) {
    const result = await withRetry(() => prisma.banner.update({ where: { id }, data }));
    cacheService.delete('master_active_banners');
    return result;
  }

  async deleteBanner(id: string) {
    const result = await withRetry(() => prisma.banner.delete({ where: { id } }));
    cacheService.delete('master_active_banners');
    return result;
  }

  // Reports
  async findReports() {
    return withRetry(() => prisma.reporte.findMany({
      include: {
        publicacion: {
          select: { id: true, titulo: true, estado: true }
        },
        usuario: {
          select: { nombre: true, apellidos: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' },
    }));
  }

  async countPendingReports() {
    return withRetry(() => prisma.reporte.count({ where: { estado: 'PENDIENTE' } }));
  }

  async createReport(data: any) {
    return withRetry(() => prisma.reporte.create({ data }));
  }

  async updateReport(id: string, data: any) {
    return withRetry(() => prisma.reporte.update({ where: { id }, data }));
  }

  // Noticias / Avisos
  async findNoticias() {
    return withRetry(() => prisma.noticia.findMany({
      orderBy: { createdAt: 'desc' }
    }));
  }

  async findNoticiaById(id: string) {
    return withRetry(() => prisma.noticia.findUnique({ where: { id } }));
  }

  async createNoticia(data: any) {
    return withRetry(() => prisma.noticia.create({ data }));
  }

  async updateNoticia(id: string, data: any) {
    return withRetry(() => prisma.noticia.update({ where: { id }, data }));
  }

  async deleteNoticia(id: string) {
    return withRetry(() => prisma.noticia.delete({ where: { id } }));
  }
}
