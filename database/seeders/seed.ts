import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function seedDatabase() {
  console.log('🌱 Starting database seeding...');

  try {
    // 1. Seed Cities (Ciudades) and Districts (Distritos)
    const chiclayo = await prisma.ciudad.upsert({
      where: { nombre: 'Chiclayo' },
      update: {},
      create: { nombre: 'Chiclayo' },
    });

    const distritosChiclayo = [
      'Chiclayo',
      'Pimentel',
      'José Leonardo Ortiz',
      'La Victoria',
      'Lambayeque',
      'Reque',
      'Monsefú',
      'Picsi',
      'Santa Victoria',
      'Las Brisas',
    ];

    for (const dNombre of distritosChiclayo) {
      await prisma.distrito.upsert({
        where: {
          nombre_ciudadId: {
            nombre: dNombre,
            ciudadId: chiclayo.id,
          },
        },
        update: {},
        create: {
          nombre: dNombre,
          ciudadId: chiclayo.id,
        },
      });
    }

    // 2. Seed Categories (Categorías)
    const categorias = [
      { nombre: 'EMPLEOS', slug: 'empleos', descripcion: 'Ofertas de trabajo, prácticas y oportunidades laborales.', icono: 'Briefcase' },
      { nombre: 'ALQUILERES', slug: 'alquileres', descripcion: 'Departamentos, habitaciones, oficinas y locales comerciales.', icono: 'Home' },
      { nombre: 'NEGOCIOS', slug: 'negocios', descripcion: 'Directorio de tiendas, restaurantes, emprendimientos locales.', icono: 'Store' },
      { nombre: 'SERVICIOS', slug: 'servicios', descripcion: 'Profesionales, técnicos, delivery, mantenimiento y asesorías.', icono: 'Wrench' },
      { nombre: 'EVENTOS', slug: 'eventos', descripcion: 'Conciertos, seminarios, charlas y actividades culturales.', icono: 'Calendar' },
      { nombre: 'PROMOCIONES', slug: 'promociones', descripcion: 'Descuentos, ofertas especiales y cupones de las tiendas cix.', icono: 'Tag' },
    ];

    for (const cat of categorias) {
      await prisma.categoria.upsert({
        where: { nombre: cat.nombre },
        update: { descripcion: cat.descripcion, icono: cat.icono, slug: cat.slug },
        create: cat,
      });
    }

    // 3. Seed Subscription Plans (Planes)
    const planes = [
      { nombre: 'Plan Gratuito', precio: 0.0, duracionDias: 30, destacada: false },
      { nombre: 'Plan Emprendedor', precio: 19.90, duracionDias: 30, destacada: true },
      { nombre: 'Plan Premium', precio: 49.90, duracionDias: 30, destacada: true },
      { nombre: 'Plan Empresa', precio: 99.90, duracionDias: 60, destacada: true },
    ];

    for (const pl of planes) {
      await prisma.plan.upsert({
        where: { nombre: pl.nombre },
        update: { precio: pl.precio, duracionDias: pl.duracionDias, destacada: pl.destacada },
        create: pl,
      });
    }

    // 4. Seed Banners
    const existingBanners = await prisma.banner.count();
    if (existingBanners === 0) {
      await prisma.banner.createMany({
        data: [
          {
            titulo: '¡Súbete a SoyDeCix Premium!',
            imageUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80',
            linkUrl: '/dashboard',
            posicion: 'BANNER_SUPERIOR',
            activo: true,
          },
          {
            titulo: 'Anuncia tu Restaurante con un Banner Lateral',
            imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80',
            linkUrl: '#',
            posicion: 'BANNER_LATERAL',
            activo: true,
          },
          {
            titulo: 'Encuentra las mejores ofertas de Chiclayo',
            imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80',
            linkUrl: '/promociones',
            posicion: 'BANNER_HOME',
            activo: true,
          },
        ],
      });
    }

    // 5. Seed Users (Admin, Moderador, standard demo User)
    const adminHashedPassword = await bcrypt.hash('admin123', 10);
    const modHashedPassword = await bcrypt.hash('moderador123', 10);
    const userHashedPassword = await bcrypt.hash('usuario123', 10);

    const defaultDistrito = await prisma.distrito.findFirst({
      where: { nombre: 'Chiclayo' },
    });

    const mockAdmin = await prisma.usuario.upsert({
      where: { email: 'admin@soydecix.com' },
      update: {},
      create: {
        email: 'admin@soydecix.com',
        passwordHash: adminHashedPassword,
        nombre: 'Admin',
        apellidos: 'SoyDeCix',
        telefono: '+51 987654321',
        whatsapp: '51987654321',
        role: 'ADMIN',
        ciudadId: chiclayo.id,
        distritoId: defaultDistrito?.id,
      },
    });

    await prisma.usuario.upsert({
      where: { email: 'moderador@soydecix.com' },
      update: {},
      create: {
        email: 'moderador@soydecix.com',
        passwordHash: modHashedPassword,
        nombre: 'Mateo',
        apellidos: 'Moderador',
        telefono: '+51 912345678',
        whatsapp: '51912345678',
        role: 'MODERADOR',
        ciudadId: chiclayo.id,
        distritoId: defaultDistrito?.id,
      },
    });

    const mockUserObj = await prisma.usuario.upsert({
      where: { email: 'user@soydecix.com' },
      update: {},
      create: {
        email: 'user@soydecix.com',
        passwordHash: userHashedPassword,
        nombre: 'Gerson',
        apellidos: 'García',
        telefono: '+51 955443322',
        whatsapp: '51955443322',
        role: 'USUARIO',
        ciudadId: chiclayo.id,
        distritoId: defaultDistrito?.id,
      },
    });

    // 6. Seed some test Publications to make app look populated out of the box
    const listCount = await prisma.publicacion.count();
    if (listCount === 0) {
      console.log('📦 Seeding initial mock classified advertisements...');
      
      const catEmpleos = await prisma.categoria.findUnique({ where: { nombre: 'EMPLEOS' } });
      const catAlquileres = await prisma.categoria.findUnique({ where: { nombre: 'ALQUILERES' } });
      const catNegocios = await prisma.categoria.findUnique({ where: { nombre: 'NEGOCIOS' } });
      const catServicios = await prisma.categoria.findUnique({ where: { nombre: 'SERVICIOS' } });
      const catPromociones = await prisma.categoria.findUnique({ where: { nombre: 'PROMOCIONES' } });

      const distPimentel = await prisma.distrito.findFirst({ where: { nombre: 'Pimentel' } });
      const distChiclayo = await prisma.distrito.findFirst({ where: { nombre: 'Chiclayo' } });
      const distVL = await prisma.distrito.findFirst({ where: { nombre: 'La Victoria' } });

      const freePlan = await prisma.plan.findFirst({ where: { nombre: 'Plan Gratuito' } });
      const premiumPlan = await prisma.plan.findFirst({ where: { nombre: 'Plan Premium' } });

      if (catEmpleos && distChiclayo) {
        const pub1 = await prisma.publicacion.create({
          data: {
            titulo: 'Desarrollador Web React Jr - Chiclayo',
            descripcion: 'Importante empresa de retail chiclayana busca desarrollador frontend con experiencia en React, Tailwind CSS y TypeScript para integrar herramientas ecommerce locales. Salario competitivo, presencial en Chiclayo Centro.',
            precio: 1500.0,
            tipoPrecio: 'MENSUAL',
            whatsapp: '51955443322',
            direccion: 'Calle Balta 456, Chiclayo',
            categoriaId: catEmpleos.id,
            usuarioId: mockUserObj.id,
            ciudadId: chiclayo.id,
            distritoId: distChiclayo.id,
            estado: 'APROBADA',
            destacada: true,
            planId: premiumPlan?.id,
          }
        });
        await prisma.imagen.create({
          data: {
            url: 'https://images.unsplash.com/photo-1542744094-3a31f103e35f?auto=format&fit=crop&w=600&q=80',
            publicacionId: pub1.id,
            isPrincipal: true
          }
        });
        await prisma.estadistica.create({
          data: {
            publicacionId: pub1.id,
            vistas: 124,
            clicksWhatsapp: 12,
            clicksTotal: 34
          }
        });
      }

      if (catAlquileres && distPimentel) {
        const pub2 = await prisma.publicacion.create({
          data: {
            titulo: 'Mini-Departamento de Estreno Amoblado',
            descripcion: 'Excelente mini departamento ideal para estudiantes de la USAT o UDCH o veraneantes. Contiene 1 cama de dos plazas, kitchenette, baño integrado, smart TV, wifi y agua caliente incluidos en el precio. A 3 cuadras del malecón de Pimentel.',
            precio: 750.0,
            tipoPrecio: 'MENSUAL',
            whatsapp: '51987654321',
            direccion: 'Av. Quiñones 820, Pimentel',
            categoriaId: catAlquileres.id,
            usuarioId: mockAdmin.id,
            ciudadId: chiclayo.id,
            distritoId: distPimentel.id,
            estado: 'APROBADA',
            destacada: false,
            planId: freePlan?.id,
          }
        });
        await prisma.imagen.create({
          data: {
            url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
            publicacionId: pub2.id,
            isPrincipal: true
          }
        });
        await prisma.estadistica.create({
          data: {
            publicacionId: pub2.id,
            vistas: 205,
            clicksWhatsapp: 45,
            clicksTotal: 78
          }
        });
      }

      if (catNegocios && distChiclayo) {
        const pub3 = await prisma.publicacion.create({
          data: {
            titulo: 'Pollería Brasa & Sabor Cix',
            descripcion: 'El mejor pollo a la brasa con el auténtico toque chiclayano. Visítanos con toda la familia en nuestro local central o pide por nuestro WhatsApp delivery. Crujiente, sabroso y con papas nativas 100% peruanas.',
            precio: 65.0,
            tipoPrecio: 'FIJO',
            whatsapp: '51912345678',
            direccion: 'Av. Sáenz Peña 1020, Chiclayo',
            categoriaId: catNegocios.id,
            usuarioId: mockAdmin.id,
            ciudadId: chiclayo.id,
            distritoId: distChiclayo.id,
            estado: 'APROBADA',
            destacada: true,
            planId: premiumPlan?.id,
          }
        });
        await prisma.imagen.create({
          data: {
            url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80',
            publicacionId: pub3.id,
            isPrincipal: true
          }
        });
        await prisma.estadistica.create({
          data: {
            publicacionId: pub3.id,
            vistas: 450,
            clicksWhatsapp: 92,
            clicksTotal: 120
          }
        });
      }

      if (catServicios && distVL) {
        const pub4 = await prisma.publicacion.create({
          data: {
            titulo: 'Servicio Técnico de Refrigeradoras y Lavadoras',
            descripcion: 'Maestro Jorge Técnico especialista a domicilio en Chiclayo, La Victoria y JLO. Solución inmediata de fugas de gas, fallas de motor, ruidos extraños, mantenimiento preventivo. Repuestos 100% originales con garantía escrita.',
            precio: null,
            tipoPrecio: 'NEGOCIABLE',
            whatsapp: '51955443322',
            direccion: 'Las Brisas 2da Etapa, La Victoria',
            categoriaId: catServicios.id,
            usuarioId: mockUserObj.id,
            ciudadId: chiclayo.id,
            distritoId: distVL.id,
            estado: 'APROBADA',
            destacada: false,
            planId: freePlan?.id,
          }
        });
        await prisma.imagen.create({
          data: {
            url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80',
            publicacionId: pub4.id,
            isPrincipal: true
          }
        });
        await prisma.estadistica.create({
          data: {
            publicacionId: pub4.id,
            vistas: 88,
            clicksWhatsapp: 14,
            clicksTotal: 25
          }
        });
      }

      if (catPromociones && distChiclayo) {
        const pub5 = await prisma.publicacion.create({
          data: {
            titulo: '¡Súper Combo Chiclayano: Tortas de King Kong de Manjar y Lúcuma!',
            descripcion: 'Empresa Dulce Tradición ofrece pack de 3 King Kones grandes por temporada de aniversario chiclayana. Solo esta semana llevando el combo te regalamos un tarro de manjar blanco de 250gr. Delivery gratuito a todo Chiclayo Metropolitano.',
            precio: 35.0,
            tipoPrecio: 'FIJO',
            whatsapp: '51987654321',
            direccion: 'Calle Real 140, Lambayeque',
            categoriaId: catPromociones.id,
            usuarioId: mockAdmin.id,
            ciudadId: chiclayo.id,
            distritoId: distChiclayo.id,
            estado: 'APROBADA',
            destacada: true,
            planId: premiumPlan?.id,
          }
        });
        await prisma.imagen.create({
          data: {
            url: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
            publicacionId: pub5.id,
            isPrincipal: true
          }
        });
        await prisma.estadistica.create({
          data: {
            publicacionId: pub5.id,
            vistas: 410,
            clicksWhatsapp: 89,
            clicksTotal: 104
          }
        });
        
        // Let's create a pending test report for moderation testing
        await prisma.reporte.create({
          data: {
            motivo: 'INFORMACION_FALSA',
            descripcion: 'El precio anunciado de 35 soles no coincide con el de su catálogo de WhatsApp que dice 45 soles.',
            publicacionId: pub5.id,
            estado: 'PENDIENTE',
            usuarioId: mockUserObj.id,
          }
        });
      }
    }

    console.log('✅ Database seeding finished successfully.');
  } catch (error) {
    console.error('❌ Error during database seeding:', error);
  } finally {
    await prisma.$disconnect();
  }
}
