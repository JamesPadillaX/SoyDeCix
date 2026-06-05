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
import chiclayoCity from '../assets/chiclayo_cityscape_hd.png';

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
      
      {/* CITY BANNER HERO (CHICLAYO) - FULL-BLEED IMAGE HERO */}
      <div className="relative overflow-hidden w-full aspect-[16/10] sm:aspect-[16/8] md:aspect-[21/8] bg-slate-100 shadow-md border-b border-slate-200/60 rounded-b-[2rem] sm:rounded-b-[3rem]">
        <img 
          src={chiclayoCity} 
          alt="Chiclayo, Lambayeque" 
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 hover:scale-101"
        />
      </div>

      {/* PEQUEÑO ANUNCIO */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-transparent border border-orange-200/65 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-orange-500/20">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <h4 className="text-sm font-black text-slate-800 leading-tight">
              Todo lo que buscas en Chiclayo, aquí está
            </h4>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
              Portal de avisos libres de comisiones • SoyDeCix Chiclayo
            </p>
          </div>
        </div>
      </div>

      {/* DOCK BAR FOR GENERAL NOTIFICATIONS & PAGE STATUS */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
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
