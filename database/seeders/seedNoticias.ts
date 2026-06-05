import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DEFAULT_NOTICIAS = [
  {
    tipo: "NOVEDAD",
    titulo: "¡Lanzamiento del nuevo sistema de filtros inteligentes!",
    contenido: "Hemos renovado por completo la experiencia de búsqueda en SoyDeCix. Ahora los selectores de categorías, zonas y tipos de pago son súper responsivos y cuentan con soporte completo de Bottom Drawers para celulares. ¡Pruébalos y encuentra lo que necesitas en segundos!",
    fecha: "05 de Jun, 2026",
    autor: "Equipo de Soporte"
  },
  {
    tipo: "PROBLEMA",
    titulo: "Intermitencia reportada en la carga de imágenes",
    contenido: "Estamos experimentando una breve latencia en el servidor de almacenamiento de fotos debido a una actualización de seguridad en la nube de Lambayeque. El equipo técnico ya está trabajando en resolverlo. Los anuncios siguen publicándose con normalidad.",
    fecha: "05 de Jun, 2026",
    autor: "Área de Tecnología"
  },
  {
    tipo: "INFO",
    titulo: "Reglas de Convivencia y Seguridad en Chiclayo",
    contenido: "Recuerda que SoyDeCix es 100% gratuito. Nunca compartas tus códigos de verificación OTP ni realices transferencias de dinero sin antes verificar la legitimidad del anunciante de forma presencial.",
    fecha: "04 de Jun, 2026",
    autor: "Moderación SoyDeCix"
  },
  {
    tipo: "EVENTO",
    titulo: "Campaña de Apoyo al Comercio Local Lambayecano",
    contenido: "Este fin de semana impulsaremos de forma destacada a todos los emprendedores independientes de Pimentel, Chiclayo y Lambayeque. Los anuncios en la sección \"Negocios\" recibirán exposición extra sin costo.",
    fecha: "02 de Jun, 2026",
    autor: "Comunicaciones"
  }
];

async function main() {
  console.log("Seeding default notifications into the database...");
  
  // Clean first
  await prisma.noticia.deleteMany({});
  
  for (const n of DEFAULT_NOTICIAS) {
    await prisma.noticia.create({
      data: n
    });
  }
  
  console.log("Done seeding notifications successfully!");
}

main()
  .catch(err => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
