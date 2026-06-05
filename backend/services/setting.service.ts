import fs from 'fs';
import path from 'path';

const SETTINGS_PATH = path.join(process.cwd(), 'backend', 'settings.json');

const DEFAULT_SETTINGS = {
  mainHeader: {
    title: "Encuentra todo en Chiclayo",
    subtitle: "Empleos, alquileres, negocios, servicios y promociones en la Capital de la Amistad - Conexión directa por WhatsApp"
  },
  categoryHeaders: {
    "EMPLEOS": {
      title: "Bolsa de Trabajo en Chiclayo",
      subtitle: "Encuentra las mejores ofertas de empleo y prácticas profesionales de inmediato.",
      subcategories: ["Trabajo remoto", "Tiempo completo", "Medio tiempo", "Prácticas"]
    },
    "ALQUILERES": {
      title: "Alquileres en Santa Victoria, Pimentel y Chiclayo",
      subtitle: "Busca mini-departamentos, habitaciones y locales comerciales con trato directo.",
      subcategories: ["Mini-departamentos", "Habitaciones", "Casas", "Locales comerciales"]
    },
    "NEGOCIOS": {
      title: "Negocios y Emprendamientos Chiclayanos",
      subtitle: "Descubre y apoya a las tiendas, restaurantes y emprendedores locales.",
      subcategories: ["Restaurantes", "Tiendas de ropa", "Minimarkets", "Tecnología"]
    },
    "SERVICIOS": {
      title: "Servicios Profesionales de Confianza",
      subtitle: "Técnicos, especialistas y profesionales a tu servicio en Lambayeque.",
      subcategories: ["Gasfitería", "Electricista", "Belleza y Estilo", "Mudanzas"]
    },
    "EVENTOS": {
      title: "Eventos y Conciertos en Chiclayo",
      subtitle: "Entérate de las mejores ferias, talleres y actividades de esta semana.",
      subcategories: ["Conciertos", "Talleres", "Ferias", "Conferencias"]
    },
    "PROMOCIONES": {
      title: "Descuentos y Promociones Exclusivas",
      subtitle: "Ahorra con las liquidaciones, cupones y ofertas imperdibles de hoy.",
      subcategories: ["Descuentos", "2x1", "Cupones", "Liquidación"]
    }
  },
  socials: {
    instagram: "https://instagram.com/soy_de_cix",
    tiktok: "https://tiktok.com/@soydecix",
    whatsapp: "https://wa.me/51900000000"
  },
  legales: {
    privacidad: "Política de Privacidad de SoyDeCix. Respetamos tu privacidad y protegemos tus datos personales conforme a la ley peruana.",
    terminos: "Términos y Condiciones de Uso de la Plataforma. Los usuarios deben publicar información fidedigna y evitar el spam de cualquier tipo.",
    contacto: "Contacto / Soporte: Escríbenos a soporte@soydecix.com o por WhatsApp al +51 900 000 000 para cualquier duda o consulta."
  },
  noticias: [
    {
      id: "1",
      tipo: "NOVEDAD",
      titulo: "¡Lanzamiento del nuevo sistema de filtros inteligentes!",
      contenido: "Hemos renovado por completo la experiencia de búsqueda en SoyDeCix. Ahora los selectores de categorías, zonas y tipos de pago son súper responsivos y cuentan con soporte completo de Bottom Drawers para celulares. ¡Pruébalos y encuentra lo que necesitas en segundos!",
      fecha: "05 de Jun, 2026",
      autor: "Equipo de Soporte"
    },
    {
      id: "2",
      tipo: "PROBLEMA",
      titulo: "Intermitencia reportada en la carga de imágenes",
      contenido: "Estamos experimentando una breve latencia en el servidor de almacenamiento de fotos debido a una actualización de seguridad en la nube de Lambayeque. El equipo técnico ya está trabajando en resolverlo. Los anuncios siguen publicándose con normalidad.",
      fecha: "05 de Jun, 2026",
      autor: "Área de Tecnología"
    },
    {
      id: "3",
      tipo: "INFO",
      titulo: "Reglas de Convivencia y Seguridad en Chiclayo",
      contenido: "Recuerda que SoyDeCix es 100% gratuito. Nunca compartas tus códigos de verificación OTP ni realices transferencias de dinero sin antes verificar la legitimidad del anunciante de forma presencial.",
      fecha: "04 de Jun, 2026",
      autor: "Moderación SoyDeCix"
    },
    {
      id: "4",
      tipo: "EVENTO",
      titulo: "Campaña de Apoyo al Comercio Local Lambayecano",
      contenido: "Este fin de semana impulsaremos de forma destacada a todos los emprendedores independientes de Pimentel, Chiclayo y Lambayeque. Los anuncios en la sección \"Negocios\" recibirán exposición extra sin costo.",
      fecha: "02 de Jun, 2026",
      autor: "Comunicaciones"
    }
  ]
};

export class SettingService {
  getSettings() {
    try {
      if (fs.existsSync(SETTINGS_PATH)) {
        const data = fs.readFileSync(SETTINGS_PATH, 'utf-8');
        return JSON.parse(data);
      }
    } catch (err) {
      console.error('Error reading settings, fallback to defaults:', err);
    }
    
    // Create default setting file if missing
    try {
      const dir = path.dirname(SETTINGS_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(SETTINGS_PATH, JSON.stringify(DEFAULT_SETTINGS, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error creating default settings:', err);
    }
    return DEFAULT_SETTINGS;
  }

  saveSettings(settings: any) {
    try {
      const dir = path.dirname(SETTINGS_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving settings:', err);
      throw err;
    }
  }
}
