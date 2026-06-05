import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../store/authStore';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ShoppingBag,
  PlusCircle,
  Search,
  MapPin,
  Package,
  Ruler,
  X,
  AlertCircle,
  MessageCircle,
  Eye,
  Sparkles,
  RefreshCw,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  BadgeCheck,
  ShoppingCart,
  Share2,
  Send,
  AlertTriangle,
} from 'lucide-react';
import CustomSelect from '../components/CustomSelect';

interface Venta {
  id: string;
  titulo: string;
  descripcion: string;
  precio: number | null;
  tipoPrecio: string;
  whatsapp: string;
  direccion?: string;
  subcategoria?: string;
  estado: string;
  estadoProducto?: string;
  medidas?: string;
  caracteristicas?: string;
  destacada: boolean;
  createdAt: string;
  imagenes?: { url: string; isPrincipal: boolean }[];
  usuario?: { nombre: string; apellidos: string };
  distrito?: { nombre: string };
  estadisticas?: { vistas: number; clicksWhatsapp: number }[];
}

interface Distrito {
  id: string;
  nombre: string;
}

const ESTADO_PRODUCTO_OPTIONS = [
  { value: 'NUEVO', label: '✨ Nuevo', color: 'bg-emerald-100 text-emerald-800' },
  { value: 'COMO_NUEVO', label: '⭐ Como nuevo', color: 'bg-teal-100 text-teal-800' },
  { value: 'BUEN_ESTADO', label: '👍 Buen estado', color: 'bg-blue-100 text-blue-800' },
  { value: 'REGULAR', label: '🔄 Regular', color: 'bg-amber-100 text-amber-800' },
  { value: 'PARA_REPARAR', label: '🔧 Para reparar', color: 'bg-red-100 text-red-800' },
];

const SUBCATEGORIAS_VENTAS = [
  { value: 'Celulares y Tablets', emoji: '📱' },
  { value: 'Laptops y Computadoras', emoji: '💻' },
  { value: 'Electrónica y Audio', emoji: '🎧' },
  { value: 'Muebles y Decoración', emoji: '🪑' },
  { value: 'Electrodomésticos', emoji: '🏠' },
  { value: 'Ropa y Accesorios', emoji: '👕' },
  { value: 'Zapatillas y Calzado', emoji: '👟' },
  { value: 'Videojuegos y Consolas', emoji: '🎮' },
  { value: 'Anime y Coleccionables', emoji: '⚡' },
  { value: 'Libros y Revistas', emoji: '📚' },
  { value: 'Deportes y Fitness', emoji: '💪' },
  { value: 'Vehículos y Motos', emoji: '🏍️' },
  { value: 'Herramientas', emoji: '🔧' },
  { value: 'Instrumentos Musicales', emoji: '🎸' },
  { value: 'Otros', emoji: '📦' },
];

function getEstadoBadge(estado: string) {
  return ESTADO_PRODUCTO_OPTIONS.find(e => e.value === estado) || null;
}

function getPriceLabel(tipoPrecio: string, precio: number | null) {
  if (tipoPrecio === 'GRATIS') return { label: 'Gratis', color: 'text-emerald-600 font-black' };
  if (tipoPrecio === 'NEGOCIABLE') return { label: precio ? `S/ ${precio.toFixed(0)} (Neg.)` : 'Negociable', color: 'text-amber-600 font-black' };
  if (precio) return { label: `S/ ${precio.toFixed(0)}`, color: 'text-slate-900 font-black' };
  return { label: 'Consultar', color: 'text-slate-500 font-semibold' };
}

