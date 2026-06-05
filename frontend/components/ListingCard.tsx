import React from 'react';
import { useAuth } from '../store/authStore';
import { Publicacion } from '../types';
import { 
  Briefcase, 
  Home as HomeIcon, 
  Store, 
  Wrench, 
  Calendar, 
  Tag, 
  MapPin, 
  CalendarDays, 
  CornerDownRight, 
  Sparkles,
  Heart,
  Bed,
  Bath,
  Maximize2
} from 'lucide-react';

interface ListingCardProps {
  listing: Publicacion;
  onSelect: (id: string) => void;
  favorited: boolean;
  onToggleFavorite: (id: string, e: any) => void;
  key?: any;
}

export default function ListingCard({ listing, onSelect, favorited, onToggleFavorite }: ListingCardProps) {
  const { user } = useAuth();

  const getCategoryIcon = (categoryName?: string) => {
    switch (categoryName?.toUpperCase()) {
      case 'EMPLEOS':
        return <Briefcase className="h-3.5 w-3.5" />;
      case 'ALQUILERES':
        return <HomeIcon className="h-3.5 w-3.5" />;
      case 'NEGOCIOS':
        return <Store className="h-3.5 w-3.5" />;
      case 'SERVICIOS':
        return <Wrench className="h-3.5 w-3.5" />;
      case 'EVENTOS':
        return <Calendar className="h-3.5 w-3.5" />;
      case 'PROMOCIONES':
        return <Tag className="h-3.5 w-3.5" />;
      default:
        return <Tag className="h-3.5 w-3.5" />;
    }
  };

  const formattedDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' });
  };

  const mainImageUrl = listing.imagenes && listing.imagenes.length > 0 
    ? listing.imagenes[0].url 
    : 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=600&q=80';

  return (
    <div 
      onClick={() => onSelect(listing.id)}
      className={`group relative overflow-hidden rounded-xl border bg-white cursor-pointer transition-all duration-300 hover:border-blue-400 hover:shadow-md ${
        listing.destacada 
          ? 'border-orange-300 shadow ring-2 ring-orange-500/5' 
          : 'border-slate-200/80 shadow-sm'
      }`}
    >
      {/* Listing Image Cover */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
        <img 
          src={mainImageUrl} 
          alt={listing.titulo} 
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/15 to-transparent" />

        {/* Premium / Category Badge Overlays */}
        {listing.destacada ? (
          <>
            <div className="absolute top-3 left-3 z-10 flex items-center gap-1 rounded bg-orange-500 px-2 py-1 text-[9px] font-black tracking-wider text-white shadow-sm uppercase">
              <Sparkles className="h-2.5 w-2.5 animate-pulse" />
              <span>DESTACADO</span>
            </div>
            <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 rounded bg-white/90 backdrop-blur px-2 py-1 text-[9px] font-extrabold tracking-wider text-slate-800 shadow-sm uppercase leading-none">
              {getCategoryIcon(listing.categoria?.nombre)}
              <span>{listing.categoria?.nombre}</span>
            </div>
          </>
        ) : (
          <div className="absolute top-3 left-3 z-10 flex items-center gap-1 rounded bg-white/90 backdrop-blur px-2 py-1 text-[9px] font-extrabold tracking-wider text-slate-800 shadow-sm uppercase leading-none">
            {getCategoryIcon(listing.categoria?.nombre)}
            <span>{listing.categoria?.nombre}</span>
          </div>
        )}

        {/* WhatsApp Badge Overlay if contact active */}
        {listing.whatsapp && (
          <div className="absolute bottom-3 right-3 z-10 bg-emerald-500 text-white text-[9px] font-black px-2 py-1 rounded-md shadow-sm flex items-center tracking-wider leading-none">
            WHATSAPP
          </div>
        )}

        {/* Favorite Floating Toggle Button */}
        {user && (
          <button 
            onClick={(e) => onToggleFavorite(listing.id, e)}
            className="absolute top-3 right-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 shadow backdrop-blur-sm transition-transform active:scale-95 hover:bg-white"
            title="Guardar favorito"
          >
            <Heart 
              className={`h-4 w-4 transition-colors ${
                favorited 
                  ? 'fill-red-500 text-red-500' 
                  : 'text-slate-500 hover:text-red-500'
              }`} 
            />
          </button>
        )}
      </div>

      {/* Meta Content */}
      <div className="p-4 flex flex-col justify-between min-h-[160px]">
        <div>
          {/* Header row: price + date */}
          <div className="flex flex-wrap items-center justify-between gap-y-1.5 gap-x-2 mb-1.5">
            <span className="font-display text-sm xs:text-base font-extrabold text-blue-600 flex flex-wrap items-center gap-1.5">
              {listing.precio !== null && listing.precio !== undefined ? (
                `S/ ${Number(listing.precio).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
              ) : (
                <span className="text-slate-400 text-xs font-semibold uppercase">Consultar precio</span>
              )}
              {listing.tipoPrecio && listing.precio !== null && (
                <span className="text-[9px] text-slate-400 font-bold uppercase bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                  {listing.tipoPrecio === 'MENSUAL' ? '/ mes' : listing.tipoPrecio === 'POR_HORA' ? '/ hora' : listing.tipoPrecio}
                </span>
              )}
            </span>

            <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1 shrink-0">
              <CalendarDays className="h-3 w-3" />
              {formattedDate(listing.createdAt)}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-display text-sm font-bold text-slate-800 tracking-tight line-clamp-2 break-words mt-1 hover:text-blue-600 transition-colors">
            {listing.titulo}
          </h3>

          {/* Short description preview */}
          <p className="text-xs text-slate-500 font-normal leading-relaxed line-clamp-2 mt-1 break-words">
            {listing.descripcion}
          </p>

          {/* Alquiler Specs Badges */}
          {listing.categoria?.nombre?.toUpperCase() === 'ALQUILERES' && (listing.dormitorios || listing.banos || listing.areaMetros || listing.amoblado || listing.cochera) && (
            <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t border-slate-100">
              {listing.dormitorios && (
                <div className="inline-flex items-center gap-1 bg-blue-50/50 text-blue-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-blue-105">
                  <Bed className="h-3 w-3" />
                  <span>{listing.dormitorios} {listing.dormitorios === 1 ? 'dorm' : 'dorms'}</span>
                </div>
              )}
              {listing.banos && (
                <div className="inline-flex items-center gap-1 bg-blue-50/50 text-blue-750 text-[10px] font-bold px-1.5 py-0.5 rounded border border-blue-105">
                  <Bath className="h-3 w-3" />
                  <span>{listing.banos} {listing.banos === 1 ? 'baño' : 'baños'}</span>
                </div>
              )}
              {listing.areaMetros && (
                <div className="inline-flex items-center gap-1 bg-slate-50 text-slate-650 text-[10px] font-bold px-1.5 py-0.5 rounded border border-slate-200">
                  <Maximize2 className="h-3 w-3" />
                  <span>{listing.areaMetros} m²</span>
                </div>
              )}
              {listing.amoblado && (
                <div className="inline-flex items-center gap-0.5 bg-amber-50 text-amber-700 text-[9px] font-extrabold px-1.5 py-0.5 rounded border border-amber-100 uppercase tracking-wide leading-none">
                  Amoblado
                </div>
              )}
              {listing.cochera && (
                <div className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-750 text-[9px] font-extrabold px-1.5 py-0.5 rounded border border-emerald-100 uppercase tracking-wide leading-none">
                  Cochera
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer row: location district */}
        <div className="border-t border-slate-100 mt-3 pt-2.5 flex items-center justify-between gap-2 text-slate-400">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 min-w-0">
            <MapPin className="h-3.5 w-3.5 text-blue-500 fill-blue-500/10 shrink-0" />
            <span className="truncate max-w-[100px] xs:max-w-[140px]">
              {listing.distrito?.nombre || 'Chiclayo'}
            </span>
          </div>
          
          <div className="text-[10px] font-bold text-slate-400 flex items-center gap-0.5 shrink-0">
            Ver más <CornerDownRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>

      </div>
    </div>
  );
}
