import { useState, useEffect } from 'react';
import { MapPin, ShieldCheck, Heart, Instagram, MessageCircle, FileText, HelpCircle, X, ExternalLink, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logoSvg from '../assets/logo.svg';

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

interface FooterProps {
  onNavigate?: (view: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [modalType, setModalType] = useState<'privacidad' | 'terminos' | 'contacto' | null>(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/settings');
        if (res.ok) {
          const data = await res.json();
          setSettings(data);
        }
      } catch (err) {
        console.error('Error cargando settings en el footer:', err);
      }
    }
    loadSettings();
    // Refresh listener for admin changes
    const handler = () => loadSettings();
    window.addEventListener('settingsUpdated', handler);
    return () => window.removeEventListener('settingsUpdated', handler);
  }, []);

  const socials = settings?.socials || {
    instagram: "https://www.instagram.com/zerco.gg/",
    tiktok: "https://tiktok.com/@soydecix",
    whatsapp: "https://wa.me/51900000000"
  };

  const legales = settings?.legales || {
    privacidad: "Política de Privacidad de SoyDeCix. Respetamos tu privacidad y protegemos tus datos...",
    terminos: "Términos y Condiciones de Uso de la Plataforma... Publicar anuncios respetando las normas...",
    contacto: "Contacto / Soporte: Escríbenos a soporte@soydecix.com o por WhatsApp para resolver dudas."
  };

  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Widget */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="bg-white p-1.5 rounded-xl flex items-center justify-center h-9 w-9 shadow-sm shrink-0">
                <img src={logoSvg} alt="Logo SoyDeCix" className="h-7 w-auto" />
              </div>
              <div className="text-xl font-black text-white tracking-tight italic">
                SoyDe<span className="text-orange-500">Cix</span>
              </div>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              El mercado clasificado líder para el emprendimiento chiclayano. Conectamos talento, negocios y servicios de Chiclayo, Pimentel, La Victoria y todo Lambayeque mediante enlaces directos de WhatsApp.
            </p>
            
            <div className="flex items-center space-x-2 text-xs text-slate-500">
              <MapPin className="h-4 w-4 text-blue-500" />
              <span>Chiclayo, Lambayeque - Perú</span>
            </div>

            {/* Redes Sociales Gestionables */}
            <div className="pt-2">
              <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider mb-2.5">Síguenos y Contáctanos</h4>
              <div className="flex items-center gap-3">
                {socials.instagram && (
                  <a 
                    href={socials.instagram} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-slate-300 hover:bg-orange-500 hover:text-white transition duration-200"
                    title="Visítanos en Instagram"
                  >
                    <Instagram className="h-4 w-4" />
                  </a>
                )}
                {socials.tiktok && (
                  <a 
                    href={socials.tiktok} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition duration-200 font-extrabold text-[10px] tracking-tight"
                    title="Síguenos en TikTok"
                  >
                    🎵
                  </a>
                )}
                {socials.whatsapp && (
                  <a 
                    href={socials.whatsapp} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-slate-300 hover:bg-emerald-500 hover:text-white transition duration-200"
                    title="Hablar con soporte por WhatsApp"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Quick links Categories */}
          <div>
            <h3 className="text-xs uppercase font-bold text-slate-300 tracking-wider mb-4">Secciones</h3>
            <ul className="space-y-2 text-sm">
              <li><span className="hover:text-white transition cursor-pointer">Empleos locales</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Alquileres Cix</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Negocios & Restaurantes</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Servicios Profesionales</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Eventos Culturales</span></li>
            </ul>
          </div>

          {/* Legales & Contact Menu */}
          <div>
            <h3 className="text-xs uppercase font-bold text-slate-300 tracking-wider mb-4">Información Legal</h3>
            <ul className="space-y-3.5 text-sm">
              <li 
                onClick={() => onNavigate ? onNavigate('privacidad') : navigate('/legal/privacidad')}
                className="flex items-center gap-2 hover:text-white transition cursor-pointer"
              >
                <FileText className="h-4 w-4 text-orange-500" />
                <span>Política de Privacidad</span>
              </li>
              <li 
                onClick={() => onNavigate ? onNavigate('terminos') : navigate('/legal/terminos')}
                className="flex items-center gap-2 hover:text-white transition cursor-pointer"
              >
                <FileText className="h-4 w-4 text-orange-500" />
                <span>Términos y Condiciones</span>
              </li>
              <li 
                onClick={() => onNavigate ? onNavigate('contacto') : navigate('/legal/contacto')}
                className="flex items-center gap-2 hover:text-white transition cursor-pointer"
              >
                <HelpCircle className="h-4 w-4 text-orange-500" />
                <span>Contacto y Soporte</span>
              </li>
              <li className="pt-2 border-t border-slate-800/80">
                <span className="flex items-center gap-1.5 text-xs text-slate-500 leading-relaxed">
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                  Plataforma Segura
                </span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright information */}
        <div className="border-t border-slate-800 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 text-center sm:text-left">
            &copy; {new Date().getFullYear()} SoyDeCix. Todos los derechos reservados. Hecho con orgullo en Chiclayo, Perú.
          </p>
          <p className="text-xs text-slate-500 flex items-center justify-center gap-1">
            Mercado Emprendedor <Heart className="h-3 w-3 text-red-500 fill-red-500" /> Lambayeque.
          </p>
        </div>

      </div>

      {/* Moderation Modals for Legales overlay */}
      {modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl text-slate-850 animate-scaleIn">
            <button 
              onClick={() => setModalType(null)}
              className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              title="Cerrar"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight pr-6 capitalize flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              {modalType === 'privacidad' && 'Política de Privacidad'}
              {modalType === 'terminos' && 'Términos y Condiciones'}
              {modalType === 'contacto' && 'Contacto y Soporte'}
            </h3>

            <div className="mt-4 font-normal text-sm text-slate-600 leading-relaxed whitespace-pre-line max-h-[60vh] overflow-y-auto bg-slate-50 p-4 rounded-xl border border-slate-100 font-sans">
              {modalType === 'privacidad' && legales.privacidad}
              {modalType === 'terminos' && legales.terminos}
              {modalType === 'contacto' && (
                <div className="space-y-4">
                  <p>{legales.contacto}</p>
                  <div className="pt-2 flex flex-col gap-2">
                    {socials.whatsapp && (
                      <a 
                        href={socials.whatsapp}
                        target="_blank"
                        rel="noopener"
                        className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold py-2.5 px-4 rounded-full shadow transition"
                      >
                        <MessageCircle className="h-4 w-4 fill-white text-emerald-500" />
                        Escríbenos por WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button 
                onClick={() => setModalType(null)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-full transition"
              >
                Aceptar y Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
