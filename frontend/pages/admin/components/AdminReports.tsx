import React from 'react';
import { Reporte } from '../../../types';

interface AdminReportsProps {
  reports: Reporte[];
  handleReviewReport: (id: string, nextState: 'REVISADO' | 'DESCARTADO') => void;
}

export default function AdminReports({ reports, handleReviewReport }: AdminReportsProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn">
      <div className="px-6 py-4.5 border-b border-slate-100 bg-slate-50/80">
        <h2 className="font-display text-sm font-extrabold text-slate-800">
          Denuncias de abuso comunitarias ({reports.length})
        </h2>
      </div>

      {reports.length === 0 ? (
        <div className="p-12 text-center text-slate-400 text-xs">Ninguna denuncia de abuso recibida. ¡Comunidad limpia!</div>
      ) : (
        <div className="overflow-x-auto text-xs scrollbar-none">
          <table className="w-full min-w-[800px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-400 font-extrabold uppercase border-b border-slate-200">
                <th className="p-3">Anuncio Denunciado</th>
                <th className="p-3">Motivo / Tipo</th>
                <th className="p-3">Apreciación / Detalles</th>
                <th className="p-3">Denunciante</th>
                <th className="p-3">Estado</th>
                <th className="p-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
              {reports.map(rep => {
                const isPending = rep.estado === 'PENDIENTE';
                return (
                  <tr key={rep.id} className="hover:bg-slate-50 transition">
                    <td className="p-3">
                      <div className="font-bold text-slate-800 truncate max-w-[150px]" title={rep.publicacion?.titulo}>
                        {rep.publicacion?.titulo || 'Publicación Eliminada'}
                      </div>
                      <span className="text-[10px] text-slate-400 font-normal">ID: {rep.publicacionId}</span>
                    </td>
                    <td className="p-3 font-semibold text-red-600 uppercase text-[9px] tracking-wide">{rep.motivo}</td>
                    <td className="p-3 max-w-sm font-normal text-slate-500 leading-relaxed">
                      {rep.descripcion}
                    </td>
                    <td className="p-3 font-semibold">
                      {rep.usuario ? `${rep.usuario.nombre} ${rep.usuario.apellidos}` : 'Usuario Invitado / Anónimo'}
                      <div className="text-[10px] text-slate-400 font-normal mt-0.5">{rep.usuario?.email || ''}</div>
                    </td>
                    <td className="p-3">
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase leading-none ${
                        rep.estado === 'PENDIENTE' ? 'bg-red-100 text-red-800 animate-pulse' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {rep.estado}
                      </span>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      {isPending ? (
                        <div className="inline-flex gap-1 justify-end">
                          <button 
                            onClick={() => handleReviewReport(rep.id, 'REVISADO')}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-950 text-white rounded font-bold cursor-pointer"
                          >
                            Atender / Cerrar
                          </button>
                          <button 
                            onClick={() => handleReviewReport(rep.id, 'DESCARTADO')}
                            className="px-2.5 py-1 bg-slate-100 border border-slate-300 hover:bg-slate-200 text-slate-500 rounded font-bold cursor-pointer"
                          >
                            Descartar
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[10px] font-bold uppercase">RESUELTO</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
