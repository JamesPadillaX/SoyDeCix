export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  apellidos: string;
  role: 'ADMIN' | 'MODERADOR' | 'USUARIO';
  telefono?: string;
  whatsapp?: string;
  ciudad?: Ciudad;
  distrito?: Distrito;
}

export interface Ciudad {
  id: string;
  nombre: string;
  distritos?: Distrito[];
}

export interface Distrito {
  id: string;
  nombre: string;
  ciudadId: string;
}

export interface Categoria {
  id: string;
  nombre: 'EMPLEOS' | 'ALQUILERES' | 'NEGOCIOS' | 'SERVICIOS' | 'EVENTOS' | 'PROMOCIONES';
  slug: string;
  descripcion?: string;
  icono?: string;
}

export interface Publicacion {
  id: string;
  titulo: string;
  descripcion: string;
  precio?: number | null;
  tipoPrecio: 'FIJO' | 'NEGOCIABLE' | 'GRATIS' | 'MENSUAL' | 'POR_HORA';
  whatsapp: string;
  direccion?: string;
  categoriaId: string;
  usuarioId: string;
  ciudadId: string;
  distritoId: string;
  subcategoria?: string | null;
  estado: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'PAUSADA';
  destacada: boolean;
  planId?: string | null;
  createdAt: string;
  updatedAt: string;
  
  // Especificaciones adicionales opcionales
  dormitorios?: number | null;
  banos?: number | null;
  amoblado?: boolean | null;
  mascotas?: boolean | null;
  cochera?: boolean | null;
  areaMetros?: number | null;
  
  categoria?: Categoria;
  usuario?: {
    id?: string;
    nombre: string;
    apellidos: string;
    email: string;
    telefono?: string;
    whatsapp?: string;
  };
  ciudad?: Ciudad;
  distrito?: Distrito;
  plan?: Plan | null;
  imagenes?: Imagen[];
  estadisticas?: Estadistica[];

  // Especificaciones para la sección Ventas (artículos de segunda mano)
  estadoProducto?: string | null;
  medidas?: string | null;
  caracteristicas?: string | null;
}

export interface Imagen {
  id: string;
  url: string;
  publicacionId: string;
  isPrincipal: boolean;
}

export interface Plan {
  id: string;
  nombre: string;
  precio: number;
  duracionDias: number;
  destacada: boolean;
}

export interface Banner {
  id: string;
  titulo: string;
  imageUrl: string;
  linkUrl?: string;
  posicion: 'BANNER_SUPERIOR' | 'BANNER_LATERAL' | 'BANNER_HOME';
  activo: boolean;
}

export interface Reporte {
  id: string;
  motivo: 'SPAM' | 'INFORMACION_FALSA' | 'CONTENIDO_INAPROPIADO' | 'ESTAFA';
  descripcion: string;
  estado: 'PENDIENTE' | 'REVISADO' | 'DESCARTADO';
  usuarioId?: string | null;
  publicacionId: string;
  createdAt: string;
  
  usuario?: {
    nombre: string;
    apellidos: string;
    email: string;
  } | null;
  publicacion?: {
    id: string;
    titulo: string;
    estado: string;
  };
}

export interface Estadistica {
  id: string;
  publicacionId: string;
  vistas: number;
  clicksWhatsapp: number;
  clicksTotal: number;
}

export interface AdminMetrics {
  metrics: {
    users: number;
    pendingListings: number;
    activeListings: number;
    pendingReports: number;
    totalViews: number;
    totalWhatsappClicks: number;
  };
  categoryDistribution: Array<{
    name: string;
    count: number;
  }>;
}
