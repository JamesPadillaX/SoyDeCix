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
    instagram: "https://www.instagram.com/zerco.gg/",
    tiktok: "https://tiktok.com/@soydecix",
    whatsapp: "https://wa.me/51900000000"
  },
  legales: {
    privacidad: "POLÍTICA DE PRIVACIDAD Y PROTECCIÓN DE DATOS PERSONALES\n\n1. COMPROMISO DE CONFIDENCIALIDAD\nEn SoyDeCix nos tomamos muy en serio la confianza de la comunidad chiclayana. Esta política detalla cómo recopilamos, resguardamos y mostramos la información provista al registrarse o publicar anuncios locales de empleo, alquiler y servicios en Lambayeque.\n\n2. RECOPILACIÓN Y VISIBILIDAD PÚBLICA DE DATOS\nSolo solicitamos y guardamos información esencial para facilitar el contacto directo entre oferente y demandante:\n- Identificación Pública del Usuario: Al registrarse en la plataforma, su NOMBRE y APELLIDOS ingresados pasarán a ser INFORMACIÓN PÚBLICA. Esto significa que cualquier visitante de la web podrá ver su nombre y apellidos vinculados a sus anuncios publicados y a su perfil. Esta medida es indispensable para fomentar la confianza, seguridad y transparencia dentro de la comunidad de Chiclayo.\n- Datos de Acceso Privados: Su dirección de correo electrónico y contraseña se mantienen estrictamente privados y encriptados en nuestros servidores.\n- Datos de Publicaciones: Título del anuncio, descripción, fotografías del servicio, presupuesto referencial y el número de contacto de WhatsApp.\n- Datos de Uso: Preferencias de búsqueda guardadas en favoritos y registros técnicos de seguridad de interacción.\n\n3. USO DE LA INFORMACIÓN Y TRANSPARENCIA\nEl propósito primordial de almacenar estos datos es proveer el funcionamiento óptimo de los listados gratuitos y permitir la validación de identidad básica mediante el nombre público. Bajo ninguna circunstancia vendemos, alquilamos ni transferimos sus datos privados (como el correo electrónico) a terceras empresas con fines publicitarios.\n\n4. CONTROL SOBRE SUS PUBLICACIONES\nEl usuario mantiene el control absoluto y perpetuo sobre el contenido que sube. Puede modificar o dar de baja definitiva cualquier publicación clásica de forma instantánea ingresando a su panel de control privado.\n\n5. ACTUALIZACIONES Y CONTACTO\nNos reservamos el derecho a modificar las políticas para adecuarlas a las normas peruanas de protección de datos (Ley N° 29733). Si tuviera consultas adicionales o requiere la eliminación completa de su perfil, contáctenos mediante la sección correspondiente.",
    terminos: "TÉRMINOS Y CONDICIONES DE USO DE LA PLATAFORMA SOYDECIX\n\n1. NATURALEZA GRATUITA Y EXCLUSIÓN DE COBROS EN LÍNEA\nSoyDeCix es un servicio de anuncios clasificados 100% gratuito diseñado específicamente para impulsar el empleo y los servicios en Chiclayo y todo Lambayeque.\n- CERO COBROS DIRECTOS: Bajo ninguna circunstancia se realiza, procesa ni solicita ningún tipo de pago o cobro directamente en esta página web. No contamos con pasarelas de pago, no requerimos datos de tarjetas de crédito o débito, ni solicitamos transferencias bancarias para el uso ordinario o la publicación de anuncios.\n- Si algún usuario o sistema le solicita ingresar datos de pago o realizar un cobro dentro de la plataforma, repórtelo de inmediato a soporte@soydecix.com, ya que podría tratarse de una suplantación de identidad.\n\n2. RESPONSABILIDAD DEL ANUNCIANTE\nAl registrarse y publicar en cualquiera de nuestras categorías (empleos, arriendos, servicios, etc.), usted asume total responsabilidad civil y penal sobre la veracidad del contenido. Dado que su NOMBRE y APELLIDOS de registro son PÚBLICOS para toda la comunidad, su identidad estará asociada directamente a lo que anuncie:\n- Veracidad: La información, salarios descritos, condiciones de arrendamiento e imágenes deben ser reales y vigentes.\n- Propiedad intelectual: El material fotográfico o marcas presentadas deben ser de su propiedad o contar con permiso formal de uso.\n- Normas de Convivencia: Está prohibido anunciar servicios ilícitos, pirámides financieras, loterías fuera de ley, contenido obsceno o material discriminatorio.\n\n3. EXCLUSIÓN DE GARANTÍAS Y TRANSACCIONES\nLa interacción e intercambio de dinero ocurren íntegramente fuera de la plataforma (usualmente vía chat directo de WhatsApp o contacto presencial):\n- SoyDeCix no audita preventivamente los perfiles de arrendatarios o postulantes. Recomendamos encarecipamente coordinar visitas en espacios públicos y evitar transferir adelantos monetarios sin verificar las credenciales físicas de la contraparte.\n- No nos responsabilizamos por desacuerdos contractuales o incumplimientos laborales resultantes del uso de la cartela gratuita.\n\n4. MODERACIÓN Y EXPULSIÓN DE CONTENIDO\nNos reservamos la potestad unilateral de retirar avisos u omitir de forma permanente cuentas de usuarios que acumulen reportes comunitarios reiterados por spam, suplantación o fraude informático.",
    contacto: "CENTRO DE ATENCIÓN AL CIUDADANO Y SOPORTE DE SOYDECIX\n\nPara cualquier duda técnica, reporte de fraude de un anunciante, sugerencia o problemas en su perfil, ponemos a disposición los canales de atención comunitaria administrados con calidez norteña:\n\n- Correo de Soporte Oficial: soporte@soydecix.com\n- Horario de Atención: Lunes a Sábado de 8:50 AM a 6:00 PM"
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
