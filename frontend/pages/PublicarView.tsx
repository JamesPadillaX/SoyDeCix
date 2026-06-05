import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import chiclayoCity from '../assets/chiclayo_cityscape_hd.png';
import {
  Briefcase,
  Home as HomeIcon,
  Sparkles,
  Wrench,
  Calendar,
  MessageCircle,
  ArrowRight,
  Check,
  Users,
  Smartphone,
  Gift,
  MapPin,
  PlusCircle,
  Store,
  Megaphone,
} from 'lucide-react';

const PUBLISH_OPTIONS = [
  {
    id: 'negocio-servicio',
    icon: Store,
    title: 'Negocio / Servicio',
    description: 'Mostrá tu negocio o el servicio que ofreces en Chiclayo.',
    badge: 'Popular',
    badgeColor: 'bg-blue-500',
    category: 'NEGOCIOS',
    tab: 'create-listing',
    gradient: 'from-blue-50 to-indigo-50',
    border: 'border-blue-200',
    iconBg: 'bg-blue-100 text-blue-600',
    cta: 'Completar formulario',
    ctaColor: 'bg-blue-600 hover:bg-blue-700',
  },
  {
    id: 'alquiler',
    icon: HomeIcon,
    title: 'Mi Alquiler',
    description: 'Publicá tu propiedad en alquiler, venta o temporario.',
    badge: null,
    badgeColor: '',
    category: 'ALQUILERES',
    tab: 'create-listing',
    gradient: 'from-emerald-50 to-teal-50',
    border: 'border-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-600',
    cta: 'Completar formulario',
    ctaColor: 'bg-emerald-600 hover:bg-emerald-700',
  },
  {
    id: 'empleo',
    icon: Briefcase,
    title: 'Oferta de Trabajo',
    description: 'Buscá empleados publicando tu oferta laboral.',
    badge: null,
    badgeColor: '',
    category: 'EMPLEOS',
    tab: 'create-listing',
    gradient: 'from-amber-50 to-orange-50',
    border: 'border-amber-200',
    iconBg: 'bg-amber-100 text-amber-600',
    cta: 'Completar formulario',
    ctaColor: 'bg-amber-600 hover:bg-amber-700',
  },
  {
    id: 'otro',
    icon: Megaphone,
    title: 'Otra cosa',
    description: 'Eventos, servicios, noticias o lo que necesites.',
    badge: null,
    badgeColor: '',
    category: 'SERVICIOS',
    tab: 'create-listing',
    gradient: 'from-purple-50 to-violet-50',
    border: 'border-purple-200',
    iconBg: 'bg-purple-100 text-purple-600',
    cta: 'Contactar',
    ctaColor: 'bg-purple-600 hover:bg-purple-700',
    whatsapp: true,
  },
];

const BENEFITS = [
  {
    icon: Users,
    title: 'Audiencia Local',
    desc: 'Miles de chiclayanos visitan nuestra web todos los días buscando lo que vos ofrecés.',
    color: 'text-blue-500',
    bg: 'bg-blue-50',
  },
  {
    icon: Smartphone,
    title: '100% Mobile',
    desc: 'Diseño optimizado para celulares donde están tus clientes. Se ve perfecto en cualquier dispositivo.',
    color: 'text-emerald-500',
    bg: 'bg-emerald-50',
  },
  {
    icon: Gift,
    title: 'Completamente Gratis',
    desc: 'No cobramos nada por publicar. Queremos ayudar a los emprendedores y comerciantes de Chiclayo.',
    color: 'text-orange-500',
    bg: 'bg-orange-50',
  },
];

