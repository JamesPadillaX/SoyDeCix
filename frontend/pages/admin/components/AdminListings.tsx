import React, { useState } from 'react';
import { 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  Trash2, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  MessageSquare, 
  Calendar, 
  DollarSign, 
  Clock 
} from 'lucide-react';
import { Publicacion } from '../../../types';
import CustomSelect from '../../../components/CustomSelect';

interface AdminListingsProps {
  listings: Publicacion[];
  handleToggleFeatured: (id: string) => void;
  handleReviewListing: (id: string, nextState: 'APROBADA' | 'RECHAZADA') => void;
  handleDeleteListing: (id: string, titulo: string) => void;
}

export default function AdminListings({ listings, handleToggleFeatured, handleReviewListing, handleDeleteListing }: AdminListingsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'PAUSADA' | 'TODAS'>('PENDIENTE');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filter listings based on status and search query
  const filteredListings = listings.filter(lst => {
    const matchesSearch = 
      lst.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lst.usuario?.nombre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lst.usuario?.apellidos || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lst.usuario?.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lst.distrito?.nombre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lst.categoria?.nombre || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'TODAS' ? true : lst.estado === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatPrice = (price: number | null | undefined, type: string) => {
    if (type === 'GRATIS') return 'Gratis';
    if (price === null || price === undefined) return 'No especificado';
    const suffix = type === 'MENSUAL' ? ' / mes' : type === 'POR_HORA' ? ' / hora' : '';
    const prefix = type === 'NEGOCIABLE' ? 'Negociable: ' : '';
    return `${prefix}S/. ${price.toLocaleString('es-PE', { minimumFractionDigits: 2 })}${suffix}`;
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return dateStr;
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn">
      {/* Search and Filters Header */}
      <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-sm font-extrabold text-slate-800">
            Tablero de aprobación y moderación
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Total en la vista: {filteredListings.length} avisos {statusFilter !== 'TODAS' ? `en estado ${statusFilter}` : ''}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por título, autor, distrito..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs bg-white text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition w-full sm:w-64"
            />
          </div>

          {/* Status Filter Dropdown */}
          <CustomSelect
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as any)}
            options={[
              { value: 'PENDIENTE', label: `⏳ Pendientes (${listings.filter(l => l.estado === 'PENDIENTE').length})` },
              { value: 'APROBADA', label: `✅ Aprobadas (${listings.filter(l => l.estado === 'APROBADA').length})` },
              { value: 'RECHAZADA', label: `❌ Rechazadas (${listings.filter(l => l.estado === 'RECHAZADA').length})` },
              { value: 'PAUSADA', label: `⏸️ Pausadas (${listings.filter(l => l.estado === 'PAUSADA').length})` },
              { value: 'TODAS', label: `📁 Todas (${listings.length})` },
            ]}
            placeholder="Filtrar por estado..."
            label="Estado del Anuncio"
            className="w-full sm:w-56"
          />
        </div>
      </div>

      {filteredListings.length === 0 ? (
        <div className="p-12 text-center text-slate-400 text-xs">
          Ningún aviso coincide con los filtros aplicados.
        </div>
      ) : (
        <div className="overflow-x-auto text-xs scrollbar-none">
          <table className="w-full min-w-[850px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-400 font-extrabold uppercase border-b border-slate-200">
                <th className="p-3 w-10"></th>
                <th className="p-3">Anuncio</th>
                <th className="p-3">Categoría</th>
                <th className="p-3">Autor / Contacto</th>
                <th className="p-3">Tipo</th>
                <th className="p-3">Estado</th>
                <th className="p-3 text-right">Moderación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
              {filteredListings.map(lst => {
                const isPending = lst.estado === 'PENDIENTE';
                const isExpanded = expandedId === lst.id;
                
                return (
                  <React.Fragment key={lst.id}>
                    {/* Main Row */}
                    <tr className={`hover:bg-slate-50/80 transition cursor-pointer ${isExpanded ? 'bg-blue-50/20' : ''}`} onClick={() => toggleExpand(lst.id)}>
                      <td className="p-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <button 
                          onClick={() => toggleExpand(lst.id)} 
                          className="p-1 hover:bg-slate-200 rounded transition text-slate-500"
                          title="Ver detalles"
                        >
                          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </button>
                      </td>
                      <td className="p-3 max-w-xs">
                        <div className="font-bold text-slate-800 hover:text-blue-600 transition">{lst.titulo}</div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3 text-slate-400" /> {lst.distrito?.nombre || 'Chiclayo'}
                          {lst.direccion && <span className="truncate max-w-[150px]"> - {lst.direccion}</span>}
                        </div>
                      </td>
                      <td className="p-3 uppercase font-extrabold text-[10px] tracking-wide text-slate-500">
                        {lst.categoria?.nombre}
                        {lst.subcategoria && <span className="block text-[9px] font-semibold text-slate-400 lowercase italic"> {lst.subcategoria}</span>}
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-700">{lst.usuario?.nombre} {lst.usuario?.apellidos}</div>
                        <div className="text-[10px] text-slate-400 leading-none mt-0.5">{lst.usuario?.email}</div>
                        {lst.whatsapp && <div className="text-[10px] text-emerald-600 mt-1 font-bold">WSP: {lst.whatsapp}</div>}
                      </td>
                      <td className="p-3 font-semibold text-slate-700" onClick={(e) => e.stopPropagation()}>
                        <div className="flex flex-col items-start gap-1.5">
                          {lst.destacada ? (
                            <span className="inline-flex items-center gap-1 text-[10px] bg-amber-500 text-white font-black px-2.5 py-1 rounded-full uppercase shadow-sm">
                              🥇 DESTACADO
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-slate-500">
                              Gratis
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(lst.id)}
                            className={`text-[9px] font-extrabold px-2 py-1 rounded-lg border cursor-pointer transition duration-150 active:scale-95 ${
                              lst.destacada 
                                ? 'text-rose-600 bg-rose-50 border-rose-250 hover:bg-rose-100 hover:border-rose-350' 
                                : 'text-blue-600 bg-blue-50 border-blue-200 hover:bg-blue-100 hover:border-blue-300'
                            }`}
                            title={lst.destacada ? 'Quitar ribete dorado y estado promocionado de la vitrina' : 'Destacar con ribete dorado e inmunidad de orden de búsqueda'}
                          >
                            {lst.destacada ? 'Quitar Destacado' : 'Promocionar / Destacar'}
                          </button>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase leading-none ${
                          lst.estado === 'APROBADA' ? 'bg-emerald-100 text-emerald-800' :
                          lst.estado === 'PENDIENTE' ? 'bg-amber-100 text-amber-800 animate-pulse' :
                          lst.estado === 'PAUSADA' ? 'bg-slate-100 text-slate-600' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {lst.estado}
                        </span>
                      </td>
                      <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex gap-1.5 justify-end items-center">
                          {isPending && (
                            <>
                              <button 
                                onClick={() => handleReviewListing(lst.id, 'APROBADA')}
                                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center gap-1 active:scale-95 transition cursor-pointer"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Aprobar
                              </button>
                              <button 
                                onClick={() => handleReviewListing(lst.id, 'RECHAZADA')}
                                className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold flex items-center gap-1 active:scale-95 transition cursor-pointer"
                              >
                                <XCircle className="h-3.5 w-3.5" /> Rechazar
                              </button>
                            </>
                          )}
                          {!isPending && (
                            <span className="text-slate-400 text-[10px] font-bold uppercase mr-1.5">REVISADO</span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteListing(lst.id, lst.titulo)}
                            className="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 border border-rose-200 hover:border-rose-300 rounded-lg font-bold flex items-center gap-1 active:scale-95 transition cursor-pointer"
                            title="Eliminar anuncio (reportes falsos, spam, etc.)"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Detailed Row (Expanded View) */}
                    {isExpanded && (
                      <tr className="bg-slate-50/50">
                        <td colSpan={7} className="p-5 border-t border-b border-slate-200/65">
                          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                            
                            {/* Layout Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                              
                              {/* Left & Middle Column: Info & Description */}
                              <div className="md:col-span-2 space-y-4">
                                <div>
                                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Título del Anuncio</span>
                                  <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">{lst.titulo}</h3>
                                </div>

                                <div>
                                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Descripción</span>
                                  <div className="text-xs text-slate-600 mt-1 bg-slate-50 p-3 rounded-lg border border-slate-100 whitespace-pre-wrap leading-relaxed">
                                    {lst.descripcion || 'Sin descripción detallada.'}
                                  </div>
                                </div>

                                {/* Extra Specifications / Features if available */}
                                {(lst.dormitorios || lst.banos || lst.areaMetros || lst.amoblado || lst.cochera || lst.mascotas) && (
                                  <div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1.5">Especificaciones</span>
                                    <div className="flex flex-wrap gap-2 text-[10px]">
                                      {lst.dormitorios && <span className="bg-slate-100 px-2 py-1 rounded font-bold text-slate-700">🛏️ {lst.dormitorios} Dorm.</span>}
                                      {lst.banos && <span className="bg-slate-100 px-2 py-1 rounded font-bold text-slate-700">🚿 {lst.banos} Baños</span>}
                                      {lst.areaMetros && <span className="bg-slate-100 px-2 py-1 rounded font-bold text-slate-700">📐 {lst.areaMetros} m²</span>}
                                      {lst.amoblado && <span className="bg-emerald-50 text-emerald-800 px-2 py-1 rounded font-bold">🛋️ Amoblado</span>}
                                      {lst.cochera && <span className="bg-blue-50 text-blue-800 px-2 py-1 rounded font-bold">🚗 Cochera</span>}
                                      {lst.mascotas && <span className="bg-amber-50 text-amber-800 px-2 py-1 rounded font-bold">🐾 Mascotas permitidas</span>}
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Right Column: Specifications & Media */}
                              <div className="space-y-4">
                                <div>
                                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Precio & Tipo</span>
                                  <div className="flex items-center gap-1.5 mt-1 font-bold text-slate-800 text-sm">
                                    <DollarSign className="h-4 w-4 text-emerald-600" />
                                    <span>{formatPrice(lst.precio, lst.tipoPrecio)}</span>
                                  </div>
                                </div>

                                <div>
                                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Contacto directo</span>
                                  {lst.whatsapp ? (
                                    <a 
                                      href={`https://wa.me/51${lst.whatsapp}`} 
                                      target="_blank" 
                                      rel="noopener noreferrer" 
                                      className="inline-flex items-center gap-1.5 mt-1 text-xs text-white bg-emerald-600 hover:bg-emerald-700 font-bold px-3 py-1.5 rounded-lg shadow-sm transition active:scale-95"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <MessageSquare className="h-3.5 w-3.5" /> WhatsApp: +51 {lst.whatsapp}
                                    </a>
                                  ) : (
                                    <span className="text-xs text-slate-500 italic block mt-1">Sin número de WhatsApp registrado</span>
                                  )}
                                </div>

                                <div className="space-y-1">
                                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Metadatos del aviso</span>
                                  <div className="text-[10px] text-slate-500 space-y-1 mt-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                                    <div className="flex items-center gap-1.5"><Calendar className="h-3 w-3 text-slate-400" /> Creado: {formatDate(lst.createdAt)}</div>
                                    <div className="flex items-center gap-1.5"><Clock className="h-3 w-3 text-slate-400" /> Actualizado: {formatDate(lst.updatedAt)}</div>
                                    <div className="flex items-center gap-1.5"><MapPin className="h-3 w-3 text-slate-400" /> {lst.ciudad?.nombre || 'Lambayeque'} - {lst.distrito?.nombre || 'Chiclayo'}</div>
                                    {lst.direccion && <div className="mt-1 pl-4.5 border-l-2 border-slate-200">Dir: {lst.direccion}</div>}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Images Gallery */}
                            {lst.imagenes && lst.imagenes.length > 0 ? (
                              <div className="pt-3 border-t border-slate-100">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Imágenes adjuntas ({lst.imagenes.length})</span>
                                <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                                  {lst.imagenes.map((img) => (
                                    <div key={img.id} className="relative flex-none w-28 h-28 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 shadow-sm group">
                                      <img 
                                        src={img.url} 
                                        alt={lst.titulo} 
                                        className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                                      />
                                      {img.isPrincipal && (
                                        <span className="absolute top-1 left-1 bg-blue-600 text-white font-black text-[8px] px-1.5 py-0.5 rounded shadow">
                                          PRINCIPAL
                                        </span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : (
                              <div className="pt-3 border-t border-slate-100 text-xs text-slate-400 italic">
                                Este anuncio no tiene imágenes registradas.
                              </div>
                            )}

                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

