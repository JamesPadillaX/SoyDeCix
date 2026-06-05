import { Response } from 'express';
import { ListingService } from '../services/listing.service.ts';
import { createListingSchema } from '../validators/schemas.ts';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.ts';

const listingService = new ListingService();

export class ListingController {
  async getListings(req: AuthenticatedRequest, res: Response) {
    try {
      const listings = await listingService.getListings(req.query);
      res.json(listings);
    } catch (error: any) {
      console.error('Fetch listings error:', error);
      res.status(500).json({ error: 'Error del servidor al buscar publicaciones.' });
    }
  }

  async getListingById(req: AuthenticatedRequest, res: Response) {
    try {
      const listing = await listingService.getListingById(req.params.id);
      res.json(listing);
    } catch (error: any) {
      res.status(404).json({ error: error.message || 'Publicación no encontrada.' });
    }
  }

  async trackWhatsappClick(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await listingService.trackWhatsappClick(req.params.id);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: 'Error de servidor al guardar click.' });
    }
  }

  async createListing(req: AuthenticatedRequest, res: Response) {
    try {
      const parseRes = createListingSchema.safeParse(req.body);
      if (!parseRes.success) {
        res.status(400).json({ errors: parseRes.error.flatten().fieldErrors });
        return;
      }

      const listing = await listingService.createListing(req.user!.id, parseRes.data, req.ip);
      res.status(201).json(listing);
    } catch (error: any) {
      console.error('Create listing error:', error);
      res.status(500).json({ error: error.message || 'Error de servidor al guardar la publicación.' });
    }
  }

  async updateListing(req: AuthenticatedRequest, res: Response) {
    try {
      const updated = await listingService.updateListing(req.params.id, req.user!.id, req.user!.role, req.body, req.ip);
      res.json(updated);
    } catch (error: any) {
      console.error('Update err:', error);
      res.status(500).json({ error: error.message || 'Error del servidor al editar la publicación.' });
    }
  }

  async renewListing(req: AuthenticatedRequest, res: Response) {
    try {
      const renewed = await listingService.renewListing(req.params.id, req.user!.id, req.user!.role, req.ip);
      res.json(renewed);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error al renovar anuncio.' });
    }
  }

  async changeStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const { estado } = req.body;
      if (!estado) {
        res.status(400).json({ error: 'Se requiere un estado válido.' });
        return;
      }
      const updated = await listingService.changeStatus(req.params.id, req.user!.id, req.user!.role, estado);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error al cambiar estado del anuncio.' });
    }
  }

  async deleteListing(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await listingService.deleteListing(req.params.id, req.user!.id, req.user!.role, req.ip);
      res.json({ message: 'Anuncio eliminado correctamente.' });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error al eliminar el anuncio.' });
    }
  }

  // Favorites
  async getFavorites(req: AuthenticatedRequest, res: Response) {
    try {
      const favorites = await listingService.getFavorites(req.user!.id);
      res.json(favorites);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al obtener favoritos.' });
    }
  }

  async toggleFavorite(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await listingService.toggleFavorite(req.user!.id, req.params.id);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al actualizar favorito.' });
    }
  }
}
