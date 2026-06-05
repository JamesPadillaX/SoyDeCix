import { UserRepository } from '../repositories/user.repository.ts';
import { ListingRepository } from '../repositories/listing.repository.ts';
import { MasterRepository } from '../repositories/master.repository.ts';
import { SettingService } from './setting.service.ts';

const userRepo = new UserRepository();
const listingRepo = new ListingRepository();
const masterRepo = new MasterRepository();
const settingService = new SettingService();

export class AdminService {
  async getDashboardStats() {
    const usersCount = await userRepo.count();
    const pendingCount = await listingRepo.count({ estado: 'PENDIENTE' });
    const approvedCount = await listingRepo.count({ estado: 'APROBADA' });
    const reportsCount = await masterRepo.countPendingReports();

    const statsGathered = await listingRepo.aggregateViewsAndClicks();

    const categoriesMapped = await masterRepo.findCategories();
    // Gather listings stats by categories
    const categoryStats = [];
    for (const c of categoriesMapped) {
      const count = await listingRepo.count({ categoriaId: c.id });
      categoryStats.push({
        name: c.nombre,
        count
      });
    }

    return {
      metrics: {
        users: usersCount,
        pendingListings: pendingCount,
        activeListings: approvedCount,
        pendingReports: reportsCount,
        totalViews: statsGathered._sum.vistas || 0,
        totalWhatsappClicks: statsGathered._sum.clicksWhatsapp || 0,
      },
      categoryDistribution: categoryStats
    };
  }

  async getDetailedCategories() {
    const cats = await masterRepo.findCategories();
    const settings = settingService.getSettings();
    
    return cats.map(c => {
      const key = c.nombre.toUpperCase();
      const conf = settings.categoryHeaders?.[key] || { title: c.nombre, subtitle: c.descripcion || '', subcategories: [] };
      return {
        ...c,
        title: conf.title || c.nombre,
        subtitle: conf.subtitle || c.descripcion || '',
        subcategories: conf.subcategories || []
      };
    });
  }
}