export default function PublicarView() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const handleOptionClick = (option: typeof PUBLISH_OPTIONS[number]) => {
    if (option.whatsapp) {
      window.open('https://wa.me/51900000000?text=Hola%2C%20quiero%20publicar%20un%20anuncio%20en%20SoyDeCix', '_blank');
      return;
    }
    if (!token) {
      navigate(`/auth?redirect=/dashboard?tab=${option.tab}%26category=${option.category}`);
      return;
    }
    navigate(`/dashboard?tab=${option.tab}&category=${option.category}`);
  };

  return (
    <div className="space-y-12 pb-20">

      {/* ── HERO BANNER ── */}
      <div className="relative overflow-hidden rounded-3xl min-h-[380px] md:min-h-[460px] flex items-center bg-slate-950 text-white shadow-2xl">
        {/* Background Image of Chiclayo */}
        <div className="absolute inset-0 z-0">
          <img 
            src={chiclayoCity} 
            alt="Chiclayo, Lambayeque" 
            className="w-full h-full object-cover object-center opacity-40 scale-105 transition-transform duration-[10s] hover:scale-100"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-2xl px-6 py-14 md:px-16 md:py-20 space-y-6">
          <div className="flex items-center gap-2 text-orange-400 text-xs font-black uppercase tracking-widest">
            <MapPin className="h-3.5 w-3.5 animate-pulse" />
            Chiclayo · Lambayeque · Perú
          </div>

          <h1 className="font-display text-3xl md:text-5xl font-black tracking-tight leading-tight">
            Publicá tu anuncio<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-400">
              gratis en Chiclayo
            </span>
          </h1>

          <p className="text-base text-slate-300 leading-relaxed max-w-lg">
            Llegá a miles de chiclayanos en segundos. Sin comisiones, sin intermediarios. 
            Solo vos y tus clientes, conectados directamente por WhatsApp.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {['Sin costo', 'WhatsApp directo', 'Aprobación rápida', 'Móvil optimizado'].map(tag => (
              <span key={tag} className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-4 py-1.5 text-xs font-bold">
                <Check className="h-3 w-3 text-emerald-400" />
                {tag}
              </span>
            ))}
          </div>

          <button
            onClick={() => {
              if (!token) navigate('/auth?redirect=/dashboard?tab=create-listing');
              else navigate('/dashboard?tab=create-listing');
            }}
            className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 px-8 py-3.5 text-sm font-black uppercase tracking-wide text-white shadow-xl shadow-orange-500/25 transition duration-200 hover:-translate-y-0.5 hover:shadow-orange-500/40"
          >
            <PlusCircle className="h-4.5 w-4.5" />
            Publicar ahora, es gratis
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* floating badge */}
        <div className="absolute bottom-6 right-6 hidden md:flex flex-col items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 text-center min-w-[110px] z-10">
          <Sparkles className="h-6 w-6 text-amber-400 mb-1" />
          <span className="text-xl font-black leading-none">100%</span>
          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-0.5">Gratuito</span>
        </div>
      </div>

      {/* ── WHAT DO YOU WANT TO PUBLISH? ── */}
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-block rounded-full bg-blue-100 text-blue-700 text-[10px] font-black uppercase tracking-widest px-3 py-1">
            Elegí una categoría
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            ¿Qué querés publicar?
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Elegí una opción para ir al formulario de carga. En menos de 3 minutos tu anuncio está activo.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {PUBLISH_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.id}
                onClick={() => handleOptionClick(opt)}
                className={`group relative text-left rounded-2xl border-2 ${opt.border} bg-gradient-to-br ${opt.gradient} p-6 transition-all duration-200 hover:shadow-lg hover:-translate-y-1 focus:outline-none cursor-pointer`}
              >
                {opt.badge && (
                  <span className={`absolute top-4 right-4 ${opt.badgeColor} text-white text-[10px] font-black uppercase tracking-widest rounded-full px-2.5 py-1`}>
                    {opt.badge}
                  </span>
                )}

                <div className={`inline-flex items-center justify-center h-12 w-12 rounded-xl ${opt.iconBg} mb-4 transition-transform duration-200 group-hover:scale-110`}>
                  <Icon className="h-6 w-6" />
                </div>

                <h3 className="font-display text-lg font-extrabold text-slate-900 tracking-tight">
                  {opt.title}
                </h3>
                <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                  {opt.description}
                </p>

                <div className={`mt-5 inline-flex items-center gap-2 rounded-full ${opt.ctaColor} px-5 py-2 text-xs font-black uppercase tracking-wide text-white shadow-md transition duration-150`}>
                  {opt.whatsapp ? <MessageCircle className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
                  {opt.cta}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── BENEFITS ── */}
      <div className="space-y-6">
        <div className="text-center space-y-1">
          <span className="inline-block rounded-full bg-orange-100 text-orange-700 text-[10px] font-black uppercase tracking-widest px-3 py-1">
            ¿Por qué SoyDeCix?
          </span>
          <h2 className="font-display text-2xl font-black text-slate-900 tracking-tight">
            La plataforma de Chiclayo
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3 hover:shadow-md transition">
                <div className={`inline-flex items-center justify-center h-11 w-11 rounded-xl ${b.bg}`}>
                  <Icon className={`h-5.5 w-5.5 ${b.color}`} />
                </div>
                <h4 className="font-display text-sm font-extrabold text-slate-900">{b.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── HELP CTA ── */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 to-blue-950 p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-white shadow-xl">
        <div className="space-y-2 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 text-emerald-400 text-xs font-bold">
            <span className="text-lg">🚀</span>
            ¿Necesitás ayuda?
          </div>
          <h3 className="font-display text-xl font-extrabold tracking-tight">
            Te publicamos el anuncio por vos
          </h3>
          <p className="text-sm text-slate-300 max-w-lg leading-relaxed">
            Si se te complica el formulario o tenés una necesidad diferente, escribinos por WhatsApp 
            y lo hacemos por vos, sin costo.
          </p>
        </div>
        <a
          href="https://wa.me/51900000000?text=Hola%2C%20necesito%20ayuda%20para%20publicar%20un%20anuncio%20en%20SoyDeCix"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 flex items-center gap-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 px-7 py-3.5 text-sm font-black uppercase tracking-wide text-white shadow-lg shadow-emerald-500/25 transition duration-200 hover:-translate-y-0.5"
        >
          <MessageCircle className="h-4.5 w-4.5" />
          Escribinos por WhatsApp
        </a>
      </div>

    </div>
  );
}
