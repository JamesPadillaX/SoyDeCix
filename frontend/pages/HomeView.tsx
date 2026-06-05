import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import { Publicacion, Categoria, Distrito, Banner } from '../types';
import ListingCard from '../components/ListingCard';
import CustomSelect from '../components/CustomSelect';
import { 
  Search, 
  MapPin, 
  Sparkles, 
  X, 
  Tag as TagIcon, 
  Briefcase, 
  Home as HomeIcon, 
  Store, 
  Wrench, 
  Calendar, 
  ChevronRight, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';

interface HomeViewProps {
  onSelectListing: (id: string) => void;
  favorites: string[];
  onToggleFavorite: (id: string, e: any) => void;
  initialCategory?: string | null;
  onCategoryChange?: (slug: string | null) => void;
}

export default function HomeView({ 
  onSelectListing, 
  favorites, 
  onToggleFavorite,
  initialCategory,
  onCategoryChange
}: HomeViewProps) {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  // Master lists
  const [listings, setListings] = useState<Publicacion[]>([]);
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [districts, setDistricts] = useState<Distrito[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [platformSettings, setPlatformSettings] = useState<any>(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filtering states initialized from URL Search Params
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(searchParams.get('category') || initialCategory || null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(searchParams.get('subcategory') || null);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(searchParams.get('district') || '');
  const [selectedPriceType, setSelectedPriceType] = useState<string>(searchParams.get('priceType') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  // Operational states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = async (page: number, customFilters?: any) => {
    try {
      setLoading(true);
      setCurrentPage(page);
      
      const cat = customFilters && 'category' in customFilters ? customFilters.category : selectedCategory;
      const sub = customFilters && 'subcategory' in customFilters ? customFilters.subcategory : selectedSubcategory;
      const dist = customFilters && 'district' in customFilters ? customFilters.district : selectedDistrict;
      const qStr = customFilters && 'q' in customFilters ? customFilters.q : searchQuery;

      let url = `/api/listings?page=${page}&limit=12&`;
      if (qStr) url += `q=${encodeURIComponent(qStr)}&`;
      if (cat) url += `category=${encodeURIComponent(cat)}&`;
      if (dist) url += `district=${encodeURIComponent(dist)}&`;
      if (sub) url += `subcategory=${encodeURIComponent(sub)}&`;

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        let lists = data.listings as Publicacion[];

        const minP = customFilters && 'minPrice' in customFilters ? customFilters.minPrice : minPrice;
        const maxP = customFilters && 'maxPrice' in customFilters ? customFilters.maxPrice : maxPrice;
        const typeP = customFilters && 'priceType' in customFilters ? customFilters.priceType : selectedPriceType;

        if (minP) {
          lists = lists.filter(l => l.precio !== null && l.precio >= parseFloat(minP));
        }
        if (maxP) {
          lists = lists.filter(l => l.precio !== null && l.precio <= parseFloat(maxP));
        }
        if (typeP) {
          lists = lists.filter(l => l.tipoPrecio === typeP);
        }

        setListings(lists);
        setTotalPages(data.totalPages || 1);
        setTotalCount(data.total || 0);
      }
    } catch (err) {
      console.error(err);
      setError('Error al sincronizar con el tablón de anuncios.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to push state changes to URL
  const applyFiltersToURL = (customFilters?: any) => {
    const params: any = {};
    
    const cat = customFilters && 'category' in customFilters ? customFilters.category : selectedCategory;
    const sub = customFilters && 'subcategory' in customFilters ? customFilters.subcategory : selectedSubcategory;
    const dist = customFilters && 'district' in customFilters ? customFilters.district : selectedDistrict;
    const qStr = customFilters && 'q' in customFilters ? customFilters.q : searchQuery;
    const typeP = customFilters && 'priceType' in customFilters ? customFilters.priceType : selectedPriceType;
    const minP = customFilters && 'minPrice' in customFilters ? customFilters.minPrice : minPrice;
    const maxP = customFilters && 'maxPrice' in customFilters ? customFilters.maxPrice : maxPrice;

    if (cat) params.category = cat;
    if (sub) params.subcategory = sub;
    if (dist) params.district = dist;
    if (qStr) params.q = qStr;
    if (typeP) params.priceType = typeP;
    if (minP) params.minPrice = minP;
    if (maxP) params.maxPrice = maxP;

    setSearchParams(params);
  };

  // Sync state and fetch data when URL searchParams change
  useEffect(() => {
    const cat = searchParams.get('category') || null;
    const sub = searchParams.get('subcategory') || null;
    const dist = searchParams.get('district') || '';
    const q = searchParams.get('q') || '';
    const priceType = searchParams.get('priceType') || '';
    const minP = searchParams.get('minPrice') || '';
    const maxP = searchParams.get('maxPrice') || '';

    setSelectedCategory(cat);
    setSelectedSubcategory(sub);
    setSelectedDistrict(dist);
    setSearchQuery(q);
    setSelectedPriceType(priceType);
    setMinPrice(minP);
    setMaxPrice(maxP);

    fetchListings(1, {
      category: cat,
      subcategory: sub,
      district: dist,
      q,
      priceType,
      minPrice: minP,
      maxPrice: maxP
    });

    // If arriving with a category filter (e.g. from breadcrumbs) or returning from a listing detail view, scroll to results
    if (cat || location.state?.scrollToResults) {
      setTimeout(() => {
        const el = document.getElementById('resultados');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  }, [searchParams]);

  // Synchronize category state when changed from mobile hamburger / parent navigation
  useEffect(() => {
    if (initialCategory !== undefined) {
      applyFiltersToURL({ category: initialCategory || null, subcategory: null });
    }
  }, [initialCategory]);

  // Load static and initial static data
  useEffect(() => {
    async function initData() {
      try {
        // Load master locations
        const locRes = await fetch('/api/locations');
        if (locRes.ok) {
          const locs = await locRes.json();
          if (locs.length > 0 && locs[0].distritos) {
            setDistricts(locs[0].distritos);
          }
        }

        // Load master categories
        const catRes = await fetch('/api/categories');
        if (catRes.ok) {
          const cats = await catRes.json();
          setCategories(cats);
        }

        // Load platform settings
        const settingsRes = await fetch('/api/settings');
        if (settingsRes.ok) {
          const data = await settingsRes.json();
          setPlatformSettings(data);
        }

        // Load active advertising banners
        const banRes = await fetch('/api/banners');
        if (banRes.ok) {
          const bans = await banRes.json();
          setBanners(bans);
        }
      } catch (err) {
        setError('Error al conectar con la base de datos de SoyDeCix. Intente recargar.');
      }
    }
    initData();
  }, []);

  // Fetch listings dynamically when filtering triggers
  const handleApplyFilters = () => {
    applyFiltersToURL();
  };

  const handleClearFilters = () => {
    if (onCategoryChange) {
      onCategoryChange(null);
    }
    applyFiltersToURL({
      category: null,
      subcategory: null,
      district: '',
      q: '',
      priceType: '',
      minPrice: '',
      maxPrice: ''
    });
  };

  const getCatColorClass = (catName: string, isSel: boolean) => {
    if (isSel) return 'bg-blue-600 text-white shadow-md border-transparent';
    return 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200';
  };

  const getCategoryIconSymbol = (catName: string) => {
    switch (catName.toUpperCase()) {
      case 'EMPLEOS': return <Briefcase className="h-4.5 w-4.5" />;
      case 'ALQUILERES': return <HomeIcon className="h-4.5 w-4.5" />;
      case 'NEGOCIOS': return <Store className="h-4.5 w-4.5" />;
      case 'SERVICIOS': return <Wrench className="h-4.5 w-4.5" />;
      case 'EVENTOS': return <Calendar className="h-4.5 w-4.5" />;
      case 'PROMOCIONES': return <TagIcon className="h-4.5 w-4.5" />;
      default: return <TagIcon className="h-4.5 w-4.5" />;
    }
  };

  // Find dynamic ads
  const superiorAd = banners.find(b => b.posicion === 'BANNER_SUPERIOR');
  const lateralAd = banners.find(b => b.posicion === 'BANNER_LATERAL');
  const homeAd = banners.find(b => b.posicion === 'BANNER_HOME');

  const currentCategoryObj = categories.find(c => c.slug === selectedCategory);
  const subcategoriesList = currentCategoryObj && platformSettings?.categoryHeaders?.[currentCategoryObj.nombre.toUpperCase()]?.subcategories
    ? platformSettings.categoryHeaders[currentCategoryObj.nombre.toUpperCase()].subcategories
    : [];

  const headerTitle = selectedCategory && currentCategoryObj && platformSettings?.categoryHeaders?.[currentCategoryObj.nombre.toUpperCase()]?.title
    ? platformSettings.categoryHeaders[currentCategoryObj.nombre.toUpperCase()].title
    : (platformSettings?.mainHeader?.title || 'Encuentra todo en Chiclayo');

  const headerSubtitle = selectedCategory && currentCategoryObj && platformSettings?.categoryHeaders?.[currentCategoryObj.nombre.toUpperCase()]?.subtitle
    ? platformSettings.categoryHeaders[currentCategoryObj.nombre.toUpperCase()].subtitle
    : (platformSettings?.mainHeader?.subtitle || 'Conexiones comerciales instantáneas sin comisiones. Negocia directamente por WhatsApp con arrendatarios, reclutadores y técnicos oficiales.');

  const districtOptions = [
    { value: '', label: 'Todo Chiclayo' },
    ...districts.map(d => ({ value: d.id, label: d.nombre }))
  ];
  
  const priceTypeOptions = [
    { value: '', label: 'Todos los esquemas de pago' },
    { value: 'FIJO', label: 'Fijo' },
    { value: 'NEGOCIABLE', label: 'Negociable' },
    { value: 'MENSUAL', label: 'Mensualidad' },
    { value: 'POR_HORA', label: 'Por hora' }
  ];

  return (
    <div className="space-y-8 pb-16">
      
      {/* 1. MARKETING SUPERIOR BANNER (COMPLETELY FREE LOCAL ADVERTISING) */}
      {superiorAd && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-650 to-indigo-800 border border-indigo-500/35 p-6 md:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-indigo-500/10 transition duration-300">
          <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-25" style={{ backgroundImage: `url(${superiorAd.imageUrl})` }} />
          <div className="relative space-y-2 text-center md:text-left z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-[10px] font-black tracking-widest text-white uppercase animate-pulse">
              <Sparkles className="h-3.5 w-3.5" /> En Vitrina
            </span>
            <h2 className="font-display text-lg md:text-xl font-extrabold tracking-tight leading-tight">
              {superiorAd.titulo}
            </h2>
            <p className="text-xs text-slate-100 font-normal max-w-xl">
              Promociona tu emprendimiento local de forma gratuita. Conectamos negocios en Chiclayo, Pimentel y Lambayeque directo por WhatsApp.
            </p>
          </div>
          <button 
            type="button"
            onClick={() => {
              navigate('/publicar');
            }}
            className="relative rounded-full bg-white text-indigo-700 hover:bg-slate-50 px-6 py-2.5 text-xs font-black uppercase tracking-wide shadow-md transition duration-150 hover:-translate-y-0.5 z-10 shrink-0 cursor-pointer"
          >
            Saber Más
          </button>
        </div>
      )}

      {/* 2. CORE SEARCH COMMAND HERO (RESTORED CLEAN LIGHT STYLE WITH BEAUTIFUL COMBOBOXES) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            {headerTitle === 'Encuentra todo en Chiclayo' ? (
              <>Encuentra todo en <span className="text-blue-600">Chiclayo</span></>
            ) : (
              <span className="text-slate-900">{headerTitle}</span>
            )}
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1.5 font-normal leading-relaxed">
            {headerSubtitle}
          </p>
        </div>

        {/* Filters control dock */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Text query search input */}
          <div className="md:col-span-5 relative">
            <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5 tracking-wider">Buscar por término</label>
            <div className="flex items-center h-11 w-full bg-slate-50 border border-slate-200 focus-within:border-blue-500 rounded-full px-4 transition duration-150">
              <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
              <input 
                type="text" 
                placeholder="Ej. Técnico, departamento, costurera..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none text-slate-800 font-semibold placeholder-slate-400"
              />
            </div>
          </div>

          {/* District selector */}
          <div className="md:col-span-4 relative min-w-0">
            <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5 tracking-wider">Distrito / Zona</label>
            <CustomSelect
              value={selectedDistrict}
              onChange={setSelectedDistrict}
              options={districtOptions}
              placeholder="Todo Chiclayo"
              label="Seleccionar Distrito / Zona"
              icon={<MapPin className="h-4 w-4 text-blue-500" />}
            />
          </div>

          {/* Price / Payment Type selector */}
          <div className="md:col-span-3 relative min-w-0">
            <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5 tracking-wider">Régimen Comercial</label>
            <CustomSelect
              value={selectedPriceType}
              onChange={setSelectedPriceType}
              options={priceTypeOptions}
              placeholder="Todos los pagos"
              label="Seleccionar Régimen Comercial"
              icon={<TagIcon className="h-4 w-4" />}
            />
          </div>

        </div>

        {/* Execute triggers row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-3 border-t border-slate-100">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-center sm:text-left">
            Tablón de anuncios comunitarios libres
          </p>
          <div className="flex items-center justify-center sm:justify-end gap-2 w-full sm:w-auto">
            <button 
              onClick={handleClearFilters}
              className="flex-1 sm:flex-none h-10 px-5 bg-slate-100 hover:bg-slate-200 rounded-full text-xs font-bold text-slate-600 transition active:scale-95 flex items-center justify-center cursor-pointer gap-1.5"
              title="Limpiar todos los filtros"
            >
              <X className="h-3.5 w-3.5" />
              <span>Limpiar</span>
            </button>
            <button 
              onClick={handleApplyFilters}
              className="flex-1 sm:flex-none h-10 px-8 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-widest rounded-full shadow-md shadow-blue-500/10 transition active:scale-95 cursor-pointer"
            >
              Aplicar Filtros
            </button>
          </div>
        </div>

      </div>

      {/* 3. VERTICAL CATEGORIES HORIZONTAL NAVIGATION CONTAINER */}
      <div id="resultados" className="space-y-3 scroll-mt-24">
        <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider">Categorías Destacadas</h4>
        <div className="flex flex-wrap items-center gap-2">
          {categories.map(cat => {
            const isSel = selectedCategory === cat.slug;
            return (
              <button 
                key={cat.id}
                onClick={() => {
                  const targetSlug = isSel ? null : cat.slug;
                  if (onCategoryChange) {
                    onCategoryChange(targetSlug);
                  }
                  applyFiltersToURL({ category: targetSlug, subcategory: null });
                }}
                className={`flex items-center gap-2 px-4.5 py-2.5 rounded-full border font-display text-xs font-extrabold tracking-tight transition duration-200 cursor-pointer ${
                  getCatColorClass(cat.nombre, isSel)
                }`}
              >
                {getCategoryIconSymbol(cat.nombre)}
                <span>{cat.nombre}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Subcategories bar */}
        {selectedCategory && currentCategoryObj && subcategoriesList && subcategoriesList.length > 0 && (
          <div className="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-sm mt-3.5 space-y-3 animate-fadeIn">
            <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider block">
              Explorar Subcategoría de {currentCategoryObj.nombre}:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  applyFiltersToURL({ subcategory: null });
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition border cursor-pointer ${
                  selectedSubcategory === null
                    ? 'bg-blue-600 text-white border-transparent'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Todas las subcategorías
              </button>

              {subcategoriesList.map(subcat => {
                const isSubSel = selectedSubcategory === subcat;
                return (
                  <button
                    key={subcat}
                    onClick={() => {
                      const targetSub = isSubSel ? null : subcat;
                      applyFiltersToURL({ subcategory: targetSub });
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition border cursor-pointer ${
                      isSubSel
                        ? 'bg-blue-600 text-white border-transparent'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {subcat}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4. MAIN SPLIT GRID LISTINGS & ADS LATERALS */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left 3 columns: Classified Listings feed */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
            <h2 className="font-display text-lg font-extrabold tracking-tight text-slate-900">
              Anuncios Activos en Chiclayo
            </h2>
            <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-lg">
              {listings.length} resultados encontrados
            </span>
          </div>

          {loading ? (
            <div className="py-16 text-center space-y-4">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
              <p className="text-xs text-slate-500 font-bold">Actualizando tablón de ofertas...</p>
            </div>
          ) : listings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center bg-white space-y-4">
              <HelpCircle className="mx-auto h-12 w-12 text-slate-300" />
              <div className="max-w-xs mx-auto">
                <h4 className="font-display text-sm font-extrabold text-slate-800">Sin Clasificados Coincidentes</h4>
                <p className="text-xs text-slate-500 mt-1">Ningún anunciante ha publicado ofertas con estos filtros exactos aún. Intenta expandir tu búsqueda o cambiar de categoría.</p>
              </div>
              <button 
                onClick={handleClearFilters}
                className="text-xs font-bold bg-blue-600 text-white rounded-lg px-4 py-2 hover:bg-blue-700"
              >
                Ver Todo lo Disponible
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.map(item => (
                  <ListingCard 
                    key={item.id} 
                    listing={item} 
                    onSelect={onSelectListing} 
                    favorited={favorites.includes(item.id)}
                    onToggleFavorite={onToggleFavorite}
                  />
                ))}
              </div>

              {/* PAGINACIÓN */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 pt-6 border-t border-slate-200/60">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => fetchListings(currentPage - 1)}
                    className="px-4 py-2 border border-slate-200 rounded-full text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                  >
                    Anterior
                  </button>
                  <span className="text-xs font-bold text-slate-600">
                    Página {currentPage} de {totalPages}
                  </span>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => fetchListings(currentPage + 1)}
                    className="px-4 py-2 border border-slate-200 rounded-full text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right 1 column: Promo and ad monetization boxes (Airbnb/Facebook styles) */}
        <div className="space-y-6 sm:grid sm:grid-cols-2 lg:grid-cols-1 gap-6 sm:space-y-0 lg:space-y-6">
          
          {/* LATERAL BANNER AD */}
          {lateralAd && (
            <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white shadow-sm flex flex-col justify-end min-h-[220px]">
              <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-40 transition-transform duration-500 group-hover:scale-105" style={{ backgroundImage: `url(${lateralAd.imageUrl})` }} />
              <div className="relative space-y-2 z-10">
                <span className="text-[9px] uppercase font-black tracking-wider bg-blue-500 text-white px-2 py-0.5 rounded-full inline-block">Anuncio Local Destacado</span>
                <h4 className="font-display text-sm font-extrabold leading-tight">
                  {lateralAd.titulo}
                </h4>
                <p className="text-[10px] text-slate-300">Potencia la captación de prospectos para tu negocio.</p>
              </div>
            </div>
          )}

          {/* CITY WELCOME AND PROSPERITY DETAILS */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5 text-slate-800/90 space-y-3.5 shadow-sm">
            <span className="rounded-full bg-blue-500 px-2.5 py-0.5 text-[9px] font-extrabold tracking-wider text-white uppercase">Nuestra Región</span>
            <div>
              <h4 className="font-display text-xs font-black tracking-tight uppercase leading-none">Chiclayo es Progreso</h4>
              <p className="text-[10px] leading-relaxed text-slate-500 mt-1">
                La capital de la amistad y corazón de Lambayeque. SoyDeCix conecta de manera directa a arrendatarios, trabajadores independientes y empresas locales de forma 100% libre de comisiones.
              </p>
            </div>
            <div className="text-[9.5px] text-slate-600 font-bold space-y-1 bg-white/75 p-3 rounded-xl border border-slate-100">
              <p className="flex items-center gap-1.5 text-blue-600">🏛 Lambayeque • Chiclayo • Pimentel</p>
              <p className="flex items-center gap-1.5 text-orange-600">⚡ Publicaciones directas y seguras</p>
            </div>
          </div>

          {/* METRIC FACT COUNTER */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-800 space-y-2 shadow-sm text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Estadísticas de Tráfico</span>
            <span className="text-3xl font-display font-black text-slate-900 tracking-tighter block leading-none">
              +15,400
            </span>
            <span className="text-[10px] text-slate-500 font-semibold block leading-tight">Visitas mensuales registradas en Chiclayo</span>
          </div>

        </div>

      </div>

    </div>
  );
}
