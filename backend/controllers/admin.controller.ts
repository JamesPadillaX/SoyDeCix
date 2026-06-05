import { Response } from 'express';
import { AdminService } from '../services/admin.service.ts';
import { UserRepository } from '../repositories/user.repository.ts';
import { ListingRepository } from '../repositories/listing.repository.ts';
import { MasterRepository } from '../repositories/master.repository.ts';
import { SettingService } from '../services/setting.service.ts';
import { AuditRepository } from '../repositories/audit.repository.ts';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.ts';

const adminService = new AdminService();
const userRepo = new UserRepository();
const listingRepo = new ListingRepository();
const masterRepo = new MasterRepository();
const settingService = new SettingService();
const auditRepo = new AuditRepository();

export class AdminController {
  async getStats(req: AuthenticatedRequest, res: Response) {
    try {
      const stats = await adminService.getDashboardStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al compilar métricas operativas.' });
    }
  }

  async getAdminListings(req: AuthenticatedRequest, res: Response) {
    try {
      const listings = await listingRepo.findMany({});
      res.json(listings);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al listar anuncios de administración.' });
    }
  }

  async reviewListing(req: AuthenticatedRequest, res: Response) {
    try {
      const { estado } = req.body;
      if (!['APROBADA', 'RECHAZADA'].includes(estado)) {
        res.status(400).json({ error: 'Estado de moderación inválido.' });
        return;
      }

      const updated = await listingRepo.update(req.params.id, { estado });

      await auditRepo.create({
        usuarioId: req.user!.id,
        accion: `MODERAR_${estado}`,
        detalles: `Moderador ${req.user!.nombre} actualizó anuncio ID: ${req.params.id} a ${estado}`,
        ipAddress: req.ip,
      });

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: 'Error de base de datos en moderación.' });
    }
  }

  async deleteListing(req: AuthenticatedRequest, res: Response) {
    try {
      const listing = await listingRepo.findById(req.params.id);
      if (!listing) {
        res.status(404).json({ error: 'Anuncio no encontrado.' });
        return;
      }

      await listingRepo.delete(listing.id);

      await auditRepo.create({
        usuarioId: req.user!.id,
        accion: 'ELIMINAR_PUBLICACION_ADMIN',
        detalles: `Administrador ${req.user!.nombre} eliminó anuncio "${listing.titulo}" (ID: ${listing.id}) del usuario ${listing.usuario?.email || 'desconocido'}`,
        ipAddress: req.ip,
      });

      res.json({ success: true, message: 'Anuncio eliminado exitosamente.' });
    } catch (error: any) {
      res.status(500).json({ error: 'Error del servidor al eliminar anuncio.' });
    }
  }

  async toggleFeatured(req: AuthenticatedRequest, res: Response) {
    try {
      const listing = await listingRepo.findById(req.params.id);
      if (!listing) {
        res.status(404).json({ error: 'Anuncio no encontrado.' });
        return;
      }

      const updated = await listingRepo.update(listing.id, { destacada: !listing.destacada });

      await auditRepo.create({
        usuarioId: req.user!.id,
        accion: 'TOGGLE_DESTACADO',
        detalles: `Administrador ${req.user!.nombre} cambió estado destacado (destacada: ${updated.destacada}) de anuncio ID: ${listing.id}`,
        ipAddress: req.ip,
      });

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: 'Error del servidor al cambiar el estado destacado.' });
    }
  }

  async getUsers(req: AuthenticatedRequest, res: Response) {
    try {
      // Return admins & moderators for the role management panel
      const users = await userRepo.findAdminsAndModerators();
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al cargar listado de usuarios.' });
    }
  }

  async searchUserByEmail(req: AuthenticatedRequest, res: Response) {
    try {
      const { email } = req.query;
      if (!email || typeof email !== 'string') {
        res.status(400).json({ error: 'Parámetro email requerido.' });
        return;
      }
      const user = await userRepo.searchByEmail(email.trim());
      if (!user) {
        res.status(404).json({ error: 'No se encontró ningún usuario con ese correo electrónico.' });
        return;
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al buscar usuario.' });
    }
  }

  async promoteUserByEmail(req: AuthenticatedRequest, res: Response) {
    try {
      const { email, role } = req.body;
      if (!email || !role) {
        res.status(400).json({ error: 'Faltan parámetros (email, rol).' });
        return;
      }
      if (!['ADMIN', 'MODERADOR', 'USUARIO'].includes(role)) {
        res.status(400).json({ error: 'Rol inválido.' });
        return;
      }
      const targetUser = await userRepo.findByEmail(email);
      if (!targetUser) {
        res.status(404).json({ error: 'Usuario con este correo electrónico no encontrado.' });
        return;
      }

      const updated = await userRepo.update(targetUser.id, { role });
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: 'Error de servidor al promover usuario.' });
    }
  }

  async changeUserRole(req: AuthenticatedRequest, res: Response) {
    try {
      const { role } = req.body;
      if (!['ADMIN', 'MODERADOR', 'USUARIO'].includes(role)) {
        res.status(400).json({ error: 'Rol inválido.' });
        return;
      }

      const updated = await userRepo.update(req.params.id, { role });
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al cambiar roles.' });
    }
  }

  async deleteUser(req: AuthenticatedRequest, res: Response) {
    try {
      if (req.params.id === req.user!.id) {
        res.status(400).json({ error: 'No es posible borrarse a sí mismo.' });
        return;
      }

      await userRepo.delete(req.params.id);
      res.json({ success: true, message: 'Usuario suspendido y eliminado de la plataforma SoyDeCix.' });
    } catch (error: any) {
      res.status(500).json({ error: 'Error al remover usuario.' });
    }
  }

  async getReports(req: AuthenticatedRequest, res: Response) {
    try {
      const reports = await masterRepo.findReports();
      res.json(reports);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al colectar reportes.' });
    }
  }

  async resolveReport(req: AuthenticatedRequest, res: Response) {
    try {
      const { estado } = req.body; // REVISADO, DESCARTADO
      const updated = await masterRepo.updateReport(req.params.id, { estado });
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al cambiar estado de reporte.' });
    }
  }

  async createBanner(req: AuthenticatedRequest, res: Response) {
    try {
      const { titulo, imageUrl, linkUrl, posicion } = req.body;
      if (!titulo || !imageUrl || !posicion) {
        res.status(400).json({ error: 'Faltan parámetros del banner publicitario.' });
        return;
      }

      const banner = await masterRepo.createBanner({
        titulo,
        imageUrl,
        linkUrl,
        posicion,
        activo: true,
      });

      res.status(201).json(banner);
    } catch (error: any) {
      res.status(500).json({ error: 'Error de servidor al guardar banner publicitario.' });
    }
  }

  async updateBanner(req: AuthenticatedRequest, res: Response) {
    try {
      const { titulo, imageUrl, linkUrl, posicion, activo } = req.body;
      const banner = await masterRepo.findBannerById(req.params.id);
      if (!banner) {
        res.status(404).json({ error: 'Banner publicitario no encontrado.' });
        return;
      }

      const updated = await masterRepo.updateBanner(banner.id, {
        titulo: titulo !== undefined ? titulo : undefined,
        imageUrl: imageUrl !== undefined ? imageUrl : undefined,
        linkUrl: linkUrl !== undefined ? linkUrl : undefined,
        posicion: posicion !== undefined ? posicion : undefined,
        activo: activo !== undefined ? activo : undefined,
      });

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: 'Error de servidor al actualizar el banner publicitario.' });
    }
  }

  async deleteBanner(req: AuthenticatedRequest, res: Response) {
    try {
      await masterRepo.deleteBanner(req.params.id);
      res.json({ success: true, message: 'Banner comercial removido.' });
    } catch (error: any) {
      res.status(500).json({ error: 'Error al borrar banner publicitario.' });
    }
  }

  async getDetailedCategories(req: AuthenticatedRequest, res: Response) {
    try {
      const categories = await adminService.getDetailedCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al obtener categorías detalladas.' });
    }
  }

  async createCategory(req: AuthenticatedRequest, res: Response) {
    try {
      const { nombre, slug, descripcion, icono, title, subtitle, subcategories } = req.body;
      if (!nombre || !slug) {
        res.status(400).json({ error: 'Nombre y Slug son requeridos para la categoría.' });
        return;
      }

      const trimmedSlug = slug.trim().toLowerCase();
      const existing = await masterRepo.findCategoryBySlug(trimmedSlug);
      if (existing) {
        res.status(400).json({ error: 'Ya existe una categoría con este slug.' });
        return;
      }

      const catNameUpper = nombre.trim().toUpperCase();
      const existingName = await masterRepo.findCategoryByName(catNameUpper);
      if (existingName) {
        res.status(400).json({ error: 'Ya existe una categoría con este nombre.' });
        return;
      }

      const cat = await masterRepo.createCategory({
        nombre: catNameUpper,
        slug: trimmedSlug,
        descripcion: descripcion || '',
        icono: icono || 'Tag'
      });

      const settings = settingService.getSettings();
      if (!settings.categoryHeaders) {
        settings.categoryHeaders = {};
      }
      settings.categoryHeaders[catNameUpper] = {
        title: title || nombre,
        subtitle: subtitle || descripcion || '',
        subcategories: Array.isArray(subcategories) ? subcategories : []
      };
      settingService.saveSettings(settings);

      res.status(201).json(cat);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al crear la categoría.' });
    }
  }

  async updateCategory(req: AuthenticatedRequest, res: Response) {
    try {
      const { nombre, slug, descripcion, icono, title, subtitle, subcategories } = req.body;
      const cat = await masterRepo.findCategoryById(req.params.id);
      if (!cat) {
        res.status(404).json({ error: 'Categoría no encontrada.' });
        return;
      }

      let trimmedSlug = slug ? slug.trim().toLowerCase() : undefined;
      if (trimmedSlug && trimmedSlug !== cat.slug) {
        const dup = await masterRepo.findCategoryBySlug(trimmedSlug);
        if (dup) {
          res.status(400).json({ error: 'Ya existe otra categoría con este slug.' });
          return;
        }
      }

      const oldNameUpper = cat.nombre.toUpperCase();
      const newNameUpper = nombre ? nombre.trim().toUpperCase() : oldNameUpper;

      if (nombre && newNameUpper !== oldNameUpper) {
        const dupName = await masterRepo.findCategoryByName(newNameUpper);
        if (dupName) {
          res.status(400).json({ error: 'Ya existe otra categoría con este nombre.' });
          return;
        }
      }

      const updated = await masterRepo.updateCategory(cat.id, {
        nombre: newNameUpper,
        slug: trimmedSlug,
        descripcion: descripcion !== undefined ? descripcion : undefined,
        icono: icono || undefined,
      });

      const settings = settingService.getSettings();
      if (!settings.categoryHeaders) {
        settings.categoryHeaders = {};
      }

      let oldConf = settings.categoryHeaders[oldNameUpper] || { title: cat.nombre, subtitle: cat.descripcion || '', subcategories: [] };
      if (oldNameUpper !== newNameUpper) {
        delete settings.categoryHeaders[oldNameUpper];
      }

      settings.categoryHeaders[newNameUpper] = {
        title: title !== undefined ? title : oldConf.title,
        subtitle: subtitle !== undefined ? subtitle : oldConf.subtitle,
        subcategories: Array.isArray(subcategories) ? subcategories : (oldConf.subcategories || [])
      };

      settingService.saveSettings(settings);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al actualizar categoría.' });
    }
  }

  async deleteCategory(req: AuthenticatedRequest, res: Response) {
    try {
      const cat = await masterRepo.findCategoryById(req.params.id);
      if (!cat) {
        res.status(404).json({ error: 'Categoría no encontrada.' });
        return;
      }

      const listCount = await listingRepo.count({ categoriaId: cat.id });
      if (listCount > 0) {
        res.status(400).json({ error: `La categoría '${cat.nombre}' tiene ${listCount} anuncios asociados. No se puede eliminar.` });
        return;
      }

      await masterRepo.deleteCategory(cat.id);

      const settings = settingService.getSettings();
      if (settings.categoryHeaders && settings.categoryHeaders[cat.nombre.toUpperCase()]) {
        delete settings.categoryHeaders[cat.nombre.toUpperCase()];
        settingService.saveSettings(settings);
      }

      res.json({ success: true, message: 'Categoría eliminada.' });
    } catch (error: any) {
      res.status(500).json({ error: 'Error al eliminar categoría.' });
    }
  }

  async updateSettings(req: AuthenticatedRequest, res: Response) {
    try {
      const newSettings = req.body;
      settingService.saveSettings(newSettings);
      res.json({ success: true, settings: newSettings });
    } catch (error: any) {
      res.status(500).json({ error: 'Error al registrar configuración de la plataforma.' });
    }
  }

  async createNotification(req: AuthenticatedRequest, res: Response) {
    try {
      const { tipo, titulo, contenido, autor } = req.body;
      if (!tipo || !titulo || !contenido) {
        res.status(400).json({ error: 'Tipo, título y contenido son requeridos.' });
        return;
      }

      const newNoticia = await masterRepo.createNoticia({
        tipo,
        titulo,
        contenido,
        fecha: new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }),
        autor: autor || 'Administrador'
      });

      res.status(201).json({ success: true, noticia: newNoticia });
    } catch (error: any) {
      console.error('Error creating notification:', error);
      res.status(500).json({ error: 'Error al registrar la noticia.' });
    }
  }

  async updateNotification(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const { tipo, titulo, contenido, autor } = req.body;
      
      const exists = await masterRepo.findNoticiaById(id);
      if (!exists) {
        res.status(404).json({ error: 'Noticia no encontrada.' });
        return;
      }

      const updated = await masterRepo.updateNoticia(id, {
        tipo: tipo || undefined,
        titulo: titulo || undefined,
        contenido: contenido || undefined,
        autor: autor || undefined
      });

      res.json({ success: true, noticia: updated });
    } catch (error: any) {
      console.error('Error updating notification:', error);
      res.status(500).json({ error: 'Error al actualizar la noticia.' });
    }
  }

  async deleteNotification(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const exists = await masterRepo.findNoticiaById(id);
      if (!exists) {
        res.status(404).json({ error: 'Noticia no encontrada.' });
        return;
      }
      
      await masterRepo.deleteNoticia(id);
      res.json({ success: true, message: 'Noticia eliminada correctamente.' });
    } catch (error: any) {
      console.error('Error deleting notification:', error);
      res.status(500).json({ error: 'Error al eliminar la noticia.' });
    }
  }
}
