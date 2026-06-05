import React, { useState, useEffect } from 'react';
import { 
  Megaphone, 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  Sparkles, 
  ArrowRight, 
  Building2, 
  Activity, 
  MessageCircle, 
  Volume2,
  Calendar,
  Bell,
  Heart
} from 'lucide-react';
import { useAuth } from '../store/authStore';

interface Noticia {
  id: string;
  tipo: 'NOVEDAD' | 'PROBLEMA' | 'INFO' | 'EVENTO';
  titulo: string;
  contenido: string;
  fecha: string;
  autor: string;
  leido?: boolean;
}

export default function HomeCix() {
  const { user } = useAuth();
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadNoticias() {
      try {
        const res = await fetch('/api/notifications');
        if (res.ok) {
          const data = await res.json();
          setNoticias(data);
        }
      } catch (err) {
        console.error('Error fetching notices:', err);
      } finally {
        setLoading(false);
      }
    }
    loadNoticias();
  }, []);

  const [filtro, setFiltro] = useState<'TODAS' | 'NOVEDAD' | 'PROBLEMA' | 'INFO' | 'EVENTO'>('TODAS');

  const filteredNoticias = noticias.filter(n => filtro === 'TODAS' ? true : n.tipo === filtro);

  const getTipoBadge = (tipo: string) => {
    switch (tipo) {
      case 'NOVEDAD':
        return (
          <span className="flex items-center gap-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase leading-none shadow-sm shadow-blue-500/20 animate-pulse">
            <Sparkles className="h-2.5 w-2.5" /> Novedad
          </span>
        );
      case 'PROBLEMA':
        return (
          <span className="flex items-center gap-1 bg-gradient-to-r from-rose-500 to-orange-500 text-white font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase leading-none shadow-sm shadow-rose-500/20">
            <AlertTriangle className="h-2.5 w-2.5" /> Incidencia
          </span>
        );
      case 'EVENTO':
        return (
          <span className="flex items-center gap-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase leading-none shadow-sm shadow-purple-500/20">
            <Calendar className="h-2.5 w-2.5" /> Evento
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 bg-slate-100 text-slate-700 font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase leading-none border border-slate-200">
            <Info className="h-2.5 w-2.5" /> Info
          </span>
        );
    }
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case 'NOVEDAD':
        return <Megaphone className="h-5 w-5 text-blue-500" />;
      case 'PROBLEMA':
        return <AlertTriangle className="h-5 w-5 text-rose-500 animate-bounce" />;
      case 'EVENTO':
        return <Calendar className="h-5 w-5 text-purple-500" />;
      default:
        return <Info className="h-5 w-5 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* CITY BANNER HERO (CHICLAYO) WITH GLASSMORPHISM AND MODERN VIBE */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 p-8 md:p-12 text-white shadow-md min-h-[300px] flex flex-col justify-between">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-60 transition-transform duration-700 hover:scale-105" 
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1542224566-6e85f2e6772f?auto=format&fit=crop&w=1200&q=80')` }} 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

        {/* Top Badges */}
        <div className="relative z-10 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 bg-white/10 backdrop-blur-md border border-white/20 text-white font-extrabold text-[10px] px-3.5 py-1 rounded-full uppercase tracking-wider">
            🏛 Chiclayo, Lambayeque
          </span>
          <span className="flex items-center gap-1 bg-emerald-500/90 text-white font-extrabold text-[10px] px-3.5 py-1 rounded-full uppercase tracking-wider animate-pulse">
            <Activity className="h-3 w-3" /> Canales en vivo
          </span>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 max-w-2xl mt-12 space-y-3">
          <h1 className="font-display text-3xl md:text-5xl font-black tracking-tight text-white leading-tight uppercase">
            Portal Comunitario <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-200 to-emerald-400">
              SoyDeCix
            </span>
          </h1>
          <p className="text-xs md:text-sm text-slate-350 leading-relaxed max-w-lg">
            Mantente al día con el estado de la plataforma, incidencias técnicas, mejoras del servicio, campañas de apoyo local y novedades en Chiclayo y Lambayeque.
          </p>
        </div>

        {/* Bottom statistics panel inside Banner */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/10 mt-8">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block">Servidores</span>
            <span className="text-sm font-extrabold text-emerald-400 flex items-center gap-1">
              <CheckCircle className="h-3.5 w-3.5" /> 99.9% Online
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block">Soporte Cix</span>
            <span className="text-sm font-extrabold text-white">Activo las 24h</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block">Novedades</span>
            <span className="text-sm font-extrabold text-white">Filtros Modernos</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block">Moderación</span>
            <span className="text-sm font-extrabold text-white">Auto-aprobación</span>
          </div>
        </div>
      </div>

      {/* DOCK BAR FOR GENERAL NOTIFICATIONS & PAGE STATUS */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Column: Filter list & platform configuration details */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
              <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider leading-tight">
                  Notificaciones
                </h3>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Categorías</span>
              </div>
            </div>

            {/* Filter buttons */}
            <nav className="flex flex-col gap-1">
              <button 
                onClick={() => setFiltro('TODAS')}
                className={`flex items-center justify-between px-3.5 py-2 rounded-xl font-display text-xs font-extrabold transition cursor-pointer text-left ${
                  filtro === 'TODAS' 
                    ? 'bg-blue-50 text-blue-700' 
                    : 'text-slate-650 hover:bg-slate-50'
                }`}
              >
                <span>Todas las notas</span>
                <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {noticias.length}
                </span>
              </button>

              <button 
                onClick={() => setFiltro('NOVEDAD')}
                className={`flex items-center justify-between px-3.5 py-2 rounded-xl font-display text-xs font-extrabold transition cursor-pointer text-left ${
                  filtro === 'NOVEDAD' 
                    ? 'bg-blue-50 text-blue-700' 
                    : 'text-slate-650 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-blue-500" /> Novedades
                </span>
                <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {noticias.filter(n => n.tipo === 'NOVEDAD').length}
                </span>
              </button>

              <button 
                onClick={() => setFiltro('PROBLEMA')}
                className={`flex items-center justify-between px-3.5 py-2 rounded-xl font-display text-xs font-extrabold transition cursor-pointer text-left ${
                  filtro === 'PROBLEMA' 
                    ? 'bg-rose-50 text-rose-700' 
                    : 'text-slate-650 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 text-rose-500" /> Incidencias
                </span>
                <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {noticias.filter(n => n.tipo === 'PROBLEMA').length}
                </span>
              </button>

              <button 
                onClick={() => setFiltro('INFO')}
                className={`flex items-center justify-between px-3.5 py-2 rounded-xl font-display text-xs font-extrabold transition cursor-pointer text-left ${
                  filtro === 'INFO' 
                    ? 'bg-blue-50 text-blue-700' 
                    : 'text-slate-650 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5 text-slate-500" /> Información
                </span>
                <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {noticias.filter(n => n.tipo === 'INFO').length}
                </span>
              </button>

              <button 
                onClick={() => setFiltro('EVENTO')}
                className={`flex items-center justify-between px-3.5 py-2 rounded-xl font-display text-xs font-extrabold transition cursor-pointer text-left ${
                  filtro === 'EVENTO' 
                    ? 'bg-purple-50 text-purple-700' 
                    : 'text-slate-650 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-purple-500" /> Eventos
                </span>
                <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {noticias.filter(n => n.tipo === 'EVENTO').length}
                </span>
              </button>
            </nav>
          </div>

          {/* Quick Help box */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5 space-y-3 shadow-sm">
            <span className="rounded-full bg-blue-500 px-2 py-0.5 text-[8.5px] font-extrabold tracking-wider text-white uppercase">¿Tienes problemas?</span>
            <div>
              <h4 className="font-display text-xs font-black uppercase leading-none">Canal de Reporte</h4>
              <p className="text-[10px] leading-relaxed text-slate-500 mt-1">
                Si detectas algún error técnico, link roto o comportamiento inadecuado, contáctanos a soporte@soydecix.com de inmediato.
              </p>
            </div>
          </div>
        </div>

        {/* Right Columns: Announcements Feed */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="font-display text-base font-extrabold text-slate-800 tracking-tight">
              Historial de avisos y novedades ({filteredNoticias.length})
            </h2>
            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-widest bg-slate-100 px-2 py-1 rounded">
              Actualizado
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
              <p className="text-xs text-slate-500 font-bold mt-3">Consultando portal de noticias de SoyDeCix...</p>
            </div>
          ) : filteredNoticias.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center text-slate-400 text-xs">
              No hay avisos en esta categoría.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNoticias.map((n) => (
                <div 
                  key={n.id}
                  className={`rounded-2xl border bg-white p-5 flex gap-4 shadow-sm hover:border-slate-350 transition items-start min-w-0 ${
                    n.tipo === 'PROBLEMA' ? 'border-rose-200 hover:shadow-rose-100/10' : 'border-slate-200'
                  }`}
                >
                  <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-150 flex items-center justify-center shrink-0">
                    {getTipoIcon(n.tipo)}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {getTipoBadge(n.tipo)}
                      <span className="text-[10px] font-bold text-slate-400">{n.fecha}</span>
                      <span className="text-[10px] font-medium text-slate-400">• Por {n.autor}</span>
                    </div>

                    <h3 className="font-display font-extrabold text-slate-900 text-sm leading-snug">
                      {n.titulo}
                    </h3>

                    <p className="text-xs text-slate-650 font-normal leading-relaxed break-words">
                      {n.contenido}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
