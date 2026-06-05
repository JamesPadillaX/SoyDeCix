import { Response } from 'express';
import { AuthService } from '../services/auth.service.ts';
import { registerSchema, loginSchema } from '../validators/schemas.ts';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.ts';

const authService = new AuthService();

export class AuthController {
  async register(req: AuthenticatedRequest, res: Response) {
    try {
      const parseRes = registerSchema.safeParse(req.body);
      if (!parseRes.success) {
        res.status(400).json({ errors: parseRes.error.flatten().fieldErrors });
        return;
      }

      const result = await authService.register(parseRes.data, req.ip);
      res.status(201).json({
        token: result.token,
        user: {
          id: result.user.id,
          email: result.user.email,
          nombre: result.user.nombre,
          apellidos: result.user.apellidos,
          role: result.user.role,
          telefono: result.user.telefono,
          whatsapp: result.user.whatsapp,
          ciudad: result.user.ciudad,
          distrito: result.user.distrito,
        }
      });
    } catch (error: any) {
      console.error('Register error:', error);
      res.status(500).json({ error: error.message || 'Error del servidor al registrar usuario.' });
    }
  }

  async login(req: AuthenticatedRequest, res: Response) {
    try {
      const parseRes = loginSchema.safeParse(req.body);
      if (!parseRes.success) {
        res.status(400).json({ errors: parseRes.error.flatten().fieldErrors });
        return;
      }

      const result = await authService.login(parseRes.data, req.ip);
      res.json({
        token: result.token,
        user: {
          id: result.user.id,
          email: result.user.email,
          nombre: result.user.nombre,
          apellidos: result.user.apellidos,
          role: result.user.role,
          telefono: result.user.telefono,
          whatsapp: result.user.whatsapp,
          ciudad: result.user.ciudad,
          distrito: result.user.distrito,
        }
      });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(401).json({ error: error.message || 'Error interno del servidor.' });
    }
  }

  async getProfile(req: AuthenticatedRequest, res: Response) {
    try {
      const user = await authService.getProfile(req.user!.id);
      res.json({
        user: {
          id: user.id,
          email: user.email,
          nombre: user.nombre,
          apellidos: user.apellidos,
          role: user.role,
          telefono: user.telefono,
          whatsapp: user.whatsapp,
          ciudad: user.ciudad,
          distrito: user.distrito,
        }
      });
    } catch (error: any) {
      res.status(404).json({ error: error.message || 'Usuario no encontrado.' });
    }
  }

  async updateProfile(req: AuthenticatedRequest, res: Response) {
    try {
      const updated = await authService.updateProfile(req.user!.id, req.body);
      res.json({
        user: {
          id: updated.id,
          email: updated.email,
          nombre: updated.nombre,
          apellidos: updated.apellidos,
          role: updated.role,
          telefono: updated.telefono,
          whatsapp: updated.whatsapp,
          ciudad: updated.ciudad,
          distrito: updated.distrito,
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error de base de datos al guardar perfil.' });
    }
  }

  async changePassword(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await authService.changePassword(req.user!.id, req.body, req.ip);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Error al cambiar contraseña.' });
    }
  }
}
