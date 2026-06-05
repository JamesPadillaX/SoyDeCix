import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { MasterRepository } from '../repositories/master.repository.ts';
import { SettingService } from '../services/setting.service.ts';
import { JWT_SECRET } from '../middlewares/auth.middleware.ts';

const masterRepo = new MasterRepository();
const settingService = new SettingService();

export class PublicController {
  async getLocations(req: Request, res: Response) {
    try {
      const cities = await masterRepo.findCities();
      res.json(cities);
    } catch (error: any) {
      res.status(500).json({ error: 'Error de carga de ubicaciones.' });
    }
  }

  async getCategories(req: Request, res: Response) {
    try {
      const categories = await masterRepo.findCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al obtener categorías.' });
    }
  }

  async getPlans(req: Request, res: Response) {
    try {
      const plans = await masterRepo.findPlans();
      res.json(plans);
    } catch (error: any) {
      res.status(500).json({ error: 'Error al obtener planes.' });
    }
  }

  async getBanners(req: Request, res: Response) {
    try {
      const banners = await masterRepo.findActiveBanners();
      res.json(banners);
    } catch (error: any) {
      res.status(500).json({ error: 'Error de banners.' });
    }
  }

  async getSettings(req: Request, res: Response) {
    try {
      res.json(settingService.getSettings());
    } catch (error: any) {
      res.status(500).json({ error: 'Error al obtener configuración.' });
    }
  }

  async getNotifications(req: Request, res: Response) {
    try {
      const noticias = await masterRepo.findNoticias();
      res.json(noticias);
    } catch (error: any) {
      console.error('Error fetching noticias:', error);
      res.status(500).json({ error: 'Error al obtener noticias.' });
    }
  }

  async submitReport(req: Request, res: Response) {
    try {
      const { motivo, descripcion, email } = req.body;
      if (!motivo || !descripcion) {
        res.status(400).json({ error: 'Motivo y descripción son requeridos.' });
        return;
      }

      let reporterUserId: string | null = null;
      
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        try {
          const decoded = jwt.verify(token, JWT_SECRET) as any;
          reporterUserId = decoded.id;
        } catch (err) {
          // Silently fall back to guest reporter
        }
      }

      const report = await masterRepo.createReport({
        motivo,
        descripcion: email ? `[Reportado por: ${email}] ${descripcion}` : descripcion,
        estado: 'PENDIENTE',
        publicacionId: req.params.id,
        usuarioId: reporterUserId,
      });

      res.status(201).json({
        success: true,
        message: 'Reporte registrado y enviado a revisión de seguridad.',
        data: report
      });
    } catch (error: any) {
      console.error('Report error:', error);
      res.status(500).json({ error: 'Error al radicar el reporte.' });
    }
  }
}
