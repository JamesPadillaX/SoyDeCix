import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/user.repository.ts';
import { AuditRepository } from '../repositories/audit.repository.ts';
import { MasterRepository } from '../repositories/master.repository.ts';
import { JWT_SECRET } from '../middlewares/auth.middleware.ts';

const userRepo = new UserRepository();
const auditRepo = new AuditRepository();
const masterRepo = new MasterRepository();

export class AuthService {
  async register(body: any, ip?: string) {
    const { email, password, nombre, apellidos, telefono, whatsapp, distritoId } = body;

    const existingUser = await userRepo.findByEmail(email);
    if (existingUser) {
      throw new Error('El correo electrónico ya se encuentra registrado.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const chiclayo = await masterRepo.findFirstCity('Chiclayo');

    let sanitizedWa = whatsapp ? whatsapp.replace(/\D/g, '') : undefined;
    if (sanitizedWa && sanitizedWa.startsWith('9')) {
      sanitizedWa = '51' + sanitizedWa;
    }

    const user = await userRepo.create({
      email,
      passwordHash: hashedPassword,
      nombre,
      apellidos,
      telefono,
      whatsapp: sanitizedWa,
      role: 'USUARIO',
      ciudadId: chiclayo?.id,
      distritoId: distritoId || null,
    });

    await auditRepo.create({
      usuarioId: user.id,
      accion: 'REGISTRO',
      detalles: `Usuario registrado: ${user.email}`,
      ipAddress: ip,
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, nombre: user.nombre },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return { token, user };
  }

  async login(body: any, ip?: string) {
    const { email, password } = body;

    const user = await userRepo.findByEmail(email);
    if (!user) {
      throw new Error('Credenciales inválidas.');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Credenciales inválidas.');
    }

    await auditRepo.create({
      usuarioId: user.id,
      accion: 'LOGIN',
      detalles: `Usuario inició sesión: ${user.email}`,
      ipAddress: ip,
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, nombre: user.nombre },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return { token, user };
  }

  async getProfile(userId: string) {
    const user = await userRepo.findById(userId);
    if (!user) {
      throw new Error('Usuario no encontrado.');
    }
    return user;
  }

  async updateProfile(userId: string, body: any) {
    const { nombre, apellidos, telefono, whatsapp, distritoId } = body;

    let sanitizedWa = whatsapp ? whatsapp.replace(/\D/g, '') : undefined;
    if (sanitizedWa && sanitizedWa.startsWith('9')) {
      sanitizedWa = '51' + sanitizedWa;
    }

    return userRepo.update(userId, {
      nombre: nombre || undefined,
      apellidos: apellidos || undefined,
      telefono: telefono !== undefined ? telefono : undefined,
      whatsapp: sanitizedWa !== undefined ? sanitizedWa : undefined,
      distritoId: distritoId !== undefined ? distritoId : undefined,
    });
  }

  async changePassword(userId: string, body: any, ip?: string) {
    const { currentPassword, newPassword } = body;
    if (!currentPassword || !newPassword) {
      throw new Error('Se requiere la contraseña actual y la nueva.');
    }

    const user = await userRepo.findById(userId);
    if (!user) {
      throw new Error('Usuario no encontrado.');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new Error('La contraseña actual ingresada es incorrecta.');
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await userRepo.updatePasswordHash(user.id, hashed);

    await auditRepo.create({
      usuarioId: user.id,
      accion: 'CAMBIO_PASSWORD',
      detalles: 'Se cambió la contraseña de acceso.',
      ipAddress: ip,
    });

    return { success: true };
  }
}
