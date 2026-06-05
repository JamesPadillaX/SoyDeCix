import { useState, useEffect } from 'react';
import { ArrowLeft, Shield, FileText, HelpCircle, Heart, Instagram, MessageCircle, ExternalLink, Globe, Landmark, Copy, Check } from 'lucide-react';

import { useParams, useNavigate } from 'react-router-dom';

interface Settings {
  socials: {
    instagram: string;
    tiktok: string;
    whatsapp: string;
  };
  legales: {
    privacidad: string;
    terminos: string;
    contacto: string;
  };
}

interface LegalViewProps {
  initialSection?: 'privacidad' | 'terminos' | 'contacto';
  onBack?: () => void;
}

export default function LegalView({ initialSection = 'privacidad', onBack }: LegalViewProps) {
  const { section } = useParams<{ section: string }>();
  const navigate = useNavigate();
  const defaultBack = onBack || (() => navigate('/'));
  
  const resolvedSection = (section || initialSection || 'privacidad') as 'privacidad' | 'terminos' | 'contacto';
  const [activeTab, setActiveTab] = useState<'privacidad' | 'terminos' | 'contacto'>(resolvedSection);

  useEffect(() => {
    if (section && (section === 'privacidad' || section === 'terminos' || section === 'contacto')) {
      setActiveTab(section);
    }
  }, [section]);

  useEffect(() => {
    const titles = {
      privacidad: 'Política de Privacidad - SoyDeCix',
      terminos: 'Términos y Condiciones - SoyDeCix',
      contacto: 'Contacto y Soporte - SoyDeCix',
    };
    document.title = titles[activeTab] || 'Información Legal - SoyDeCix';
  }, [activeTab]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/settings');
        if (res.ok) {
          const data = await res.json();
          setSettings(data);
        }
      } catch (err) {
        console.error('Error cargando legales:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const socials = settings?.socials || {
    instagram: "https://www.instagram.com/zerco.gg/",
    tiktok: "https://tiktok.com/@soydecix",
    whatsapp: "https://wa.me/51900000000"
  };

  const legales = settings?.legales || {
    privacidad: `POLÍTICA DE PRIVACIDAD Y PROTECCIÓN DE DATOS PERSONALES

1. COMPROMISO DE CONFIDENCIALIDAD
En SoyDeCix nos tomamos muy en serio la confianza de la comunidad chiclayana. Esta política detalla cómo recopilamos, resguardamos y mostramos la información provista al registrarse o publicar anuncios locales de empleo, alquiler y servicios en Lambayeque.

2. RECOPILACIÓN Y VISIBILIDAD PÚBLICA DE DATOS
Solo solicitamos y guardamos información esencial para facilitar el contacto directo entre oferente y demandante:
- Identificación Pública del Usuario: Al registrarse en la plataforma, su NOMBRE y APELLIDOS ingresados pasarán a ser INFORMACIÓN PÚBLICA. Esto significa que cualquier visitante de la web podrá ver su nombre y apellidos vinculados a sus anuncios publicados y a su perfil. Esta medida es indispensable para fomentar la confianza, seguridad y transparencia dentro de la comunidad de Chiclayo.
- Datos de Acceso Privados: Su dirección de correo electrónico y contraseña se mantienen estrictamente privados y encriptados en nuestros servidores.
- Datos de Publicaciones: Título del anuncio, descripción, fotografías del servicio, presupuesto referencial y el número de contacto de WhatsApp.
- Datos de Uso: Preferencias de búsqueda guardadas en favoritos y registros técnicos de seguridad de interacción.

3. USO DE LA INFORMACIÓN Y TRANSPARENCIA
El propósito primordial de almacenar estos datos es proveer el funcionamiento óptimo de los listados gratuitos y permitir la validación de identidad básica mediante el nombre público. Bajo ninguna circunstancia vendemos, alquilamos ni transferimos sus datos privados (como el correo electrónico) a terceras empresas con fines publicitarios.

4. CONTROL SOBRE SUS PUBLICACIONES
El usuario mantiene el control absoluto y perpetuo sobre el contenido que sube. Puede modificar o dar de baja definitiva cualquier publicación clásica de forma instantánea ingresando a su panel de control privado.

5. ACTUALIZACIONES Y CONTACTO
Nos reservamos el derecho a modificar las políticas para adecuarlas a las normas peruanas de protección de datos (Ley N° 29733). Si tuviera consultas adicionales o requiere la eliminación completa de su perfil, contáctenos mediante la sección correspondiente.`,
    terminos: `TÉRMINOS Y CONDICIONES DE USO DE LA PLATAFORMA SOYDECIX

1. NATURALEZA GRATUITA Y EXCLUSIÓN DE COBROS EN LÍNEA
SoyDeCix es un servicio de anuncios clasificados 100% gratuito diseñado específicamente para impulsar el empleo y los servicios en Chiclayo y todo Lambayeque.
- CERO COBROS DIRECTOS: Bajo ninguna circunstancia se realiza, procesa ni solicita ningún tipo de pago o cobro directamente en esta página web. No contamos con pasarelas de pago, no requerimos datos de tarjetas de crédito o débito, ni solicitamos transferencias bancarias para el uso ordinario o la publicación de anuncios.
- Si algún usuario o sistema le solicita ingresar datos de pago o realizar un cobro dentro de la plataforma, repórtelo de inmediato a soporte@soydecix.com, ya que podría tratarse de una suplantación de identidad.

2. RESPONSABILIDAD DEL ANUNCIANTE
Al registrarse y publicar en cualquiera de nuestras categorías (empleos, arriendos, servicios, etc.), usted asume total responsabilidad civil y penal sobre la veracidad del contenido. Dado que su NOMBRE y APELLIDOS de registro son PÚBLICOS para toda la comunidad, su identidad estará asociada directamente a lo que anuncie:
- Veracidad: La información, salarios descritos, condiciones de arrendamiento e imágenes deben ser reales y vigentes.
- Propiedad intelectual: El material fotográfico o marcas presentadas deben ser de su propiedad o contar con permiso formal de uso.
- Normas de Convivencia: Está prohibido anunciar servicios ilícitos, pirámides financieras, loterías fuera de ley, contenido obsceno o material discriminatorio.

3. EXCLUSIÓN DE GARANTÍAS Y TRANSACCIONES
La interacción e intercambio de dinero ocurren íntegramente fuera de la plataforma (usualmente vía chat directo de WhatsApp o contacto presencial):
- SoyDeCix no audita preventivamente los perfiles de arrendatarios o postulantes. Recomendamos encarecipamente coordinar visitas en espacios públicos y evitar transferir adelantos monetarios sin verificar las credenciales físicas de la contraparte.
- No nos responsabilizamos por desacuerdos contractuales o incumplimientos laborales resultantes del uso de la cartela gratuita.

4. MODERACIÓN Y EXPULSIÓN DE CONTENIDO
Nos reservamos la potestad unilateral de retirar avisos u omitir de forma permanente cuentas de usuarios que acumulen reportes comunitarios reiterados por spam, suplantación o fraude informático.`,
    contacto: `CENTRO DE ATENCIÓN AL CIUDADANO Y SOPORTE DE SOYDECIX

Para cualquier duda técnica, reporte de fraude de un anunciante, sugerencia o problemas en su perfil, ponemos a disposición los canales de atención comunitaria administrados con calidez norteña:

- Correo de Soporte Oficial: soporte@soydecix.com
- Horario de Atención: Lunes a Sábado de 8:50 AM a 6:00 PM`
  };

  const currentContent = activeTab === 'privacidad' 
    ? legales.privacidad 
    : activeTab === 'terminos' 
      ? legales.terminos 
      : legales.contacto;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto pb-12">
      
      {/* 1. COMPACT BACK ACTION BAR */}
      <div className="flex items-center justify-between">
        <button
          onClick={defaultBack}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 rounded-full border border-slate-205 shadow-sm transition active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a Inicio
        </button>
        <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-3 py-1 rounded-full uppercase tracking-wider font-semibold">
          Última actualización: 2026
        </span>
      </div>

      {/* 2. HERO COVER BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-8 md:p-12 text-white border border-slate-800 shadow-md">
        <div className="absolute top-0 right-0 h-48 w-48 rounded-full bg-orange-500/10 blur-[80px]" />
        <div className="absolute bottom-0 left-10 h-48 w-48 rounded-full bg-blue-500/10 blur-[80px]" />
        
        <div className="relative space-y-3 z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 px-3 py-1 text-[10px] font-black tracking-widest text-indigo-300 uppercase">
            <Shield className="h-3.5 w-3.5" /> Seguridad Jurídica de la comunidad
          </span>
          <h1 className="font-display text-2.5xl md:text-3.5xl font-black tracking-tight text-white leading-none">
            Información Legal y <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-orange-400">Canales Oficiales</span>
          </h1>
          <p className="text-xs md:text-sm text-slate-300 max-w-2xl font-normal leading-relaxed">
            Consulta y comprende las políticas de tratamiento de datos, nuestras directrices de uso y los distintos canales de soporte directo autorizados por SoyDeCix.
          </p>
        </div>
      </div>

      {/* 3. CORE TWO COLUMN CONTENT SHELL */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Responsive Horizontal / Vertical Tabs Menu */}
        <div className="md:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-1">
          <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-3 mb-3">Secciones Disponibles</h2>
          
          <button
            onClick={() => setActiveTab('privacidad')}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left text-xs font-bold ring-offset-white transition duration-150 cursor-pointer ${
              activeTab === 'privacidad' 
                ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Shield className={`h-4.5 w-4.5 ${activeTab === 'privacidad' ? 'text-blue-600' : 'text-slate-400'}`} />
            <div>
              <p className="font-black">Política de Privacidad</p>
              <p className="text-[9px] text-slate-400 font-normal mt-0.5">Cómo resguardamos tus datos</p>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('terminos')}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left text-xs font-bold ring-offset-white transition duration-150 cursor-pointer ${
              activeTab === 'terminos' 
                ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <FileText className={`h-4.5 w-4.5 ${activeTab === 'terminos' ? 'text-blue-600' : 'text-slate-400'}`} />
            <div>
              <p className="font-black">Términos y Condiciones</p>
              <p className="text-[9px] text-slate-400 font-normal mt-0.5">Normas generales de uso</p>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('contacto')}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left text-xs font-bold ring-offset-white transition duration-150 cursor-pointer ${
              activeTab === 'contacto' 
                ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <HelpCircle className={`h-4.5 w-4.5 ${activeTab === 'contacto' ? 'text-blue-600' : 'text-slate-400'}`} />
            <div>
              <p className="font-black">Contacto y Soporte</p>
              <p className="text-[9px] text-slate-400 font-normal mt-0.5">Canales de asesoría rápida</p>
            </div>
          </button>

          <div className="pt-4 mt-4 border-t border-slate-100 text-center">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-blue-600 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-600">¡Enlace Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Compartir Sección</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Text Area Card Content with high typography specs */}
        <div className="md:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="h-10 w-10 shrink-0 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-bold">
              {activeTab === 'privacidad' && <Shield className="h-5 w-5" />}
              {activeTab === 'terminos' && <FileText className="h-5 w-5" />}
              {activeTab === 'contacto' && <HelpCircle className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                {activeTab === 'privacidad' && 'Política de Privacidad y Tratamiento de Datos'}
                {activeTab === 'terminos' && 'Acuerdo de Términos de Servicio y Publicación'}
                {activeTab === 'contacto' && 'Atención al Usuario y Canales Oficiales'}
              </h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                Documento Vigente para Lambayeque
              </p>
            </div>
          </div>

          <div className="font-sans text-sm text-slate-655 leading-relaxed whitespace-pre-line p-5 rounded-2xl bg-slate-50/50 border border-slate-100/60 font-medium">
            {currentContent}

            {activeTab === 'contacto' && (
              <div className="mt-8 space-y-6 pt-6 border-t border-slate-200/60">
                <h4 className="text-xs uppercase font-extrabold text-slate-800 tracking-wider">
                  Nuestras Redes y Enlaces de Contacto Directo:
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {socials.whatsapp && (
                    <a
                      href={socials.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 rounded-2xl text-emerald-805 transition duration-150 hover:-translate-y-0.5 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <MessageCircle className="h-5 w-5 text-emerald-600 shrink-0" />
                        <div className="text-left">
                          <p className="text-xs font-black">WhatsApp Oficial</p>
                          <p className="text-[9px] text-emerald-600/70 font-semibold">Atención directa</p>
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4 text-emerald-500 shrink-0" />
                    </a>
                  )}

                  {socials.instagram && (
                    <a
                      href={socials.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3.5 bg-orange-50 hover:bg-orange-100 border border-orange-100 rounded-2xl text-orange-900 transition duration-150 hover:-translate-y-0.5 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Instagram className="h-5 w-5 text-orange-600 shrink-0" />
                        <div className="text-left">
                          <p className="text-xs font-black">Instagram</p>
                          <p className="text-[9px] text-orange-600/70 font-semibold">@soy_de_cix</p>
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4 text-orange-500 shrink-0" />
                    </a>
                  )}

                  {socials.tiktok && (
                    <a
                      href={socials.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl text-slate-850 transition duration-150 hover:-translate-y-0.5 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg shrink-0">🎵</span>
                        <div className="text-left">
                          <p className="text-xs font-black">TikTok</p>
                          <p className="text-[9px] text-slate-500 font-semibold">@soydecix</p>
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4 text-slate-400 shrink-0" />
                    </a>
                  )}

                  <div className="flex items-center gap-2.5 p-3.5 bg-blue-50/50 border border-blue-100 rounded-2xl text-blue-900">
                    <Globe className="h-5 w-5 text-blue-600 shrink-0" />
                    <div className="text-left">
                      <p className="text-xs font-black">Lambayeque - Perú</p>
                      <p className="text-[9px] text-blue-600/70 font-semibold">Soporte Descentralizado</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-100 rounded-2xl text-xs text-slate-500 leading-relaxed font-sans font-medium flex items-start gap-2.5">
                  <span className="text-base select-none shrink-0">💡</span>
                  <p>
                    <strong>Nota de Seguridad:</strong> El soporte nunca solicitará contraseñas, códigos de autenticación OTP ni depósitos en efectivo. Todas las publicaciones o activaciones destacadas de SoyDeCix se realizan de manera <strong>gratuita e ilimitada</strong>.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
