import React from 'react';
import { Users, FileText, CheckCircle2, AlertTriangle, TrendingUp } from 'lucide-react';
import { AdminMetrics } from '../../../types';

interface AdminStatsProps {
  metrics: AdminMetrics;
}

export default function AdminStats({ metrics }: AdminStatsProps) {
  return (
    <div className="space-y-8">
      {/* Metric grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Users Count */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Usuarios</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-display font-black text-slate-800">{metrics.metrics.users}</span>
            <Users className="h-5 w-5 text-blue-500" />
          </div>
          <span className="text-[9px] text-slate-400 block font-medium">Cuentas creadas</span>
        </div>

        {/* Processing Queue */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Por Aprobar</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-display font-black text-amber-600">{metrics.metrics.pendingListings}</span>
            <FileText className="h-5 w-5 text-amber-500 animate-pulse" />
          </div>
          <span className="text-[9px] text-slate-400 block font-medium">Anuncios en cola</span>
        </div>

        {/* Active Posts */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Activos</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-display font-black text-emerald-600">{metrics.metrics.activeListings}</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          </div>
          <span className="text-[9px] text-slate-400 block font-medium">Clasificados al aire</span>
        </div>

        {/* Reported posts */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Denuncias</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-display font-black text-red-600">{metrics.metrics.pendingReports}</span>
            <AlertTriangle className="h-5 w-5 text-red-500" />
          </div>
          <span className="text-[9px] text-slate-400 block font-medium">Reportes por resolver</span>
        </div>

      </div>

      {/* Traffic Counter statistics (Monetization proof) */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm border border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1 text-[9px] uppercase font-black bg-blue-600 px-2 py-0.5 rounded-full text-white">Consola de Tráfico comercial</span>
          <h3 className="font-display text-lg font-bold">Rendimiento e interacciones en Chiclayo</h3>
          <p className="text-xs text-slate-400">Medimos cada interacción de WhatsApp realizada en SoyDeCix para demostrar el retorno de inversión publicitaria a nuestros anunciantes destacados.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Lecturas Cloras (Views)</span>
            <span className="text-3xl font-display font-black text-blue-400 mt-1 block">
              {metrics.metrics.totalViews}
            </span>
          </div>
          <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Clics de Enlace WhatsApp</span>
            <span className="text-3xl font-display font-black text-emerald-400 mt-1 block">
              {metrics.metrics.totalWhatsappClicks}
            </span>
          </div>
        </div>
      </div>

      {/* Visual category counts using inline SVG bars */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow shadow-sm space-y-4">
        <h3 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider">Densidad de clasificados por Categorías</h3>
        <div className="space-y-3">
          {metrics.categoryDistribution.map((c, idx) => {
            // Normalize bar widths
            const maxVal = Math.max(...metrics.categoryDistribution.map(o => o.count), 1);
            const pct = Math.max((c.count / maxVal) * 100, 4);

            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>{c.name}</span>
                  <span>{c.count} avisos</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-600 rounded-full transition-all duration-550"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
