import { ListingRepository } from '../repositories/listing.repository.ts';
import { AuditRepository } from '../repositories/audit.repository.ts';
import { MasterRepository } from '../repositories/master.repository.ts';

const listingRepo = new ListingRepository();
const auditRepo = new AuditRepository();
const masterRepo = new MasterRepository();

export class ListingService {
  async getListings(query: any) {
    const { q, category, district, status, mine, userId, featured, subcategory } = query;
    const whereClause: any = {};

    if (status) {
      whereClause.estado = status;
    } else {
      whereClause.estado = 'APROBADA';
    }

    if (mine && userId) {
      whereClause.usuarioId = userId;
      delete whereClause.estado; // User gets to see pending/paused too
    }

    if (category) {
      whereClause.categoria = {
        slug: category,
      };
    }

    if (district) {
      whereClause.distritoId = district;
    }

    if (subcategory) {
      whereClause.subcategoria = subcategory;
    }

    if (featured === 'true') {
      whereClause.destacada = true;
    }

    if (q) {
      const qs = q as string;
      whereClause.OR = [
        { titulo: { contains: qs } },
        { descripcion: { contains: qs } },
      ];
    }

    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 12;
    const skip = (page - 1) * limit;

    const total = await listingRepo.count(whereClause);
    const listings = await listingRepo.findMany(whereClause, skip, limit);

    return {
      listings,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getListingById(id: string) {
    const listing = await listingRepo.findById(id);
    if (!listing) {
      throw new Error('Publicación no encontrada.');
    }

    // Increment view counts asynchronously
    try {
      const stat = await listingRepo.findStatistic(listing.id);
      if (stat) {
        await listingRepo.updateStatistic(stat.id, {
          vistas: { increment: 1 },
          clicksTotal: { increment: 1 },
        });
      } else {
        await listingRepo.createStatistic({
          publicacionId: listing.id,
          vistas: 1,
          clicksTotal: 1,
        });
      }
    } catch (err) {
      console.error('Error incrementing views stats:', err);
    }

    return listing;
  }

  async trackWhatsappClick(id: string) {
    const stat = await listingRepo.findStatistic(id);
    if (stat) {
      await listingRepo.updateStatistic(stat.id, {
        clicksWhatsapp: { increment: 1 }
      });
    } else {
      await listingRepo.createStatistic({
        publicacionId: id,
        clicksWhatsapp: 1,
        clicksTotal: 1,
      });
    }
    return { success: true };
  }

  async createListing(userId: string, body: any, ip?: string) {
    const {
      titulo,
      descripcion,
      precio,
      tipoPrecio,
      whatsapp,
      direccion,
      categoriaId,
      distritoId,
      planId,
      imageUrl,
      secondaryImages,
      subcategoria,
      dormitorios,
      banos,
      amoblado,
      mascotas,
      cochera,
      areaMetros,
      estadoProducto,
      medidas,
      caracteristicas,
    } = body;

    const chiclayo = await masterRepo.findFirstCity('Chiclayo');
    if (!chiclayo) {
      throw new Error('Ubicaciones base no cargadas en el sistema.');
    }

    const planObj = planId ? await masterRepo.findPlanById(planId) : null;
    const isFeatured = planObj ? planObj.destacada : false;

    let sanitizedWa = whatsapp.replace(/\D/g, '');
    if (sanitizedWa.startsWith('9')) {
      sanitizedWa = '51' + sanitizedWa;
    }

    const listing = await listingRepo.create({
      titulo,
      descripcion,
      precio: precio || null,
      tipoPrecio,
      whatsapp: sanitizedWa,
      direccion: direccion || '',
      categoriaId,
      usuarioId: userId,
      ciudadId: chiclayo.id,
      distritoId,
      subcategoria: subcategoria || null,
      estado: 'PENDIENTE',
      destacada: isFeatured,
      planId: planId || null,
      dormitorios: dormitorios !== undefined ? dormitorios : null,
      banos: banos !== undefined ? banos : null,
      amoblado: amoblado !== undefined ? amoblado : null,
      mascotas: mascotas !== undefined ? mascotas : null,
      cochera: cochera !== undefined ? cochera : null,
      areaMetros: areaMetros !== undefined ? areaMetros : null,
      estadoProducto: estadoProducto || null,
      medidas: medidas || null,
      caracteristicas: caracteristicas || null,
    });

    const defaultImg = imageUrl || 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=600&q=80';
    await listingRepo.createImagen({
      url: defaultImg,
      publicacionId: listing.id,
      isPrincipal: true,
    });

    if (secondaryImages && Array.isArray(secondaryImages)) {
      for (const secUrl of secondaryImages) {
        if (secUrl) {
          await listingRepo.createImagen({
            url: secUrl,
            publicacionId: listing.id,
            isPrincipal: false,
          });
        }
      }
    }

    await listingRepo.createStatistic({
      publicacionId: listing.id,
      vistas: 0,
      clicksWhatsapp: 0,
      clicksTotal: 0,
    });

    await auditRepo.create({
      usuarioId: userId,
      accion: 'CREAR_PUBLICACION',
      detalles: `Creo anuncio: "${listing.titulo}" (ID: ${listing.id})`,
      ipAddress: ip,
    });

    return listing;
  }

  async updateListing(id: string, userId: string, userRole: string, body: any, ip?: string) {
    const { 
      titulo, 
      descripcion, 
      precio, 
      tipoPrecio, 
      whatsapp, 
      direccion, 
      distritoId, 
      categoriaId, 
      subcategoria, 
      imageUrl, 
      secondaryImages,
      dormitorios,
      banos,
      amoblado,
      mascotas,
      cochera,
      areaMetros,
      estadoProducto,
      medidas,
      caracteristicas,
    } = body;

    const listing = await listingRepo.findById(id);
    if (!listing) {
      throw new Error('Publicación no encontrada.');
    }

    const isAdminMod = userRole === 'ADMIN' || userRole === 'MODERADOR';
    if (listing.usuarioId !== userId && !isAdminMod) {
      throw new Error('No autorizado para editar este anuncio.');
    }

    let sanitizedWa = whatsapp ? whatsapp.replace(/\D/g, '') : undefined;
    if (sanitizedWa && sanitizedWa.startsWith('9')) {
      sanitizedWa = '51' + sanitizedWa;
    }

    const updated = await listingRepo.update(listing.id, {
      titulo: titulo || undefined,
      descripcion: descripcion || undefined,
      precio: precio !== undefined ? (precio ? parseFloat(precio) : null) : undefined,
      tipoPrecio: tipoPrecio || undefined,
      whatsapp: sanitizedWa || undefined,
      direccion: direccion !== undefined ? direccion : undefined,
      distritoId: distritoId || undefined,
      categoriaId: categoriaId || undefined,
      subcategoria: subcategoria !== undefined ? subcategoria : undefined,
      estado: isAdminMod ? undefined : 'PENDIENTE', // Re-verify unless admin-saved
      dormitorios: dormitorios !== undefined ? (dormitorios ? parseInt(dormitorios) : null) : undefined,
      banos: banos !== undefined ? (banos ? parseInt(banos) : null) : undefined,
      amoblado: amoblado !== undefined ? amoblado : undefined,
      mascotas: mascotas !== undefined ? mascotas : undefined,
      cochera: cochera !== undefined ? cochera : undefined,
      areaMetros: areaMetros !== undefined ? (areaMetros ? parseFloat(areaMetros) : null) : undefined,
      estadoProducto: estadoProducto !== undefined ? estadoProducto : undefined,
      medidas: medidas !== undefined ? medidas : undefined,
      caracteristicas: caracteristicas !== undefined ? caracteristicas : undefined,
    });

    if (imageUrl) {
      const principalImg = await listingRepo.findPrincipalImage(listing.id);
      if (principalImg) {
        await listingRepo.updateImagen(principalImg.id, { url: imageUrl });
      } else {
        await listingRepo.createImagen({
          url: imageUrl,
          publicacionId: listing.id,
          isPrincipal: true,
        });
      }
    }

    if (secondaryImages && Array.isArray(secondaryImages)) {
      await listingRepo.deleteSecondaryImages(listing.id);
      for (const secUrl of secondaryImages) {
        if (secUrl) {
          await listingRepo.createImagen({
            url: secUrl,
            publicacionId: listing.id,
            isPrincipal: false,
          });
        }
      }
    }

    await auditRepo.create({
      usuarioId: userId,
      accion: 'EDITAR_PUBLICACION',
      detalles: `Editó anuncio ID: ${listing.id}`,
      ipAddress: ip,
    });

    return updated;
  }

  async renewListing(id: string, userId: string, userRole: string, ip?: string) {
    const listing = await listingRepo.findById(id);
    if (!listing) {
      throw new Error('Anuncio no encontrado.');
    }

    if (listing.usuarioId !== userId && userRole !== 'ADMIN') {
      throw new Error('No autorizado.');
    }

    const renewed = await listingRepo.update(listing.id, {
      createdAt: new Date(),
      estado: listing.estado === 'PAUSADA' ? 'APROBADA' : listing.estado,
    });

    await auditRepo.create({
      usuarioId: userId,
      accion: 'RENOVAR_PUBLICACION',
      detalles: `Renovó publicación: "${listing.titulo}"`,
      ipAddress: ip,
    });

    return renewed;
  }

  async changeStatus(id: string, userId: string, userRole: string, estado: string) {
    const listing = await listingRepo.findById(id);
    if (!listing) {
      throw new Error('Anuncio no encontrado.');
    }

    const isAdminMod = userRole === 'ADMIN' || userRole === 'MODERADOR';
    if (listing.usuarioId !== userId && !isAdminMod) {
      throw new Error('No autorizado para alterar este estado.');
    }

    return listingRepo.update(listing.id, { estado });
  }

  async deleteListing(id: string, userId: string, userRole: string, ip?: string) {
    const listing = await listingRepo.findById(id);
    if (!listing) {
      throw new Error('Anuncio no encontrado.');
    }

    if (listing.usuarioId !== userId && userRole !== 'ADMIN' && userRole !== 'MODERADOR') {
      throw new Error('No autorizado para eliminar este anuncio.');
    }

    await listingRepo.delete(listing.id);

    await auditRepo.create({
      usuarioId: userId,
      accion: 'ELIMINAR_PUBLICACION',
      detalles: `Eliminó anuncio: "${listing.titulo}"`,
      ipAddress: ip,
    });

    return { success: true };
  }

  // Favorites
  async getFavorites(userId: string) {
    const favs = await listingRepo.findFavorites(userId);
    return favs.map(f => f.publicacion);
  }

  async toggleFavorite(userId: string, listingId: string) {
    const existing = await listingRepo.findFavorite(userId, listingId);
    if (existing) {
      await listingRepo.deleteFavorite(existing.id);
      return { favorited: false };
    } else {
      await listingRepo.createFavorite(userId, listingId);
      return { favorited: true };
    }
  }
}
