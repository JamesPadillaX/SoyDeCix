import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener mínimo 6 caracteres'),
  nombre: z.string().min(2, 'El nombre debe tener mínimo 2 caracteres'),
  apellidos: z.string().min(2, 'Los apellidos deben tener mínimo 2 caracteres'),
  telefono: z.string().optional(),
  whatsapp: z.string().optional(),
  distritoId: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Contraseña requerida'),
});

export const createListingSchema = z.object({
  titulo: z.string().min(5, 'El título debe tener mínimo 5 caracteres'),
  descripcion: z.string().min(15, 'La descripción debe tener mínimo 15 caracteres'),
  precio: z.coerce.number().nullable().optional(),
  tipoPrecio: z.string().default('FIJO'),
  whatsapp: z.string().min(9, 'WhatsApp de contacto inválido'),
  direccion: z.string().optional(),
  categoriaId: z.string(),
  distritoId: z.string(),
  planId: z.string().optional(),
  imageUrl: z.string().optional().nullable(),
  secondaryImages: z.array(z.string()).optional(),
  subcategoria: z.string().optional().nullable(),
  // Opciones de especificaciones para inmuebles/alquileres
  dormitorios: z.coerce.number().nullable().optional(),
  banos: z.coerce.number().nullable().optional(),
  amoblado: z.boolean().nullable().optional(),
  mascotas: z.boolean().nullable().optional(),
  cochera: z.boolean().nullable().optional(),
  areaMetros: z.coerce.number().nullable().optional(),
  // Opciones de especificaciones para artículos de venta (sección Ventas)
  estadoProducto: z.string().optional().nullable(),
  medidas: z.string().optional().nullable(),
  caracteristicas: z.string().optional().nullable(),
});