// ─── Product Card ────────────────────────────────────────────────────────────
const VentaCard: React.FC<{ venta: Venta; onSelect: (id: string) => void }> = ({ venta, onSelect }) => {
  const imgUrl = venta.imagenes?.find(i => i.isPrincipal)?.url || venta.imagenes?.[0]?.url || '';
  const estadoBadge = venta.estadoProducto ? getEstadoBadge(venta.estadoProducto) : null;
  const price = getPriceLabel(venta.tipoPrecio, venta.precio);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      onClick={() => onSelect(venta.id)}
      className="bg-white rounded-2xl border border-slate-200 overflow-hidden cursor-pointer group shadow-sm hover:shadow-lg hover:border-violet-200 transition-all duration-300"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={venta.titulo}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="h-12 w-12 text-slate-300" />
          </div>
        )}

        {/* Overlay badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {venta.destacada && (
            <span className="flex items-center gap-1 bg-amber-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm">
              <Sparkles className="h-2.5 w-2.5" /> DESTACADO
            </span>
          )}
          {estadoBadge && (
            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm ${estadoBadge.color}`}>
              {estadoBadge.label}
            </span>
          )}
        </div>

        {/* Secondary images count */}
        {venta.imagenes && venta.imagenes.length > 1 && (
          <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/50 text-white text-[9px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm">
            <ImageIcon className="h-2.5 w-2.5" />
            {venta.imagenes.length} fotos
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3.5 space-y-2">
        {venta.subcategoria && (
          <span className="inline-block text-[9px] font-black uppercase text-violet-600 tracking-wide">
            {venta.subcategoria}
          </span>
        )}

        <h3 className="font-display text-sm font-bold text-slate-800 leading-tight line-clamp-2 group-hover:text-violet-700 transition-colors">
          {venta.titulo}
        </h3>

        <div className="flex items-center justify-between">
          <span className={`text-base ${price.color}`}>
            {price.label}
          </span>
          {venta.medidas && (
            <span className="flex items-center gap-1 text-[9px] text-slate-400 font-semibold">
              <Ruler className="h-3 w-3" />
              {venta.medidas}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-slate-100">
          <span className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
            <MapPin className="h-3 w-3" />
            {venta.distrito?.nombre || 'Chiclayo'}
          </span>
          <span className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
            <Eye className="h-3 w-3" />
            {venta.estadisticas?.[0]?.vistas || 0} vistas
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Venta Detail Modal ───────────────────────────────────────────────────────
function VentaDetailModal({ id, onClose, initialVenta }: { id: string; onClose: () => void; initialVenta?: Venta | null }) {
  const { token } = useAuth();
  const [venta, setVenta] = useState<Venta | null>(initialVenta || null);
  const [loading, setLoading] = useState(!initialVenta);
  const [activeImg, setActiveImg] = useState(0);

  // Report states
  const [reportOpen, setReportOpen] = useState(false);
  const [reportMotivo, setReportMotivo] = useState('SPAM');
  const [reportDesc, setReportDesc] = useState('');
  const [reportEmail, setReportEmail] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    fetch(`/api/listings/${id}`)
      .then(r => r.json())
      .then(d => { setVenta(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleWa = () => {
    if (!venta) return;
    const num = venta.whatsapp.replace(/\D/g, '');
    const full = num.startsWith('51') ? num : `51${num}`;
    const msg = encodeURIComponent(`Hola! Vi tu publicación "${venta.titulo}" en SoyDeCix y me interesa. ¿Está disponible?`);
    window.open(`https://wa.me/${full}?text=${msg}`, '_blank');
  };

  const handleWaShare = () => {
    if (!venta) return;
    const shareUrl = `${window.location.origin}/ventas?id=${venta.id}`;
    const priceText = price?.label || 'Consultar';
    const textMsg = `Mira esta venta en SoyDeCix: *${venta.titulo}*\nPrecio: ${priceText}\nVer anuncio aquí: ${shareUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(textMsg)}`, '_blank');
  };

  const handleSendReport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setReporting(true);
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`/api/listings/${id}/report`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          motivo: reportMotivo,
          descripcion: reportDesc,
          email: reportEmail || undefined,
        })
      });
      if (!res.ok) throw new Error('Error al enviar el reporte.');
      setReportSuccess(true);
      setReportDesc('');
      setReportEmail('');
    } catch (err: any) {
      alert(err.message || 'Error al enviar reporte.');
    } finally {
      setReporting(false);
    }
  };

  const estadoBadge = venta?.estadoProducto ? getEstadoBadge(venta.estadoProducto) : null;
  const price = venta ? getPriceLabel(venta.tipoPrecio, venta.precio) : null;
  const imgs = venta?.imagenes || [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.12 }}
      className="fixed inset-0 z-[1000] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.97, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.97, opacity: 0 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        onClick={e => e.stopPropagation()}
        className="bg-white w-full max-w-2xl rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[92vh] sm:max-h-[88vh] flex flex-col shadow-2xl"
      >
        {loading && !venta ? (
          <div className="flex-1 flex items-center justify-center py-20">
            <div className="text-center space-y-3">
              <RefreshCw className="h-8 w-8 text-violet-400 animate-spin mx-auto" />
              <p className="text-xs text-slate-400 font-bold">Cargando producto...</p>
            </div>
          </div>
        ) : !venta ? (
          <div className="flex-1 flex items-center justify-center py-20">
            <p className="text-xs text-slate-400 font-bold">No se pudo cargar el producto.</p>
          </div>
        ) : (
          <>
            {/* Image Gallery */}
            <div className="relative bg-slate-900 shrink-0">
              <div className="aspect-[16/9] sm:aspect-[2/1]">
                {imgs.length > 0 ? (
                  <img
                    src={imgs[activeImg]?.url}
                    alt={venta.titulo}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="h-16 w-16 text-slate-600" />
                  </div>
                )}
              </div>

              {/* Thumbnails strip */}
              {imgs.length > 1 && (
                <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 px-4">
                  {imgs.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`w-2 h-2 rounded-full transition-all ${i === activeImg ? 'bg-white scale-125' : 'bg-white/40'}`}
                    />
                  ))}
                </div>
              )}

              {/* Thumbnail row */}
              {imgs.length > 1 && (
                <div className="flex gap-1.5 px-3 pb-2.5 pt-1 overflow-x-auto scrollbar-none">
                  {imgs.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`shrink-0 h-12 w-16 rounded-lg overflow-hidden border-2 transition ${i === activeImg ? 'border-violet-400' : 'border-white/20'}`}
                    >
                      <img src={img.url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              )}

              <button
                onClick={onClose}
                className="absolute top-3 right-3 h-8 w-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition backdrop-blur-sm"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {venta.subcategoria && (
                  <span className="text-[9px] font-black uppercase text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full tracking-wide">
                    {venta.subcategoria}
                  </span>
                )}
                {estadoBadge && (
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${estadoBadge.color}`}>
                    {estadoBadge.label}
                  </span>
                )}
                {venta.destacada && (
                  <span className="flex items-center gap-0.5 text-[9px] font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    <Sparkles className="h-2.5 w-2.5" /> DESTACADO
                  </span>
                )}
              </div>

              <div>
                <h2 className="font-display text-xl font-black text-slate-900 leading-tight">{venta.titulo}</h2>
                {price && <p className={`text-2xl mt-1 ${price.color}`}>{price.label}</p>}
              </div>

              {/* Security Banner */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex gap-2.5 items-start text-amber-800 text-[11px] leading-normal shadow-sm">
                <AlertCircle className="h-4.5 w-4.5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-extrabold text-amber-950 block">Recomendación importante:</span>
                  Es recomendable asegurar el producto físicamente antes de hacer algún pago. SoyDeCix no se hace responsable, solo puedes reportar el anuncio.
                </div>
              </div>

              {/* Specs grid */}
              {(venta.medidas || venta.distrito || venta.direccion) && (
                <div className="grid grid-cols-2 gap-2">
                  {venta.medidas && (
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <div className="text-[9px] uppercase font-black text-slate-400 mb-1 flex items-center gap-1">
                        <Ruler className="h-3 w-3" /> Medidas
                      </div>
                      <div className="text-xs font-bold text-slate-700">{venta.medidas}</div>
                    </div>
                  )}
                  {venta.distrito && (
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <div className="text-[9px] uppercase font-black text-slate-400 mb-1 flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> Ubicación
                      </div>
                      <div className="text-xs font-bold text-slate-700">{venta.distrito.nombre}</div>
                    </div>
                  )}
                  {venta.direccion && (
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 col-span-2">
                      <div className="text-[9px] uppercase font-black text-slate-400 mb-1 flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> Referencia de Ubicación
                      </div>
                      <div className="text-xs font-bold text-slate-700">{venta.direccion}</div>
                    </div>
                  )}
                </div>
              )}

              {/* Caracteristicas chips */}
              {venta.caracteristicas && (
                <div>
                  <p className="text-[9px] uppercase font-black text-slate-400 mb-2">Características</p>
                  <div className="flex flex-wrap gap-1.5">
                    {venta.caracteristicas.split(',').map((c, i) => c.trim() && (
                      <span key={i} className="text-[10px] font-semibold bg-violet-50 text-violet-700 border border-violet-100 px-2.5 py-1 rounded-full">
                        {c.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              <div>
                <p className="text-[9px] uppercase font-black text-slate-400 mb-1.5">Descripción</p>
                <p className="text-sm text-slate-600 leading-relaxed font-sans whitespace-pre-line bg-slate-50/30 p-3 rounded-xl border border-slate-100/80">{venta.descripcion}</p>
              </div>

              {/* Seller */}
              {venta.usuario && (
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="h-9 w-9 rounded-full bg-violet-600 text-white flex items-center justify-center font-black shrink-0">
                    {venta.usuario.nombre.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-slate-800 truncate">{venta.usuario.nombre} {venta.usuario.apellidos}</p>
                    <p className="text-[9px] text-slate-400 font-semibold flex items-center gap-1 mt-0.5">
                      <BadgeCheck className="h-3 w-3 text-violet-500" /> Vendedor verificado SoyDeCix
                    </p>
                  </div>
                  <div className="ml-auto flex items-center gap-1 text-[9px] text-slate-400 font-semibold">
                    <Clock className="h-3 w-3" />
                    {new Date(venta.createdAt).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })}
                  </div>
                </div>
              )}

              {/* Report button and form toggler */}
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-3">
                <button
                  onClick={() => setReportOpen(!reportOpen)}
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-red-500 transition self-start cursor-pointer"
                >
                  <AlertTriangle className="h-4 w-4" />
                  {reportOpen ? 'Cancelar reporte' : 'Reportar anuncio'}
                </button>

                {reportOpen && (
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-3">
                    <h4 className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 text-red-500" /> Denunciar publicación
                    </h4>
                    {reportSuccess ? (
                      <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 rounded-xl text-xs font-semibold">
                        ¡Gracias! Reporte registrado y enviado a revisión de seguridad.
                      </div>
                    ) : (
                      <form onSubmit={handleSendReport} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] uppercase font-extrabold text-slate-400 mb-1">Motivo</label>
                            <select
                              value={reportMotivo}
                              onChange={e => setReportMotivo(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-red-500"
                            >
                              <option value="SPAM">Spam / Duplicados</option>
                              <option value="INFORMACION_FALSA">Falso / Engañoso</option>
                              <option value="CONTENIDO_INAPROPIADO">Inapropiado / Ofensivo</option>
                              <option value="ESTAFA">Estafa / Fraude</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-extrabold text-slate-400 mb-1">Tu Correo (Opcional)</label>
                            <input
                              type="email"
                              placeholder="tu@correo.com"
                              value={reportEmail}
                              onChange={e => setReportEmail(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-red-500"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[9px] uppercase font-extrabold text-slate-400 mb-1">Detalles del reporte</label>
                          <textarea
                            rows={2}
                            required
                            placeholder="Explica brevemente por qué denuncias este anuncio..."
                            value={reportDesc}
                            onChange={e => setReportDesc(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-red-500"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="submit"
                            disabled={reporting}
                            className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition active:scale-95 disabled:opacity-50"
                          >
                            {reporting ? 'Enviando...' : 'Enviar Reporte'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* CTA Footer */}
            <div className="border-t border-slate-100 p-4 flex flex-col sm:flex-row gap-3 shrink-0 bg-white">
              <button
                onClick={handleWa}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-black text-sm rounded-2xl py-3.5 transition active:scale-98 shadow-lg shadow-green-500/20 cursor-pointer"
              >
                <MessageCircle className="h-5 w-5" />
                Contactar por WhatsApp
              </button>
              <button
                onClick={handleWaShare}
                className="flex items-center justify-center gap-2 border border-emerald-500 hover:bg-emerald-50 text-emerald-600 font-extrabold text-xs rounded-2xl px-4.5 py-3.5 transition active:scale-98 cursor-pointer"
                title="Compartir por WhatsApp"
              >
                <Share2 className="h-4 w-4" />
                Compartir
              </button>
              <button
                onClick={onClose}
                className="px-4 py-3.5 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition text-xs font-bold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

// ─── Create/Edit Form Modal ────────────────────────────────────────────────────
function VentaFormModal({
  editingVenta,
  districts,
  token,
  onSuccess,
  onClose,
}: {
  editingVenta: Venta | null;
  districts: Distrito[];
  token: string | null;
  onSuccess: () => void;
  onClose: () => void;
}) {
  const [titulo, setTitulo] = useState(editingVenta?.titulo || '');
  const [descripcion, setDescripcion] = useState(editingVenta?.descripcion || '');
  const [precio, setPrecio] = useState(editingVenta?.precio ? String(editingVenta.precio) : '');
  const [tipoPrecio, setTipoPrecio] = useState(editingVenta?.tipoPrecio || 'FIJO');
  const [waContacto, setWaContacto] = useState(editingVenta?.whatsapp?.replace('51', '') || '');
  const [direccion, setDireccion] = useState(editingVenta?.direccion || '');
  const [subcategoria, setSubcategoria] = useState(editingVenta?.subcategoria || '');
  const [distSel, setDistSel] = useState(editingVenta?.distrito?.nombre || '');
  const [estadoProducto, setEstadoProducto] = useState(editingVenta?.estadoProducto || '');
  const [medidas, setMedidas] = useState(editingVenta?.medidas || '');
  const [caracteristicas, setCaracteristicas] = useState(editingVenta?.caracteristicas || '');
  const [imageUrl, setImageUrl] = useState('');
  const [secondaryImages, setSecondaryImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [ventasCategId, setVentasCategId] = useState('');

  // Load VENTAS category id and districts from API
  useEffect(() => {
    fetch('/api/categories')
      .then(r => r.json())
      .then(data => {
        const cat = data.find((c: any) => c.nombre.toUpperCase() === 'VENTAS');
        if (cat) setVentasCategId(cat.id);
      });

    // Pre-fill district
    if (editingVenta?.distrito) {
      fetch('/api/locations')
        .then(r => r.json())
        .then(locs => {
          if (locs?.[0]?.distritos) {
            const d = locs[0].distritos.find((x: any) => x.nombre === editingVenta.distrito?.nombre);
            if (d) setDistSel(d.id);
          }
        });
    }

    // Pre-fill images from editing
    if (editingVenta?.imagenes) {
      const principal = editingVenta.imagenes.find(i => i.isPrincipal)?.url || '';
      setImageUrl(principal);
      setSecondaryImages(editingVenta.imagenes.filter(i => !i.isPrincipal).map(i => i.url));
    }
  }, [editingVenta]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>, isSecondary: boolean, idx?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        if (isSecondary) {
          setSecondaryImages(prev => {
            const copy = [...prev];
            if (idx !== undefined) copy[idx] = reader.result as string;
            else if (copy.length < 4) copy.push(reader.result as string);
            return copy;
          });
        } else {
          setImageUrl(reader.result);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) { setError('Debes iniciar sesión para publicar.'); return; }
    setSaving(true);
    setError(null);
    try {
      // Get district id
      let distritoId = distSel;
      if (!distritoId) { setError('Selecciona un distrito.'); setSaving(false); return; }

      const payload = {
        titulo,
        descripcion,
        precio: precio ? parseFloat(precio) : null,
        tipoPrecio,
        whatsapp: waContacto,
        direccion,
        categoriaId: ventasCategId,
        subcategoria: subcategoria || undefined,
        distritoId,
        imageUrl: imageUrl || undefined,
        secondaryImages: secondaryImages.filter(Boolean),
        estadoProducto: estadoProducto || undefined,
        medidas: medidas || undefined,
        caracteristicas: caracteristicas || undefined,
      };

      const url = editingVenta ? `/api/listings/${editingVenta.id}` : '/api/listings';
      const method = editingVenta ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al guardar.');

      setSuccess(true);
      setTimeout(() => { onSuccess(); }, 1600);
    } catch (err: any) {
      setError(err.message || 'Error inesperado.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[1000] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 240 }}
        onClick={e => e.stopPropagation()}
        className="bg-white w-full max-w-2xl rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[95vh] sm:max-h-[90vh] flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <div>
            <h2 className="font-display text-base font-black text-slate-900">
              {editingVenta ? 'Editar Publicación de Venta' : 'Publicar Artículo en Ventas'}
            </h2>
            <p className="text-[10px] text-slate-400 font-medium mt-0.5">
              {editingVenta ? 'Modifica los datos de tu artículo.' : 'Publica gratis tu artículo para vender en Chiclayo.'}
            </p>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto p-5">
          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-12 space-y-4 text-center"
            >
              <div className="h-16 w-16 rounded-full bg-violet-100 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-violet-600" />
              </div>
              <h3 className="font-display text-lg font-black text-slate-900">¡Artículo publicado!</h3>
              <p className="text-xs text-slate-500 max-w-xs">Tu publicación está en revisión y estará visible próximamente en la sección Ventas.</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-700 p-3 rounded-xl text-xs font-semibold">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              {/* TÍTULO */}
              <div>
                <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5">Título del artículo *</label>
                <input
                  required
                  type="text"
                  placeholder="Ej: Ropero de madera 3 puertas, casi nuevo"
                  value={titulo}
                  onChange={e => setTitulo(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:outline-none focus:border-violet-400 focus:bg-white transition"
                />
              </div>

              {/* CATEGORÍA y SUBCATEGORÍA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5">Subcategoría</label>
                  <select
                    value={subcategoria}
                    onChange={e => setSubcategoria(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-violet-400 focus:bg-white transition"
                  >
                    <option value="">Sin subcategoría</option>
                    {SUBCATEGORIAS_VENTAS.map(s => (
                      <option key={s.value} value={s.value}>{s.emoji} {s.value}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5">Distrito *</label>
                  <select
                    required
                    value={distSel}
                    onChange={e => setDistSel(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-violet-400 focus:bg-white transition"
                  >
                    <option value="">Selecciona un distrito...</option>
                    {districts.map(d => (
                      <option key={d.id} value={d.id}>{d.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* ESTADO DEL PRODUCTO */}
              <div>
                <label className="block text-[10px] uppercase font-black text-slate-400 mb-2">Estado del artículo</label>
                <div className="flex flex-wrap gap-2">
                  {ESTADO_PRODUCTO_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setEstadoProducto(prev => prev === opt.value ? '' : opt.value)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        estadoProducto === opt.value
                          ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-violet-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* PRECIO y TIPO */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5">Precio (S/)</label>
                  <input
                    type="number"
                    placeholder="Ej. 150"
                    value={precio}
                    onChange={e => setPrecio(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-violet-400 focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5">Tipo de precio</label>
                  <select
                    value={tipoPrecio}
                    onChange={e => setTipoPrecio(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-violet-400 focus:bg-white transition"
                  >
                    <option value="FIJO">Fijo</option>
                    <option value="NEGOCIABLE">Negociable</option>
                    <option value="GRATIS">Gratis</option>
                  </select>
                </div>
              </div>

              {/* MEDIDAS y CONTACTO */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5 flex items-center gap-1">
                    <Ruler className="h-3 w-3" /> Medidas (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 1.80m x 0.90m"
                    value={medidas}
                    onChange={e => setMedidas(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-violet-400 focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5">WhatsApp de contacto *</label>
                  <input
                    required
                    type="text"
                    placeholder="Ej. 955443322"
                    value={waContacto}
                    onChange={e => setWaContacto(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-violet-400 focus:bg-white transition"
                  />
                </div>
              </div>

              {/* CARACTERÍSTICAS */}
              <div>
                <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5">
                  Características (separadas por coma)
                </label>
                <input
                  type="text"
                  placeholder="Ej. 3 puertas, espejo incluido, color madera, sin daños"
                  value={caracteristicas}
                  onChange={e => setCaracteristicas(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-violet-400 focus:bg-white transition"
                />
                {caracteristicas && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {caracteristicas.split(',').map((c, i) => c.trim() && (
                      <span key={i} className="text-[10px] font-semibold bg-violet-50 text-violet-700 border border-violet-100 px-2 py-0.5 rounded-full">
                        {c.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* IMÁGENES */}
              <div className="space-y-3">
                <label className="block text-[10px] uppercase font-black text-slate-400">Imagen principal *</label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center relative hover:border-violet-300 transition">
                  {imageUrl ? (
                    <div className="relative inline-block">
                      <img src={imageUrl} alt="Principal" className="h-32 w-full object-cover rounded-xl" referrerPolicy="no-referrer" />
                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-red-500 text-white flex items-center justify-center shadow"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <ImageIcon className="h-8 w-8 text-slate-300 mx-auto" />
                      <p className="text-xs text-slate-400 font-semibold">Sube la foto principal del artículo</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => handleFile(e, false)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                </div>

                <label className="block text-[10px] uppercase font-black text-slate-400">Fotos adicionales (hasta 4)</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[0, 1, 2, 3].map(idx => (
                    <div
                      key={idx}
                      className="relative aspect-square border-2 border-dashed border-slate-200 rounded-xl overflow-hidden hover:border-violet-300 transition cursor-pointer"
                    >
                      {secondaryImages[idx] ? (
                        <>
                          <img src={secondaryImages[idx]} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <button
                            type="button"
                            onClick={() => setSecondaryImages(prev => { const c = [...prev]; c[idx] = ''; return c; })}
                            className="absolute top-1 right-1 h-4 w-4 rounded-full bg-red-500 text-white flex items-center justify-center"
                          >
                            <X className="h-2.5 w-2.5" />
                          </button>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <PlusCircle className="h-5 w-5 text-slate-300" />
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e => handleFile(e, true, idx)}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* DESCRIPCIÓN */}
              <div>
                <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5">Descripción del artículo *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe el artículo: motivo de venta, estado de conservación, detalles importantes, disponibilidad para ver en persona..."
                  value={descripcion}
                  onChange={e => setDescripcion(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-sans focus:outline-none focus:border-violet-400 focus:bg-white transition resize-none"
                />
              </div>

              {/* DIRECCIÓN */}
              <div>
                <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5">Referencia de ubicación (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ej. Av. Balta con Bolognesi, frente al Correo"
                  value={direccion}
                  onChange={e => setDireccion(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-violet-400 focus:bg-white transition"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-black text-sm rounded-2xl py-3.5 transition active:scale-98 shadow-lg shadow-violet-500/20 disabled:opacity-60"
              >
                {saving ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <ShoppingBag className="h-4 w-4" />
                )}
                {saving ? 'Publicando...' : editingVenta ? 'Guardar Cambios' : 'Publicar en Ventas'}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main VentasView ──────────────────────────────────────────────────────────
export default function VentasView() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [ventas, setVentas] = useState<Venta[]>([]);
  const [districts, setDistricts] = useState<Distrito[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterEstado, setFilterEstado] = useState('');
  const [filterDistrict, setFilterDistrict] = useState('');
  const [filterSubcat, setFilterSubcat] = useState('');

  // Modals
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingVenta, setEditingVenta] = useState<Venta | null>(null);

  const queryId = searchParams.get('id');

  useEffect(() => {
    if (queryId) {
      setSelectedId(queryId);
    }
  }, [queryId]);

  const handleCloseModal = () => {
    setSelectedId(null);
    setSearchParams(prev => {
      const copy = new URLSearchParams(prev);
      copy.delete('id');
      return copy;
    });
  };

  const handleSelectVenta = (id: string) => {
    setSelectedId(id);
    setSearchParams(prev => {
      const copy = new URLSearchParams(prev);
      copy.set('id', id);
      return copy;
    });
  };

  const loadVentas = useCallback(async () => {
    setLoading(true);
    try {
      let url = `/api/listings?category=ventas&limit=50`;
      if (searchQuery) url += `&q=${encodeURIComponent(searchQuery)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setVentas(data.listings || data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    loadVentas();
  }, [loadVentas]);

  useEffect(() => {
    fetch('/api/locations')
      .then(r => r.json())
      .then(locs => {
        if (locs?.[0]?.distritos) setDistricts(locs[0].distritos);
      });
  }, []);

  // Client-side filter
  const filteredVentas = ventas.filter(v => {
    if (filterEstado && v.estadoProducto !== filterEstado) return false;
    if (filterDistrict && v.distrito?.nombre !== filterDistrict) return false;
    if (filterSubcat && v.subcategoria !== filterSubcat) return false;
    return true;
  });

  // Options for CustomSelect filters
  const subcategoryOptions = [
    { value: '', label: 'Todas las subcategorías' },
    ...SUBCATEGORIAS_VENTAS.map(s => ({ value: s.value, label: `${s.emoji} ${s.value}` }))
  ];

  const estadoOptions = [
    { value: '', label: 'Cualquier estado' },
    ...ESTADO_PRODUCTO_OPTIONS.map(o => ({ value: o.value, label: o.label }))
  ];

  const districtOptions = [
    { value: '', label: 'Todo Chiclayo' },
    ...districts.map(d => ({ value: d.nombre, label: d.nombre }))
  ];

  return (
    <div className="min-h-screen">
      {/* ── HERO BANNER ─────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl mb-8" style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 45%, #a855f7 100%)' }}>
        <div className="absolute inset-0 opacity-10">
          {/* Decorative dots pattern */}
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="dots" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
                <circle cx="3" cy="3" r="1.5" fill="white" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots)" />
          </svg>
        </div>
        <div className="relative px-6 py-8 sm:px-10 sm:py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-white/20 flex items-center justify-center">
                <ShoppingBag className="h-4.5 w-4.5 text-white" />
              </div>
              <span className="text-[10px] font-black uppercase text-violet-200 tracking-widest">Mercado local</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight tracking-tight">
              Ventas Chiclayo
            </h1>
            <p className="text-violet-200 text-sm font-medium max-w-md leading-relaxed">
              Compra y vende artículos de segunda mano en Chiclayo. Muebles, electrónica, ropa y más — sin intermediarios.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            {user ? (
              <button
                onClick={() => { setEditingVenta(null); setShowForm(true); }}
                className="flex items-center gap-2 bg-white text-violet-700 font-black text-sm px-5 py-3 rounded-2xl shadow-lg hover:bg-violet-50 transition active:scale-98"
              >
                <PlusCircle className="h-4.5 w-4.5" />
                Publicar artículo
              </button>
            ) : (
              <button
                onClick={() => navigate('/auth')}
                className="flex items-center gap-2 bg-white text-violet-700 font-black text-sm px-5 py-3 rounded-2xl shadow-lg hover:bg-violet-50 transition active:scale-98"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                Inicia sesión para vender
              </button>
            )}
          </div>
        </div>

        {/* Stats bar */}
        <div className="relative border-t border-white/10 px-6 sm:px-10 py-3 flex items-center gap-6 text-xs text-violet-200 font-semibold overflow-x-auto scrollbar-none">
          <span className="flex items-center gap-1.5 shrink-0">
            <ShoppingCart className="h-3.5 w-3.5" />
            {ventas.length} artículos disponibles
          </span>
          <span className="flex items-center gap-1.5 shrink-0">
            <MapPin className="h-3.5 w-3.5" />
            Chiclayo, Perú
          </span>
          <span className="flex items-center gap-1.5 shrink-0">
            <BadgeCheck className="h-3.5 w-3.5" />
            Vendedores verificados
          </span>
        </div>
      </div>


      {/* ── FILTROS (con selector estilo Explorar y Drawer en móvil) ──────── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm mb-6 space-y-4">
        {/* Búsqueda */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar artículo, celular, mueble..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && loadVentas()}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-full text-sm font-semibold focus:outline-none focus:border-violet-400 focus:bg-white transition"
          />
        </div>

        {/* CustomSelect selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <CustomSelect
            value={filterSubcat}
            onChange={setFilterSubcat}
            options={subcategoryOptions}
            placeholder="Todas las subcategorías"
            label="Subcategorías"
            icon={<ShoppingBag className="h-4.5 w-4.5" />}
          />

          <CustomSelect
            value={filterEstado}
            onChange={setFilterEstado}
            options={estadoOptions}
            placeholder="Cualquier estado"
            label="Estado del artículo"
            icon={<Package className="h-4.5 w-4.5" />}
          />

          <CustomSelect
            value={filterDistrict}
            onChange={setFilterDistrict}
            options={districtOptions}
            placeholder="Todo Chiclayo"
            label="Distrito"
            icon={<MapPin className="h-4.5 w-4.5" />}
          />
        </div>

        {/* Active filters + clear */}
        {(filterEstado || filterDistrict || filterSubcat) && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <div className="flex flex-wrap gap-1.5">
              {filterSubcat && (
                <span className="flex items-center gap-1 bg-violet-100 text-violet-705 text-[10px] font-black px-2.5 py-1 rounded-full">
                  {filterSubcat}
                  <button onClick={() => setFilterSubcat('')}><X className="h-3 w-3" /></button>
                </span>
              )}
              {filterEstado && (
                <span className="flex items-center gap-1 bg-violet-100 text-violet-705 text-[10px] font-black px-2.5 py-1 rounded-full">
                  {ESTADO_PRODUCTO_OPTIONS.find(o => o.value === filterEstado)?.label}
                  <button onClick={() => setFilterEstado('')}><X className="h-3 w-3" /></button>
                </span>
              )}
              {filterDistrict && (
                <span className="flex items-center gap-1 bg-violet-100 text-violet-705 text-[10px] font-black px-2.5 py-1 rounded-full">
                  <MapPin className="h-3 w-3" /> {filterDistrict}
                  <button onClick={() => setFilterDistrict('')}><X className="h-3 w-3" /></button>
                </span>
              )}
            </div>
            <button
              onClick={() => { setFilterEstado(''); setFilterDistrict(''); setFilterSubcat(''); }}
              className="text-[10px] font-bold text-slate-400 hover:text-slate-600 transition shrink-0"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* Advertencia de Seguridad General */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 text-amber-800 mb-6 shadow-sm">
        <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs font-semibold leading-relaxed">
          <span className="font-extrabold block text-amber-900 mb-0.5">⚠️ Recomendación de seguridad</span>
          Es recomendable asegurar el producto físicamente antes de hacer algún pago. SoyDeCix no se hace responsable, solo puedes reportar el anuncio.
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
              <div className="aspect-[4/3] bg-slate-100" />
              <div className="p-3.5 space-y-2">
                <div className="h-3 bg-slate-100 rounded-full w-2/3" />
                <div className="h-4 bg-slate-100 rounded-full w-full" />
                <div className="h-4 bg-slate-100 rounded-full w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredVentas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="h-20 w-20 rounded-3xl bg-violet-50 flex items-center justify-center">
            <ShoppingBag className="h-10 w-10 text-violet-300" />
          </div>
          <div className="max-w-xs">
            <h3 className="font-display text-base font-black text-slate-800">Sin artículos aún</h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Sé el primero en publicar algo en la sección de Ventas de Chiclayo.
            </p>
          </div>
          {user && (
            <button
              onClick={() => { setEditingVenta(null); setShowForm(true); }}
              className="flex items-center gap-2 bg-violet-600 text-white font-black text-sm px-5 py-2.5 rounded-2xl hover:bg-violet-700 transition"
            >
              <PlusCircle className="h-4 w-4" />
              Publicar el primero
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredVentas.map(v => (
              <VentaCard key={v.id} venta={v} onSelect={handleSelectVenta} />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* ── MODALS ──────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedId && (
          <VentaDetailModal
            id={selectedId}
            onClose={handleCloseModal}
            initialVenta={ventas.find(v => v.id === selectedId)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showForm && (
          <VentaFormModal
            editingVenta={editingVenta}
            districts={districts}
            token={token}
            onSuccess={() => { setShowForm(false); setEditingVenta(null); loadVentas(); }}
            onClose={() => { setShowForm(false); setEditingVenta(null); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

