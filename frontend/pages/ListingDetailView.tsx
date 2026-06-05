import { useState, useEffect } from 'react';
import { useAuth } from '../store/authStore';
import { Publicacion } from '../types';
import { 
  Phone, 
  MapPin, 
  Calendar, 
  AlertTriangle, 
  ArrowLeft, 
  Heart,
  MessageCircle,
  Clock,
  ShieldCheck,
  Send,
  Sparkles,
  Share2,
  Bed,
  Bath,
  Maximize2,
  Car,
  Dog,
  Check
} from 'lucide-react';

import { useParams, useNavigate, useLocation } from 'react-router-dom';
import CustomSelect from '../components/CustomSelect';

interface ListingDetailViewProps {
  listingId?: string;
  onBack?: () => void;
  onToggleFavorite: (id: string, e: any) => void;
  favorites: string[];
}

export default function ListingDetailView({ listingId, onBack, onToggleFavorite, favorites }: ListingDetailViewProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const actualListingId = listingId || id || '';

  const fromSearch = location.state?.fromSearch || '';

  const actualOnBack = onBack || (() => {
    navigate(`/${fromSearch}`, { state: { scrollToResults: true } });
  });

  const { token, user } = useAuth();
  const [listing, setListing] = useState<Publicacion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isFavorited = listing ? favorites.includes(listing.id) : false;

  // States for reporting form
  const [reportOpen, setReportOpen] = useState(false);
  const [reportMotivo, setReportMotivo] = useState('SPAM');
  const [reportDesc, setReportDesc] = useState('');
  const [reportEmail, setReportEmail] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [shared, setShared] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Load publication details on open
  useEffect(() => {
    let active = true;
    setActiveImageIndex(0);
    async function loadData() {
      try {
        setLoading(true);
        const headers: any = {};
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch(`/api/listings/${actualListingId}`, { headers });
        if (!res.ok) throw new Error('Error al consultar detalles de la publicación.');
        const data = await res.json();
        if (active) {
          setListing(data);
          setLoading(false);
          if (data && data.titulo) {
            document.title = `${data.titulo} - SoyDeCix`;
          }
        }
      } catch (err: any) {
        if (active) {
          setError(err.message || 'Error de conexión.');
          setLoading(false);
        }
      }
    }
    loadData();
    return () => { active = false; };
  }, [actualListingId, token]);

  const handleWhatsappClick = async () => {
    if (!listing) return;
    
    try {
      await fetch(`/api/listings/${listing.id}/whatsapp-click`, {
        method: 'POST',
      });
    } catch (err) {}

    const textMsg = `Hola, vi tu anuncio en SoyDeCix: "${listing.titulo}". Deseo más información.`;
    const encodedMsg = encodeURIComponent(textMsg);
    
    let targetNum = listing.whatsapp;
    if (!targetNum.startsWith('51')) {
      targetNum = '51' + targetNum;
    }
    
    const url = `https://wa.me/${targetNum}?text=${encodedMsg}`;
    window.open(url, '_blank');
  };

  const handleShareClick = () => {
    navigator.clipboard.writeText(window.location.href);
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  };

  const handleSendReport = async (e: any) => {
    e.preventDefault();
    if (!listing) return;
    
    try {
      setReporting(true);
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`/api/listings/${listing.id}/report`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          motivo: reportMotivo,
          descripcion: reportDesc,
          email: reportEmail || undefined,
        })
      });

      if (!res.ok) throw new Error('Error en el envío del reporte.');
      
      setReportSuccess(true);
      setReportDesc('');
      setReportEmail('');
    } catch (err: any) {
      alert(err.message || 'Error al radicar reporte.');
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mb-4" />
        <p className="text-sm font-semibold text-slate-600">Consultando la base de datos de SoyDeCix...</p>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="py-24 text-center max-w-md mx-auto">
        <AlertTriangle className="mx-auto h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-bold text-slate-800">Error al Cargar Anuncio</h3>
        <p className="text-sm text-slate-500 mt-2">{error || 'Anuncio no existente.'}</p>
        <button 
          onClick={actualOnBack}
          className="mt-6 rounded-full bg-blue-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
        >
          Volver atrás
        </button>
      </div>
    );
  }

  const categoryName = listing.categoria?.nombre || 'General';
  
  const images = listing.imagenes && listing.imagenes.length > 0 
    ? listing.imagenes 
    : [{ url: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=600&q=80', isPrincipal: true }];
    
  const displayImage = images[activeImageIndex]?.url || images[0]?.url;

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-4">
      
      {/* BREADCRUMBS / MIGAS DE PAN */}
      <nav className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-slate-400 select-none bg-slate-50 border border-slate-200/65 px-4.5 py-2.5 rounded-full w-fit">
        <button 
          onClick={() => navigate('/', { state: { scrollToResults: true } })} 
          className="hover:text-blue-600 transition font-black text-slate-700 cursor-pointer"
        >
          Inicio
        </button>
        <span className="text-slate-300 font-normal">/</span>
        <button 
          onClick={() => {
            if (listing.categoria?.slug) {
              navigate(`/?category=${encodeURIComponent(listing.categoria.slug)}`, { state: { scrollToResults: true } });
            }
          }}
          className="hover:text-blue-600 transition font-extrabold text-slate-700 uppercase tracking-wider cursor-pointer"
        >
          {categoryName}
        </button>
        {listing.subcategoria && (
          <>
            <span className="text-slate-300 font-normal">/</span>
            <button 
              onClick={() => {
                if (listing.categoria?.slug) {
                  navigate(`/?category=${encodeURIComponent(listing.categoria.slug)}&subcategory=${encodeURIComponent(listing.subcategoria!)}`, { state: { scrollToResults: true } });
                }
              }}
              className="hover:text-blue-700 transition text-blue-600 uppercase tracking-wider font-extrabold bg-blue-100/50 hover:bg-blue-100 px-2 py-0.5 rounded-md cursor-pointer"
            >
              {listing.subcategoria}
            </button>
          </>
        )}
        <span className="text-slate-300 font-normal">/</span>
        <span className="text-slate-500 truncate max-w-[150px] sm:max-w-[240px] font-medium">
          {listing.titulo}
        </span>
      </nav>

      {/* Back & Actions Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <button 
          onClick={actualOnBack}
          className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-bold text-sm bg-white border border-slate-200 rounded-full px-4 py-2 transition cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a la Lista
        </button>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => {
              if (listing.categoria?.slug) {
                navigate(`/?category=${encodeURIComponent(listing.categoria.slug)}`, { state: { scrollToResults: true } });
              }
            }}
            className="rounded-full bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider cursor-pointer transition"
          >
            {categoryName}
          </button>
          {listing.subcategoria && (
            <button 
              onClick={() => {
                if (listing.categoria?.slug) {
                  navigate(`/?category=${encodeURIComponent(listing.categoria.slug)}&subcategory=${encodeURIComponent(listing.subcategoria!)}`, { state: { scrollToResults: true } });
                }
              }}
              className="rounded-full bg-blue-50 border border-blue-100/50 hover:bg-blue-100 px-3 py-1.5 text-xs font-extrabold text-blue-700 uppercase tracking-wider cursor-pointer transition"
            >
              {listing.subcategoria}
            </button>
          )}
          {listing.destacada && (
            <span className="flex items-center gap-1 rounded-full bg-orange-500 px-3 py-1.5 text-[10px] font-black text-white shadow-sm uppercase tracking-wider">
              <Sparkles className="h-3 w-3 animate-pulse" />
              DESTACADO
            </span>
          )}
        </div>
      </div>

      {/* Main Responsive Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Main Content */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Visual Image Banner */}
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-100 border border-slate-200 shadow-sm group">
            <img 
              src={displayImage} 
              alt={listing.titulo} 
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-101"
            />
          </div>

          {/* Galleries with mini secondary images clickable */}
          {images.length > 1 && (
            <div className="flex items-center gap-2 flex-wrap pb-1">
              {images.map((img: any, i: number) => {
                const isActive = i === activeImageIndex;
                return (
                  <button
                    key={img.id || i}
                    type="button"
                    onClick={() => setActiveImageIndex(i)}
                    className={`h-14 w-20 rounded-lg overflow-hidden border-2 bg-white transition cursor-pointer active:scale-95 shrink-0 ${
                      isActive ? 'border-blue-600 shadow-sm ring-1 ring-blue-600/30' : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <img 
                      src={img.url} 
                      alt={`Miniatura ${i + 1}`} 
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Publisher and Info Overview */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-6 shadow-sm">
            
            {/* Direct Information Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <h1 className="font-display text-2xl md:text-3xl font-extrabold text-slate-950 tracking-tight leading-tight">
                  {listing.titulo}
                </h1>
                
                {/* District / Address label */}
                <div className="flex items-center gap-1.5 text-slate-500 text-xs mt-2 font-medium">
                  <MapPin className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>{listing.distrito?.nombre || 'Chiclayo'} — Lambayeque</span>
                  {listing.direccion && (
                    <span className="text-slate-400 font-normal">({listing.direccion})</span>
                  )}
                </div>
              </div>

              {/* Price Tag Box */}
              <div className="inline-flex flex-col items-end">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">PRECIO</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="font-display text-2xl font-black text-orange-600 leading-none">
                    {listing.precio !== null ? `S/ ${Number(listing.precio).toLocaleString('es-PE', { minimumFractionDigits: 2 })}` : 'Consultar'}
                  </span>
                  {listing.tipoPrecio && listing.precio !== null && (
                    <span className="text-[10px] font-bold text-slate-500 uppercase bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-md self-center ml-1 leading-none">
                      {listing.tipoPrecio}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Especificaciones clave para Alquileres */}
            {categoryName.toUpperCase() === 'ALQUILERES' && (listing.dormitorios || listing.banos || listing.areaMetros || listing.amoblado || listing.mascotas || listing.cochera) && (
              <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-200/60 space-y-4">
                <h4 className="text-xs uppercase font-extrabold text-blue-600 tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" />
                  Características de la Propiedad en Alquiler
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Dormitorios */}
                  {listing.dormitorios && (
                    <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                      <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                        <Bed className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <span className="block text-[9px] text-slate-400 font-extrabold uppercase">Dormitorios</span>
                        <span className="text-xs font-black text-slate-800">{listing.dormitorios} {listing.dormitorios === 1 ? 'Habitación' : 'Habitaciones'}</span>
                      </div>
                    </div>
                  )}

                  {/* Baños */}
                  {listing.banos && (
                    <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                      <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                        <Bath className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <span className="block text-[9px] text-slate-400 font-extrabold uppercase">Baños</span>
                        <span className="text-xs font-black text-slate-800">{listing.banos} {listing.banos === 1 ? 'Completo' : 'Completos'}</span>
                      </div>
                    </div>
                  )}

                  {/* Area */}
                  {listing.areaMetros && (
                    <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                      <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                        <Maximize2 className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <span className="block text-[9px] text-slate-400 font-extrabold uppercase">Superficie</span>
                        <span className="text-xs font-black text-slate-800">{listing.areaMetros} m²</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Comodidades list */}
                {(listing.amoblado || listing.mascotas || listing.cochera) && (
                  <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-150">
                    {listing.amoblado && (
                      <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-[10px] font-black px-2.5 py-1 rounded-full border border-amber-100 uppercase tracking-wider">
                        <Check className="h-3.5 w-3.5 text-amber-600" />
                        Amoblado
                      </span>
                    )}
                    {listing.mascotas && (
                      <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-850 text-[10px] font-black px-2.5 py-1 rounded-full border border-emerald-100 uppercase tracking-wider">
                        <Dog className="h-3.5 w-3.5 text-emerald-600" />
                        Acepta Mascotas
                      </span>
                    )}
                    {listing.cochera && (
                      <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-800 text-[10px] font-black px-2.5 py-1 rounded-full border border-blue-100 uppercase tracking-wider">
                        <Car className="h-3.5 w-3.5 text-blue-600" />
                        Cochera
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Especificaciones clave para Ventas */}
            {categoryName.toUpperCase() === 'VENTAS' && (listing.estadoProducto || listing.medidas || listing.caracteristicas) && (
              <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-200/60 space-y-4">
                <h4 className="text-xs uppercase font-extrabold text-violet-600 tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-violet-500" />
                  Detalles del Artículo en Venta
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Estado del producto */}
                  {listing.estadoProducto && (
                    <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                      <div className="h-8 w-8 rounded-full bg-violet-50 flex items-center justify-center text-violet-600 shrink-0 text-xs font-bold">
                        🏷️
                      </div>
                      <div>
                        <span className="block text-[9px] text-slate-400 font-extrabold uppercase">Estado</span>
                        <span className="text-xs font-black text-slate-800">
                          {listing.estadoProducto === 'NUEVO' ? '✨ Nuevo' :
                           listing.estadoProducto === 'COMO_NUEVO' ? '⭐ Como nuevo' :
                           listing.estadoProducto === 'BUEN_ESTADO' ? '👍 Buen estado' :
                           listing.estadoProducto === 'REGULAR' ? '🔄 Regular' :
                           listing.estadoProducto === 'PARA_REPARAR' ? '🔧 Para reparar' :
                           listing.estadoProducto}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Medidas */}
                  {listing.medidas && (
                    <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                      <div className="h-8 w-8 rounded-full bg-violet-50 flex items-center justify-center text-violet-600 shrink-0">
                        <Maximize2 className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <span className="block text-[9px] text-slate-400 font-extrabold uppercase">Medidas</span>
                        <span className="text-xs font-black text-slate-800">{listing.medidas}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Caracteristicas chips */}
                {listing.caracteristicas && (
                  <div className="pt-2 border-t border-slate-150">
                    <span className="block text-[9px] text-slate-400 font-extrabold uppercase mb-2">Características</span>
                    <div className="flex flex-wrap gap-1.5">
                      {listing.caracteristicas.split(',').map((c, i) => c.trim() && (
                        <span key={i} className="text-[10px] font-semibold bg-violet-50 text-violet-700 border border-violet-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
                          {c.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Description Details Block */}
            <div className="space-y-3">
              <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider">Descripción Detallada</h4>
              <p className="text-sm md:text-base text-slate-700 leading-relaxed font-normal whitespace-pre-line bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                {listing.descripcion}
              </p>
            </div>

            {/* Date and Views Meta list */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1 text-xs text-slate-600">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/80 text-center">
                <span className="block text-[10px] text-slate-400 font-extrabold uppercase">Publicado el</span>
                <span className="font-bold block mt-1">{new Date(listing.createdAt).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/80 text-center">
                <span className="block text-[10px] text-slate-400 font-extrabold uppercase">Ubicación</span>
                <span className="font-bold text-blue-600 block mt-1 truncate">{listing.distrito?.nombre || 'Chiclayo'}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/80 text-center">
                <span className="block text-[10px] text-slate-400 font-extrabold uppercase">Visualizaciones</span>
                <span className="font-bold block mt-1">{listing.estadisticas && listing.estadisticas[0] ? listing.estadisticas[0].vistas : 24} vistas</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/80 text-center">
                <span className="block text-[10px] text-slate-400 font-extrabold uppercase">Interesados WA</span>
                <span className="font-bold text-emerald-600 block mt-1">{listing.estadisticas && listing.estadisticas[0] ? listing.estadisticas[0].clicksWhatsapp : 4} clics</span>
              </div>
            </div>

          </div>

          {/* Integrity Assurance guidelines */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-5 flex gap-4">
            <ShieldCheck className="h-6 w-6 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-800">Compromiso por una compra / contratación segura</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Para tu máxima seguridad, agenda reuniones en espacios públicos para revisar el estado del artículo o los términos del servicio/empleo. Evita realizar transferencias bancarias o depósitos anticipados sin antes haber concretado la inspección física oportuna.
              </p>
            </div>
          </div>

        </div>

        {/* Right 1 Col: Action panel & reporting */}
        <div className="space-y-6">
          
          {/* Action Box */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5 shadow-sm sticky top-4">
            
            {/* Publisher Metadata Mini Card */}
            <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs">
              <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-base shrink-0">
                {listing.usuario?.nombre.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-grow">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">ANUNCIANTE</span>
                <h4 className="font-bold text-slate-800 truncate text-sm">
                  {listing.usuario?.nombre} {listing.usuario?.apellidos}
                </h4>
                <p className="text-[10px] text-emerald-600 mt-0.5 font-semibold flex items-center gap-0.5">
                  ● Cuenta verificada
                </p>
              </div>
            </div>

            {/* Direct Contact Button */}
            <button 
              onClick={handleWhatsappClick}
              className="w-full flex items-center justify-center gap-2 rounded-full bg-emerald-500 hover:bg-emerald-600 py-4 font-display text-sm font-black text-white shadow-md shadow-emerald-500/15 transition duration-200 hover:-translate-y-0.5 cursor-pointer leading-none"
            >
              <MessageCircle className="h-5 w-5 fill-white text-emerald-500" />
              Enviar WhatsApp Directo
            </button>

            {/* Sub-commands */}
            <div className="space-y-2.5 pt-2">
              {user && (
                <button 
                  onClick={(e) => onToggleFavorite(listing.id, e)}
                  className={`w-full flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold border rounded-full transition ${
                    isFavorited 
                      ? 'border-red-200 bg-red-50 text-red-600' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
                  {isFavorited ? 'Quitar de Guardados' : 'Guardar en Favoritos'}
                </button>
              )}

              <button 
                onClick={handleShareClick}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-full transition"
              >
                <Share2 className="h-4 w-4 text-slate-500" />
                {shared ? '¡Copiado al Portapapeles!' : 'Compartir Anuncio'}
              </button>
              
              <button 
                onClick={() => setReportOpen(!reportOpen)}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold border border-slate-200 text-slate-500 hover:bg-red-50 hover:border-red-200 hover:text-red-500 rounded-full transition"
              >
                <AlertTriangle className="h-4 w-4" />
                Reportar publicación
              </button>
            </div>

            {/* Reporting panel inside vertical bar */}
            {reportOpen && (
              <div className="border-t border-slate-100 bg-slate-50 p-4 -mx-6 -mb-6 rounded-b-2xl pt-4">
                <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1 mb-2">
                  <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
                  Denunciar Anuncio
                </h3>
                
                {reportSuccess ? (
                  <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 rounded-lg text-[10px] font-semibold leading-relaxed">
                    ¡Gracias! Tu reporte ha sido recibido. Moderadores de SoyDeCix auditarán este anuncio en las próximas horas.
                  </div>
                ) : (
                  <form onSubmit={handleSendReport} className="space-y-3">
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-slate-400 mb-0.5">Motivo</label>
                      <CustomSelect
                        value={reportMotivo}
                        onChange={(val) => setReportMotivo(val)}
                        options={[
                          { value: 'SPAM', label: 'Spam / Duplicados' },
                          { value: 'INFORMACION_FALSA', label: 'Falso / Engañoso' },
                          { value: 'CONTENIDO_INAPROPIADO', label: 'Inapropiado / Ofensivo' },
                          { value: 'ESTAFA', label: 'Estafa / Fraude' },
                        ]}
                        placeholder="Seleccionar motivo..."
                        label="Motivo de Denuncia"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] uppercase font-bold text-slate-400 mb-0.5">Tu Email</label>
                      <input 
                        type="email" 
                        placeholder="ejemplo@correo.com"
                        value={reportEmail}
                        onChange={(e) => setReportEmail(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-full px-3 py-1.5 text-[10px] font-medium focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] uppercase font-bold text-slate-400 mb-0.5">Detalles del problema</label>
                      <textarea 
                        rows={2}
                        required
                        placeholder="Explica brevemente..."
                        value={reportDesc}
                        onChange={(e) => setReportDesc(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-[10px] focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button 
                        type="button"
                        onClick={() => setReportOpen(false)}
                        className="px-2.5 py-1 text-[10px] font-bold border border-slate-200 text-slate-500 rounded-full hover:bg-white"
                      >
                        Cancelar
                      </button>
                      <button 
                        type="submit"
                        disabled={reporting}
                        className="px-3 py-1 text-[10px] font-bold bg-red-600 text-white rounded-full hover:bg-red-700 disabled:opacity-50"
                      >
                        {reporting ? 'Enviando...' : 'Reportar'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
