import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../store/authStore';
import { Publicacion, Categoria, Distrito, Plan } from '../types';
import ListingCard from '../components/ListingCard';
import ConfirmModal from '../components/ConfirmModal';
import CustomSelect from '../components/CustomSelect';
import { 
  Building2, 
  LayoutDashboard, 
  PlusCircle, 
  Heart, 
  User, 
  Settings, 
  LogOut, 
  Clock, 
  Eye, 
  MessageCircle, 
  Sparkles, 
  Trash2, 
  Play, 
  Pause, 
  RefreshCw, 
  Edit3, 
  Check, 
  MapPin, 
  AlertCircle,
  Tag,
  Bed,
  Bath,
  Maximize2,
  Car,
  Dog,
  ShoppingBag
} from 'lucide-react';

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

interface UserDashboardProps {
  onSelectListing: (id: string) => void;
  favorites: string[];
  onToggleFavorite: (id: string, e: any) => void;
  showToast?: (type: 'success' | 'info' | 'error' | 'delete' | 'edit', title: string, message: string) => void;
}

type TabType = 'my-listings' | 'create-listing' | 'favorites' | 'profile' | 'my-sales';

export default function UserDashboard({ onSelectListing, favorites, onToggleFavorite, showToast }: UserDashboardProps) {
  const { user, token, updateUser, logout } = useAuth();
  const [searchParams] = useSearchParams();

  // Selected tab
  const [activeTab, setActiveTab] = useState<TabType>('my-listings');

  // Master lists
  const [myListings, setMyListings] = useState<Publicacion[]>([]);
  const [favListings, setFavListings] = useState<Publicacion[]>([]);
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [districts, setDistricts] = useState<Distrito[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  // Profile fields state
  const [nombre, setNombre] = useState(user?.nombre || '');
  const [apellidos, setApellidos] = useState(user?.apellidos || '');
  const [telefono, setTelefono] = useState(user?.telefono || '');
  const [whatsapp, setWhatsapp] = useState(user?.whatsapp || '');
  const [distritoId, setDistritoId] = useState(user?.distrito?.id || '');
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Create Listing fields state
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [tipoPrecio, setTipoPrecio] = useState('FIJO');
  const [waContacto, setWaContacto] = useState(user?.whatsapp || '');
  const [direccion, setDireccion] = useState('');
  const [catSel, setCatSel] = useState('');
  const [subcategoria, setSubcategoria] = useState('');
  const [distSel, setDistSel] = useState(user?.distrito?.id || '');
  const [planSel, setPlanSel] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [createSuccess, setCreateSuccess] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [platformSettings, setPlatformSettings] = useState<any>(null);

  // Sales specific fields state
  const [estadoProducto, setEstadoProducto] = useState('');
  const [medidas, setMedidas] = useState('');
  const [caracteristicas, setCaracteristicas] = useState('');

  // Rental specific specs state
  const [dormitorios, setDormitorios] = useState('');
  const [banos, setBanos] = useState('');
  const [amoblado, setAmoblado] = useState(false);
  const [mascotas, setMascotas] = useState(false);
  const [cochera, setCochera] = useState(false);
  const [areaMetros, setAreaMetros] = useState('');

  // Edit listing state
  const [editingId, setEditingId] = useState<string | null>(null);

  // Confirm delete modal states
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [listingToDelete, setListingToDelete] = useState<string | null>(null);

  // Load user specific lists and dynamic assets on focus
  const loadDashboardData = async () => {
    if (!token || !user) return;
    try {
      setLoading(true);
      
      // Load user publications (mine mode)
      const listRes = await fetch(`/api/listings?mine=true&userId=${user.id}`);
      if (listRes.ok) {
        const listData = await listRes.json();
        setMyListings(listData.listings || listData);
      }

      // Load favorites
      const favRes = await fetch('/api/favorites', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (favRes.ok) {
        const favData = await favRes.json();
        setFavListings(favData);
      }

      // Load categories
      const catRes = await fetch('/api/categories');
      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData);
        
        // Read search parameter 'category'
        const categoryParam = searchParams.get('category');
        let selectedCatId = catData.length > 0 ? catData[0].id : '';
        
        if (categoryParam) {
          const found = catData.find(
            (c: any) => c.nombre.toUpperCase() === categoryParam.toUpperCase() || c.slug === categoryParam.toLowerCase()
          );
          if (found) {
            selectedCatId = found.id;
          }
        }
        setCatSel(selectedCatId);
      }

      // Load districts
      const locRes = await fetch('/api/locations');
      if (locRes.ok) {
        const locs = await locRes.json();
        if (locs.length > 0 && locs[0].distritos) {
          setDistricts(locs[0].distritos);
        }
      }

      // Load plans
      const planRes = await fetch('/api/plans');
      if (planRes.ok) {
        const plansData = await planRes.json();
        setPlans(plansData);
        if (plansData.length > 0) setPlanSel(plansData[0].id);
      }

      // Load platform settings
      const settingsRes = await fetch('/api/settings');
      if (settingsRes.ok) {
        const sData = await settingsRes.json();
        setPlatformSettings(sData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [token, user]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'create-listing') {
      setActiveTab('create-listing');
    } else if (tabParam === 'my-listings') {
      setActiveTab('my-listings');
    } else if (tabParam === 'favorites') {
      setActiveTab('favorites');
    } else if (tabParam === 'profile') {
      setActiveTab('profile');
    }
  }, [searchParams]);

  const [secondaryImages, setSecondaryImages] = useState<string[]>([]);

  const normalListings = myListings.filter(lst => lst.categoria?.nombre?.toUpperCase() !== 'VENTAS' && lst.categoria?.slug !== 'ventas');
  const salesListings = myListings.filter(lst => lst.categoria?.nombre?.toUpperCase() === 'VENTAS' || lst.categoria?.slug === 'ventas');

  // Handle Create or Edit Listing action
  const handleCreateListing = async (e: any) => {
    e.preventDefault();
    setCreateError(null);
    setCreateSuccess(false);

    try {
      const selectedCategory = categories.find(c => c.id === catSel);
      const isAlquileres = selectedCategory?.nombre?.toUpperCase() === 'ALQUILERES';
      const isVentas = selectedCategory?.nombre?.toUpperCase() === 'VENTAS' || selectedCategory?.slug === 'ventas';

      const payload = {
        titulo,
        descripcion,
        precio: precio ? parseFloat(precio) : null,
        tipoPrecio,
        whatsapp: waContacto,
        direccion,
        categoriaId: catSel,
        subcategoria: subcategoria || undefined,
        distritoId: distSel,
        planId: planSel || undefined,
        imageUrl: imageUrl || undefined,
        secondaryImages: secondaryImages.filter(Boolean),
        // Rental specific properties (only send if category is Alquileres)
        dormitorios: isAlquileres && dormitorios ? parseInt(dormitorios) : null,
        banos: isAlquileres && banos ? parseInt(banos) : null,
        amoblado: isAlquileres ? amoblado : false,
        mascotas: isAlquileres ? mascotas : false,
        cochera: isAlquileres ? cochera : false,
        areaMetros: isAlquileres && areaMetros ? parseFloat(areaMetros) : null,
        // Sales specific properties (only send if category is Ventas)
        estadoProducto: isVentas && estadoProducto ? estadoProducto : null,
        medidas: isVentas && medidas ? medidas : null,
        caracteristicas: isVentas && caracteristicas ? caracteristicas : null,
      };

      const url = editingId ? `/api/listings/${editingId}` : '/api/listings';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.errors) {
          const fieldErrors = Object.entries(data.errors)
            .map(([field, msgs]: any) => `${field.toUpperCase()}: ${msgs.join(', ')}`)
            .join(' | ');
          throw new Error(fieldErrors || 'Faltan campos obligatorios para guardar el anuncio.');
        }
        throw new Error(data.error || 'Error al guardar la publicación.');
      }

      setCreateSuccess(true);
      
      if (showToast) {
        showToast(
          editingId ? 'edit' : 'success',
          editingId ? '¡Anuncio Modificado!' : '¡Anuncio Creado!',
          editingId 
            ? 'Tu clasificado se ha actualizado con éxito y está bajo aprobación.' 
            : 'Tu clasificado se ha publicado y estará activo próximamente.'
        );
      }
      
      // Reset form variables
      setTitulo('');
      setDescripcion('');
      setPrecio('');
      setImageUrl('');
      setSubcategoria('');
      setSecondaryImages([]);
      setEditingId(null);

      // Reset rental specs
      setDormitorios('');
      setBanos('');
      setAmoblado(false);
      setMascotas(false);
      setCochera(false);
      setAreaMetros('');

      // Reset sales specs
      setEstadoProducto('');
      setMedidas('');
      setCaracteristicas('');
      
      // Reload lists
      loadDashboardData();
    } catch (err: any) {
      setCreateError(err.message || 'Error al guardar anuncio.');
      if (showToast) {
        showToast('error', 'Error al publicar', err.message || 'Verifica los campos obligatorios.');
      }
    }
  };

  const handleStartEdit = (lst: any) => {
    setEditingId(lst.id);
    setTitulo(lst.titulo);
    setDescripcion(lst.descripcion);
    setPrecio(lst.precio !== null ? String(lst.precio) : '');
    setTipoPrecio(lst.tipoPrecio);
    setWaContacto(lst.whatsapp ? lst.whatsapp.replace('51', '') : '');
    setDireccion(lst.direccion || '');
    setCatSel(lst.categoriaId);
    setSubcategoria(lst.subcategoria || '');
    setDistSel(lst.distritoId);
    setPlanSel(lst.planId || '');
    
    // Set rental specs
    setDormitorios(lst.dormitorios !== undefined && lst.dormitorios !== null ? String(lst.dormitorios) : '');
    setBanos(lst.banos !== undefined && lst.banos !== null ? String(lst.banos) : '');
    setAmoblado(!!lst.amoblado);
    setMascotas(!!lst.mascotas);
    setCochera(!!lst.cochera);
    setAreaMetros(lst.areaMetros !== undefined && lst.areaMetros !== null ? String(lst.areaMetros) : '');

    // Set sales specs
    setEstadoProducto(lst.estadoProducto || '');
    setMedidas(lst.medidas || '');
    setCaracteristicas(lst.caracteristicas || '');

    // Set images
    const principal = lst.imagenes?.find((img: any) => img.isPrincipal)?.url || '';
    setImageUrl(principal);
    
    const secondaries = lst.imagenes?.filter((img: any) => !img.isPrincipal).map((img: any) => img.url) || [];
    setSecondaryImages(secondaries);
    
    setCreateSuccess(false);
    setCreateError(null);
    setActiveTab('create-listing');
  };

  const handleCancelEdit = () => {
    const isVentas = categories.find(c => c.id === catSel)?.nombre?.toUpperCase() === 'VENTAS';

    setEditingId(null);
    setTitulo('');
    setDescripcion('');
    setPrecio('');
    setTipoPrecio('FIJO');
    setWaContacto(user?.whatsapp || '');
    setDireccion('');
    setSubcategoria('');
    setImageUrl('');
    setSecondaryImages([]);
    setCreateError(null);

    // Reset rental specs
    setDormitorios('');
    setBanos('');
    setAmoblado(false);
    setMascotas(false);
    setCochera(false);
    setAreaMetros('');

    // Reset sales specs
    setEstadoProducto('');
    setMedidas('');
    setCaracteristicas('');

    setActiveTab(isVentas ? 'my-sales' : 'my-listings');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, isSecondary: boolean, index?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const base64 = reader.result;
        if (isSecondary) {
          setSecondaryImages(prev => {
            const copy = [...prev];
            if (index !== undefined) {
              copy[index] = base64;
            } else if (copy.length < 3) {
              copy.push(base64);
            }
            return copy;
          });
        } else {
          setImageUrl(base64);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  // Toggle Pause/Play status
  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'PAUSADA' ? 'APROBADA' : 'PAUSADA';
    try {
      const res = await fetch(`/api/listings/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ estado: nextStatus })
      });
      if (res.ok) {
        loadDashboardData();
      }
    } catch (err) {
      alert('Error al alterar estado del anuncio.');
    }
  };

  // Renew classified
  const handleRenewListing = async (id: string) => {
    try {
      const res = await fetch(`/api/listings/${id}/renew`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        alert('¡Anuncio renovado con éxito! Se ha actualizado su fecha de publicación para re-posicionarlo arriba en las búsquedas.');
        loadDashboardData();
      }
    } catch (err) {
      alert('Error en renovación.');
    }
  };

  // Trigger delete modal
  const handleDeleteListing = (id: string) => {
    setListingToDelete(id);
    setConfirmOpen(true);
  };

  const executeDeleteListing = async () => {
    if (!listingToDelete) return;
    try {
      const res = await fetch(`/api/listings/${listingToDelete}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        if (showToast) {
          showToast('delete', '¡Anuncio Eliminado!', 'El clasificado ha sido retirado definitivamente.');
        }
        loadDashboardData();
      }
    } catch (err) {
      alert('Error al eliminar anuncio.');
    } finally {
      setConfirmOpen(false);
      setListingToDelete(null);
    }
  };

  // Profile save
  const handleSaveProfile = async (e: any) => {
    e.preventDefault();
    setProfileSuccess(false);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ nombre, apellidos, telefono, whatsapp, distritoId })
      });
      if (!res.ok) throw new Error('Error al actualizar datos.');
      const data = await res.json();
      updateUser(data.user);
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Save new password
  const handleChangePassword = async (e: any) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al cambiar contraseña.');

      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      setPasswordError(err.message);
    }
  };

  // Image preloader options
  const handlePreloadImage = (catName: string) => {
    let url = '';
    switch (catName) {
      case 'EMPLEOS':
        url = 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80';
        break;
      case 'ALQUILERES':
        url = 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80';
        break;
      case 'NEGOCIOS':
        url = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80';
        break;
      case 'SERVICIOS':
        url = 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80';
        break;
      case 'EVENTOS':
        url = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80';
        break;
      case 'PROMOCIONES':
        url = 'https://images.unsplash.com/photo-1441984969893-c53e1796834b?auto=format&fit=crop&w=600&q=80';
        break;
      default:
        url = 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=600&q=80';
    }
    setImageUrl(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pb-16">
      
      {/* 1. SIDE NAVIGATION DASHBOARD RAIL */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
            <div className="h-10 w-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              {user?.nombre.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-800 leading-tight truncate">
                {user?.nombre} {user?.apellidos}
              </h3>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5">
                Rol: {user?.role}
              </span>
            </div>
          </div>

          <nav className="flex flex-row overflow-x-auto scrollbar-none whitespace-nowrap lg:flex-col gap-1.5 pb-2 lg:pb-0 max-w-full">
            <button 
              onClick={() => setActiveTab('my-listings')}
              className={`flex items-center gap-2.5 px-4.5 py-2.5 rounded-xl font-display text-xs font-extrabold transition text-left cursor-pointer shrink-0 ${
                activeTab === 'my-listings' 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <LayoutDashboard className="h-4.5 w-4.5" />
              Mis Anuncios Activos
            </button>

            <button 
              onClick={() => setActiveTab('my-sales')}
              className={`flex items-center gap-2.5 px-4.5 py-2.5 rounded-xl font-display text-xs font-extrabold transition text-left cursor-pointer shrink-0 ${
                activeTab === 'my-sales' 
                  ? 'bg-violet-50 text-violet-700 shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              Mis Ventas (Marketplace)
            </button>

            <button 
              onClick={() => setActiveTab('create-listing')}
              className={`flex items-center gap-2.5 px-4.5 py-2.5 rounded-xl font-display text-xs font-extrabold transition text-left cursor-pointer shrink-0 ${
                activeTab === 'create-listing' 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <PlusCircle className="h-4.5 w-4.5" />
              Publicar Nuevo Anuncio
            </button>

            <button 
              onClick={() => setActiveTab('favorites')}
              className={`flex items-center gap-2.5 px-4.5 py-2.5 rounded-xl font-display text-xs font-extrabold transition text-left cursor-pointer shrink-0 ${
                activeTab === 'favorites' 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Heart className="h-4.5 w-4.5" />
              Favoritos Guardados
            </button>

            <button 
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2.5 px-4.5 py-2.5 rounded-xl font-display text-xs font-extrabold transition text-left cursor-pointer shrink-0 ${
                activeTab === 'profile' 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Settings className="h-4.5 w-4.5" />
              Configurar Perfil
            </button>
          </nav>
        </div>
      </div>

      {/* 2. CORE DOCK VIEW FOR SELECTED TABS */}
      <div className="lg:col-span-3">
        
        {/* TAB 1: LIST MY CLASSIFIEDS */}
        {activeTab === 'my-listings' && (
          <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <h2 className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                  Mis Clasificados Publicados ({normalListings.length})
                </h2>
                <button 
                  onClick={() => setActiveTab('create-listing')}
                  className="flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl border border-transparent shadow shadow-blue-500/10 transition active:scale-95"
                >
                  <PlusCircle className="h-3.5 w-3.5" /> Publicar Otro Anuncio
                </button>
              </div>

              {loading ? (
                <div className="text-center py-12">
                  <p className="text-xs text-slate-400 font-bold">Consultando la base de datos de SoyDeCix...</p>
                </div>
              ) : normalListings.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center space-y-4">
                  <LayoutDashboard className="mx-auto h-12 w-12 text-slate-300" />
                  <div className="max-w-xs mx-auto">
                    <h4 className="font-display text-sm font-extrabold text-slate-800">Ningún clasificado activo</h4>
                    <p className="text-xs text-slate-500 mt-1">Sube tu primer aviso de empleo, alquiler o negocio chiclayano para recibir prospectos por WhatsApp.</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('create-listing')}
                    className="text-xs font-bold bg-blue-600 text-white rounded-lg px-4 py-2"
                  >
                    Subir Mi Primer Clasificado
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence mode="popLayout">
                    {normalListings.map(lst => {
                      const hasImage = lst.imagenes && lst.imagenes.length > 0;
                      const itemImg = hasImage ? lst.imagenes![0].url : 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=600&q=80';
                      
                      return (
                        <motion.div 
                          key={lst.id}
                          layout
                        initial={{ opacity: 0, scale: 0.95, y: 15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -15 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-sm hover:border-slate-300 transition w-full min-w-0"
                      >
                        <div className="flex flex-row items-start gap-3 sm:gap-4 min-w-0 flex-1 w-full">
                          <img 
                            src={itemImg} 
                            alt={lst.titulo} 
                            referrerPolicy="no-referrer"
                            className="w-20 h-20 sm:w-24 sm:h-16 rounded-xl object-cover bg-slate-50 border border-slate-100 shrink-0" 
                          />
                          <div className="min-w-0 flex-1 w-full">
                            {/* Badges row */}
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="bg-slate-100 text-slate-600 font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase leading-none">
                                {lst.categoria?.nombre || 'General'}
                              </span>
                              
                              {/* Color coded listing status */}
                              <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase leading-none ${
                                lst.estado === 'APROBADA' ? 'bg-emerald-100 text-emerald-800' :
                                lst.estado === 'PENDIENTE' ? 'bg-amber-100 text-amber-800 animate-pulse' :
                                lst.estado === 'PAUSADA' ? 'bg-slate-100 text-slate-600' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {lst.estado === 'APROBADA' ? 'APROBADA (En línea)' : lst.estado}
                              </span>

                              {lst.destacada && (
                                <span className="bg-amber-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase leading-none flex items-center gap-0.5">
                                  <Sparkles className="h-2.5 w-2.5" /> DESTACADO
                                </span>
                              )}
                            </div>

                            <h3 
                              onClick={() => onSelectListing(lst.id)}
                              className="font-display font-bold text-slate-800 text-sm mt-1.5 hover:text-blue-600 transition line-clamp-2 break-words cursor-pointer"
                            >
                              {lst.titulo}
                            </h3>

                            {/* Metric stats counters */}
                            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[10px] text-slate-500 mt-2 font-semibold w-full">
                              <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5 text-blue-500" /> {lst.estadisticas && lst.estadisticas[0] ? lst.estadisticas[0].vistas : 0} vistas</span>
                              <span className="flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5 text-emerald-500" /> {lst.estadisticas && lst.estadisticas[0] ? lst.estadisticas[0].clicksWhatsapp : 0} clics WhatsApp</span>
                              <span>S/. {lst.precio || 'Consultar'}</span>
                            </div>
                          </div>
                        </div>

                        {/* Controls dock */}
                        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end border-t border-slate-100 sm:border-t-0 pt-3 sm:pt-0 shrink-0">
                          
                          {/* Play/Pause state switch */}
                          <button 
                            onClick={() => handleToggleStatus(lst.id, lst.estado)}
                            className="h-8 w-8 rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-center transition text-slate-600 cursor-pointer"
                            title={lst.estado === 'PAUSADA' ? 'Activar Anuncio' : 'Pausar Anuncio'}
                          >
                            {lst.estado === 'PAUSADA' ? <Play className="h-3.5 w-3.5 text-emerald-600" /> : <Pause className="h-3.5 w-3.5 text-slate-600" />}
                          </button>

                          {/* Renew date tracker */}
                          <button 
                            onClick={() => handleRenewListing(lst.id)}
                            className="h-8 w-8 rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-center transition text-slate-600 cursor-pointer"
                            title="Renovar Anuncio (Repocisionar arriba)"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>

                          {/* Edit listing trigger */}
                          <button 
                            onClick={() => handleStartEdit(lst)}
                            className="h-8 w-8 rounded-lg border border-indigo-200 bg-indigo-50/40 text-indigo-700 hover:bg-indigo-50 flex items-center justify-center transition cursor-pointer"
                            title="Editar Anuncio (Modificar campos o imágenes)"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>

                          {/* Delete warning */}
                          <button 
                            onClick={() => handleDeleteListing(lst.id)}
                            className="h-8 w-8 rounded-lg border border-slate-200 hover:bg-red-50 hover:text-red-600 flex items-center justify-center transition text-slate-500 cursor-pointer"
                            title="Eliminar Anuncio definitivamente"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>

                        </div>

                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CREATE CLASSIFIED AD FORM */}
        {activeTab === 'create-listing' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6"
          >
            <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                  {editingId ? 'Editar mi clasificado comercial' : 'Publicar un clasificado comercial'}
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {editingId 
                    ? 'Modifica los campos o sube nuevas imágenes usando nuestro selector.' 
                    : 'Sube tu aviso. Iniciará en estado pendiente de aprobación por nuestro equipo de moderadores chiclayanos.'}
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-250 bg-slate-50 text-slate-600 hover:bg-slate-100 text-xs font-bold transition cursor-pointer active:scale-95"
                >
                  Cancelar Edición
                </button>
              )}
            </div>

            {createSuccess && (
              <div className="bg-emerald-100 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs font-semibold space-y-3">
                <div className="flex items-center gap-2">
                  <Check className="h-4.5 w-4.5 bg-emerald-600 text-white rounded-full p-0.5 shrink-0" />
                  <span>¡Clasificado subido e ingresado a revisión correctamente!</span>
                </div>
                <p className="font-sans font-normal leading-relaxed text-slate-600">Nuestro equipo auditará los links de contacto por WhatsApp, la legitimidad de las fotos ingresadas y su contenido en un plazo máximo de 15 minutos para habilitarlo públicamente.</p>
                <button 
                  onClick={() => { setCreateSuccess(false); setActiveTab('my-listings'); }}
                  className="text-blue-600 hover:underline font-bold block"
                >
                  Monitorear Mis Anuncios
                </button>
              </div>
            )}

            {createError && (
              <div className="bg-red-50 border border-red-100 text-red-700 p-3 rounded-xl text-xs font-semibold flex items-start gap-2 animate-shake">
                <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            {!createSuccess && (
              <form onSubmit={handleCreateListing} className="space-y-4">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Título */}
                  <div className="col-span-1 sm:col-span-2">
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Título del Anuncio (Corto y descriptivo)</label>
                    <input 
                      type="text"
                      required
                      placeholder="Ejemplo: Se Alquila Habitación Amoblada Pimentel con Vista al Mar"
                      value={titulo}
                      onChange={(e) => setTitulo(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Categoria */}
                  <div className="min-w-0">
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Categoría del Clasificado</label>
                    <CustomSelect
                      value={catSel}
                      onChange={(val) => {
                        setCatSel(val);
                        setSubcategoria('');
                      }}
                      options={categories.map(c => ({ value: c.id, label: c.nombre }))}
                      placeholder="Seleccionar categoría..."
                      label="Categoría"
                      icon={<Tag className="h-4 w-4" />}
                    />
                  </div>

                  {/* Dynamic Subcategorías */}
                  <div className="min-w-0">
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Subcategoría (Opcional)</label>
                    {(() => {
                      const selectedCategory = categories.find(c => c.id === catSel);
                      const isVentas = selectedCategory?.nombre?.toUpperCase() === 'VENTAS' || selectedCategory?.slug === 'ventas';
                      
                      if (isVentas) {
                        return (
                          <CustomSelect
                            value={subcategoria}
                            onChange={(val) => setSubcategoria(val)}
                            options={[
                              { value: '', label: 'Seleccionar una subcategoría...' },
                              ...SUBCATEGORIAS_VENTAS.map(s => ({
                                value: s.value,
                                label: `${s.emoji} ${s.value}`
                              }))
                            ]}
                            placeholder="Seleccionar subcategoría..."
                            label="Subcategoría"
                          />
                        );
                      }

                      return selectedCategory && 
                       platformSettings?.categoryHeaders?.[selectedCategory.nombre.toUpperCase()]?.subcategories?.length > 0 ? (
                        <CustomSelect
                          value={subcategoria}
                          onChange={(val) => setSubcategoria(val)}
                          options={[
                            { value: '', label: 'Seleccionar una subcategoría...' },
                            ...platformSettings.categoryHeaders[selectedCategory.nombre.toUpperCase()].subcategories.map((sub: string) => ({
                              value: sub,
                              label: sub
                            }))
                          ]}
                          placeholder="Seleccionar subcategoría..."
                          label="Subcategoría"
                        />
                      ) : (
                        <div className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-400">
                          No hay subcategorías predefinidas
                        </div>
                      );
                    })()}
                  </div>

                  {/* Distrito */}
                  <div className="min-w-0">
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Distrito de Ubicación</label>
                    <CustomSelect
                      value={distSel}
                      onChange={(val) => setDistSel(val)}
                      options={districts.map(d => ({ value: d.id, label: d.nombre }))}
                      placeholder="Seleccionar distrito..."
                      label="Distrito"
                      icon={<MapPin className="h-4 w-4" />}
                    />
                  </div>

                  {/* Precio */}
                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Precio en Soles (Opcional)</label>
                    <input 
                      type="number"
                      placeholder="Ej. S/ 850 (Deje vacío si desea negociar)"
                      value={precio}
                      onChange={(e) => setPrecio(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Tipo de Precio */}
                  <div className="min-w-0">
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Tipo de cobro</label>
                    <CustomSelect
                      value={tipoPrecio}
                      onChange={(val) => setTipoPrecio(val)}
                      options={[
                        { value: 'FIJO', label: 'Fijo' },
                        { value: 'NEGOCIABLE', label: 'Negociable' },
                        { value: 'GRATIS', label: 'Gratis' },
                        { value: 'MENSUAL', label: 'Mensualidad (Alquileres)' },
                        { value: 'POR_HORA', label: 'Por hora (Técnicos)' },
                      ]}
                      placeholder="Tipo de cobro..."
                      label="Tipo de Cobro"
                    />
                  </div>

                  {/* Contact WhatsApp */}
                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Celular / WhatsApp de contacto directo</label>
                    <input 
                      type="text"
                      required
                      placeholder="Ej. 955443322"
                      value={waContacto}
                      onChange={(e) => setWaContacto(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Dirección / Referencia */}
                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Dirección / Referencia (Opcional)</label>
                    <input 
                      type="text"
                      placeholder="Ej. Frente al Parque Principal, Av. Balta 100"
                      value={direccion}
                      onChange={(e) => setDireccion(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* ESPECIFICACIONES DE ALQUILER */}
                  {categories.find(c => c.id === catSel)?.nombre?.toUpperCase() === 'ALQUILERES' && (
                    <div className="col-span-1 sm:col-span-2 border-t border-slate-100 pt-5 mt-3 space-y-4 bg-blue-50/20 rounded-2xl p-4 border border-blue-100/50">
                      <div className="flex items-center gap-2 border-b border-blue-100 pb-2">
                        <Building2 className="h-4.5 w-4.5 text-blue-600" />
                        <h3 className="text-xs font-black uppercase text-blue-800 tracking-wide">Especificaciones del Alquiler (Muy recomendado)</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Dormitorios */}
                        <div>
                          <label className="block text-[10px] uppercase font-extrabold text-slate-500 mb-2.5 flex items-center gap-1">
                            <Bed className="h-3.5 w-3.5 text-slate-400" />
                            Dormitorios / Habitaciones
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {['1', '2', '3', '4', '5'].map((num) => {
                              const active = dormitorios === num;
                              return (
                                <button
                                  type="button"
                                  key={num}
                                  onClick={() => setDormitorios(num)}
                                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                                    active 
                                      ? 'bg-blue-600 border-blue-600 text-white shadow-sm scale-102' 
                                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-350'
                                  }`}
                                >
                                  {num === '5' ? '5+' : num}
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              onClick={() => setDormitorios('')}
                              className={`px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                dormitorios === '' 
                                  ? 'bg-slate-100 border-slate-200 text-slate-500' 
                                  : 'bg-white border-slate-200 text-slate-400 hover:border-slate-350'
                              }`}
                            >
                              Ninguno
                            </button>
                          </div>
                        </div>

                        {/* Baños */}
                        <div>
                          <label className="block text-[10px] uppercase font-extrabold text-slate-500 mb-2.5 flex items-center gap-1">
                            <Bath className="h-3.5 w-3.5 text-slate-400" />
                            Baños disponibles
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {['1', '2', '3', '4'].map((num) => {
                              const active = banos === num;
                              return (
                                <button
                                  type="button"
                                  key={num}
                                  onClick={() => setBanos(num)}
                                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                                    active 
                                      ? 'bg-blue-600 border-blue-600 text-white shadow-sm scale-102' 
                                      : 'bg-white border-slate-205 text-slate-700 hover:border-slate-350'
                                  }`}
                                >
                                  {num === '4' ? '4+' : num}
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              onClick={() => setBanos('')}
                              className={`px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                banos === '' 
                                  ? 'bg-slate-100 border-slate-200 text-slate-500' 
                                  : 'bg-white border-slate-205 text-slate-400 hover:border-slate-350'
                              }`}
                            >
                              Ninguno
                            </button>
                          </div>
                        </div>

                        {/* Area Metros */}
                        <div>
                          <label className="block text-[10px] uppercase font-extrabold text-slate-500 mb-1 flex items-center gap-1">
                            <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
                            Área construida / útil (m²)
                          </label>
                          <div className="relative">
                            <input
                              type="number"
                              placeholder="Ej. 120"
                              value={areaMetros}
                              onChange={(e) => setAreaMetros(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-xl pl-4 pr-12 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-[11px] font-black pointer-events-none">
                              m²
                            </span>
                          </div>
                        </div>

                        {/* Comodidades */}
                        <div className="flex flex-wrap gap-3 items-end h-full pt-1.5 md:pt-0">
                          {/* Amoblado */}
                          <label className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border cursor-pointer select-none transition-all ${
                            amoblado 
                              ? 'bg-blue-50 border-blue-300 text-blue-800' 
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}>
                            <input 
                              type="checkbox"
                              checked={amoblado}
                              onChange={(e) => setAmoblado(e.target.checked)}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                            />
                            <span className="text-xs font-bold text-slate-700">Amoblado</span>
                          </label>

                          {/* Mascotas */}
                          <label className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border cursor-pointer select-none transition-all ${
                            mascotas 
                              ? 'bg-blue-50 border-blue-300 text-blue-800' 
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}>
                            <input 
                              type="checkbox"
                              checked={mascotas}
                              onChange={(e) => setMascotas(e.target.checked)}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                            />
                            <Dog className="h-3.5 w-3.5 text-slate-500" />
                            <span className="text-xs font-bold text-slate-700">Acepta Mascotas</span>
                          </label>

                          {/* Cochera */}
                          <label className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border cursor-pointer select-none transition-all ${
                            cochera 
                              ? 'bg-blue-50 border-blue-300 text-blue-800' 
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}>
                            <input 
                              type="checkbox"
                              checked={cochera}
                              onChange={(e) => setCochera(e.target.checked)}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                            />
                            <Car className="h-3.5 w-3.5 text-slate-500" />
                            <span className="text-xs font-bold text-slate-700">Cochera</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ESPECIFICACIONES DE VENTAS */}
                  {(() => {
                    const selectedCategory = categories.find(c => c.id === catSel);
                    const isVentas = selectedCategory?.nombre?.toUpperCase() === 'VENTAS' || selectedCategory?.slug === 'ventas';
                    if (!isVentas) return null;
                    return (
                      <div className="col-span-1 sm:col-span-2 border-t border-slate-100 pt-5 mt-3 space-y-4 bg-violet-50/20 rounded-2xl p-4 border border-violet-100/50">
                        <div className="flex items-center gap-2 border-b border-violet-100 pb-2">
                          <ShoppingBag className="h-4.5 w-4.5 text-violet-650" />
                          <h3 className="text-xs font-black uppercase text-violet-850 tracking-wide">Detalles del Artículo (Muy recomendado)</h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Estado del producto */}
                          <div className="col-span-1 md:col-span-2">
                            <label className="block text-[10px] uppercase font-extrabold text-slate-500 mb-2">Estado del artículo</label>
                            <div className="flex flex-wrap gap-2">
                              {[
                                { value: 'NUEVO', label: '✨ Nuevo' },
                                { value: 'COMO_NUEVO', label: '⭐ Como nuevo' },
                                { value: 'BUEN_ESTADO', label: '👍 Buen estado' },
                                { value: 'REGULAR', label: '🔄 Regular' },
                                { value: 'PARA_REPARAR', label: '🔧 Para reparar' },
                              ].map(opt => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => setEstadoProducto(prev => prev === opt.value ? '' : opt.value)}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                    estadoProducto === opt.value
                                      ? 'bg-violet-600 border-violet-600 text-white shadow-sm scale-102'
                                      : 'bg-white border-slate-200 text-slate-700 hover:border-violet-300'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Medidas */}
                          <div>
                            <label className="block text-[10px] uppercase font-extrabold text-slate-500 mb-1">Medidas (Opcional)</label>
                            <input
                              type="text"
                              placeholder="Ej. 1.80m x 0.90m"
                              value={medidas}
                              onChange={(e) => setMedidas(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-violet-500"
                            />
                          </div>

                          {/* Características */}
                          <div>
                            <label className="block text-[10px] uppercase font-extrabold text-slate-500 mb-1">Características (Separadas por comas)</label>
                            <input
                              type="text"
                              placeholder="Ej. 3 puertas, espejo incluido, color madera"
                              value={caracteristicas}
                              onChange={(e) => setCaracteristicas(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-violet-500"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Imagen Principal del Anuncio con Selector de Archivos y Enlace URL como respaldo */}
                  <div className="col-span-1 sm:col-span-2 space-y-3">
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400">
                      Imagen Principal del Clasificado
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* File Selector Drag-And-Drop Lookalike Zone */}
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-center items-center text-center relative group min-h-[140px]">
                        <span className="text-xs font-bold text-slate-700 mb-1">Subir imagen desde mi dispositivo</span>
                        <p className="text-[10px] text-slate-400 font-medium mb-3">Soporta PNG, JPEG, GIF o WebP.</p>
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={(e) => handleFileSelect(e, false)}
                          className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-150 cursor-pointer"
                        />
                      </div>

                      {/* Manual URL Input Alternate Fallback */}
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3">
                        <div>
                          <span className="text-xs font-bold text-slate-700">Pegar enlace URL alternativo</span>
                          <p className="text-[10px] text-slate-400 font-medium mt-0.5">Si la imagen está alojada en la web, copie y pegue su URL aquí:</p>
                        </div>
                        <div className="flex gap-2">
                          <input 
                            type="url"
                            placeholder="https://images.unsplash.com/.../imagen.jpg"
                            value={imageUrl.startsWith('data:') ? '' : imageUrl}
                            onChange={(e) => setImageUrl(e.target.value)}
                            className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-blue-500"
                          />
                          <button 
                            type="button"
                            onClick={() => {
                              const catName = categories.find(c => c.id === catSel)?.nombre || '';
                              handlePreloadImage(catName);
                            }}
                            className="px-3 bg-white hover:bg-slate-100 text-slate-600 rounded-xl text-[10px] font-bold border border-slate-200 whitespace-nowrap active:scale-95 transition"
                            title="Generar imagen aleatoria basada en la categoría"
                          >
                            Muestra
                          </button>
                        </div>
                      </div>
                    </div>

                    {imageUrl && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-3">
                        <img 
                          src={imageUrl} 
                          alt="Previsualización Principal" 
                          referrerPolicy="no-referrer"
                          className="h-14 w-20 object-cover rounded-lg border border-slate-200 bg-white" 
                        />
                        <div className="min-w-0 flex-1">
                          <span className="block text-[9px] uppercase font-bold text-slate-400">Vista previa de imagen principal cargada:</span>
                          <span className="block text-[11px] text-emerald-600 font-bold mt-0.5 truncate">
                            {imageUrl.startsWith('data:') ? '✓ Archivo local leído correctamente (Base64)' : '✓ Imagen de internet cargada por enlace URL'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setImageUrl('')}
                          className="text-red-500 hover:text-red-700 p-1 text-xs font-bold"
                        >
                          Quitar
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Sección de 3 Imágenes Secundarias del Clasificado */}
                  <div className="col-span-1 sm:col-span-2 border-t border-slate-100 pt-4 mt-2">
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">
                      Imágenes Secundarias (Opcional - Hasta 3 fotos adicionales)
                    </label>
                    <p className="text-[10px] text-slate-500 font-medium mb-3">Sube hasta 3 imágenes de apoyo para mostrar en la galería interactiva de tu publicación.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {[0, 1, 2].map((idx) => {
                        const imgVal = secondaryImages[idx];
                        return (
                          <div key={idx} className="bg-slate-50 border border-slate-250 border-dashed rounded-2xl p-4 flex flex-col justify-between gap-3 min-h-[150px] relative">
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] uppercase font-black text-slate-400">Foto Adicional {idx + 1}</span>
                              {imgVal && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSecondaryImages(prev => {
                                      const copy = [...prev];
                                      copy[idx] = '';
                                      return copy;
                                    });
                                  }}
                                  className="text-red-500 hover:text-red-700 bg-white border border-red-100 p-1 rounded-full shadow-sm"
                                  title="Eliminar foto adicional"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>

                            {imgVal ? (
                              <div className="relative">
                                <img 
                                  src={imgVal} 
                                  alt={`Secundaria ${idx + 1}`} 
                                  referrerPolicy="no-referrer"
                                  className="h-20 w-full object-cover rounded-lg border border-slate-200 bg-white"
                                />
                              </div>
                            ) : (
                              <div className="h-20 rounded-lg bg-slate-100 flex items-center justify-center border border-dashed border-slate-200">
                                <span className="text-[9px] text-slate-400 font-extrabold">SIN FOTO</span>
                              </div>
                            )}

                            <input 
                              type="file" 
                              accept="image/*" 
                              onChange={(e) => handleFileSelect(e, true, idx)}
                              className="block w-full text-[9px] text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[9px] file:font-semibold file:bg-slate-200 file:text-slate-700 hover:file:bg-slate-300 cursor-pointer"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Description text area */}
                  <div className="col-span-1 sm:col-span-2">
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Descripción detallada</label>
                    <textarea 
                      required
                      rows={5}
                      placeholder="Especificaciones, requisitos laborales, horarios comerciales, condiciones indispensables del departamento..."
                      value={descripcion}
                      onChange={(e) => setDescripcion(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-blue-500 font-sans"
                    />
                  </div>

                  {/* Publicación Directa Gratuita Informational Banner */}
                  <div className="col-span-1 sm:col-span-2 py-4 border-t border-slate-100 mt-2">
                    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl p-5 flex gap-4">
                      <div className="h-10 w-10 rounded-full bg-emerald-500 flex items-center justify-center font-bold text-white text-base shrink-0">
                        ✓
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-slate-800">Publicación 100% Gratuita e Ilimitada</h4>
                        <p className="text-xs text-slate-600 leading-relaxed font-normal">
                          En SoyDeCix apoyamos plenamente el emprendimiento y el trabajo en Lambayeque. Tu anuncio estará activo y visible de inmediato sin costo alguno. No cobramos tarifas mensuales, comisiones de venta ni cargos por destacar.
                        </p>
                      </div>
                    </div>
                  </div>

                </div>

                <button 
                  type="submit"
                  className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-xl cursor-pointer transition active:scale-98"
                >
                  {editingId ? 'Guardar Cambios del Anuncio' : 'Registrar Clasificado en SoyDeCix'}
                </button>

              </form>
            )}

          </motion.div>
        )}

        {/* TAB 3: USER BOOKMARKED FAVORITES */}
        {activeTab === 'favorites' && (
          <div className="space-y-6">
            <h2 className="font-display text-lg font-extrabold tracking-tight text-slate-900 border-b border-slate-250 pb-3">
              Mis Anuncios Favoritos ({favListings.length})
            </h2>

            {favListings.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center space-y-4">
                <Heart className="mx-auto h-12 w-12 text-slate-350" />
                <div className="max-w-xs mx-auto">
                  <h4 className="font-display text-sm font-extrabold text-slate-800">Carpeta de marcadores vacía</h4>
                  <p className="text-xs text-slate-500 mt-1">Explora los clasificados locales de SoyDeCix y marca con corazón para comparar vacantes o alquileres en esta sección.</p>
                </div>
                <button 
                  onClick={() => { setActiveTab('my-listings'); }} // Redirect or look back
                  className="text-xs font-bold bg-blue-600 text-white rounded-lg px-4 py-2"
                >
                  Buscar Propuestas
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {favListings.map(fav => (
                  <ListingCard 
                    key={fav.id}
                    listing={fav}
                    onSelect={onSelectListing}
                    favorited={favorites.includes(fav.id)}
                    onToggleFavorite={onToggleFavorite}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: MEMBER PROFILE SETTINGS */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            {/* General Settings */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                  Ajustes Generales del Perfil
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">La información ingresada se pre-visualizará como contacto de confianza en tus anuncios clasificados.</p>
              </div>

              {profileSuccess && (
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <Check className="h-4.5 w-4.5 bg-emerald-600 text-white rounded-full p-0.5 shrink-0" />
                  <span>¡Datos de SoyDeCix guardados correctamente!</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Nombre</label>
                    <input 
                      type="text"
                      required
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Apellidos</label>
                    <input 
                      type="text"
                      required
                      value={apellidos}
                      onChange={(e) => setApellidos(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Teléfono Móvil</label>
                    <input 
                      type="tel"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">WhatsApp de Enlace</label>
                    <input 
                      type="text"
                      placeholder="Ej. +51 987654321"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-2 min-w-0">
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Distrito default</label>
                    <CustomSelect
                      value={distritoId as string}
                      onChange={(val) => setDistritoId(val)}
                      options={[
                        { value: '', label: 'No definido' },
                        ...districts.map(d => ({ value: d.id, label: d.nombre }))
                      ]}
                      placeholder="Seleccionar distrito..."
                      label="Distrito"
                      icon={<MapPin className="h-4 w-4" />}
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 hover:-translate-y-0.5 transition"
                >
                  Guardar Perfil
                </button>
              </form>
            </div>

            {/* Password security */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                  Seguridad de Acceso
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5 font-sans">Mantén tus credenciales custodiadas.</p>
              </div>

              {passwordSuccess && (
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <Check className="h-4.5 w-4.5 bg-emerald-600 text-white rounded-full p-0.5 shrink-0" />
                  <span>Contraseña cambiada con éxito.</span>
                </div>
              )}

              {passwordError && (
                <div className="bg-red-50 border border-red-100 text-red-700 p-3 rounded-xl text-xs font-semibold flex items-start gap-2">
                  <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Contraseña Actual</label>
                    <input 
                      type="password"
                      required
                      placeholder="••••••••"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Nueva Contraseña de Acceso</label>
                    <input 
                      type="password"
                      required
                      placeholder="Mínimo 6 caracteres"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl hover:-translate-y-0.5 transition"
                >
                  Confirmar Cambio Contraseña
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 5: LIST MY SALES LISTINGS */}
        {activeTab === 'my-sales' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <h2 className="font-display text-lg font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-violet-600" />
                Mis Artículos en Venta ({salesListings.length})
              </h2>
              <button 
                onClick={() => {
                  const ventasCat = categories.find(c => c.slug === 'ventas' || c.nombre.toUpperCase() === 'VENTAS');
                  if (ventasCat) setCatSel(ventasCat.id);
                  setActiveTab('create-listing');
                }}
                className="flex items-center justify-center gap-1 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl border border-transparent shadow shadow-violet-500/10 transition active:scale-95 cursor-pointer"
              >
                <PlusCircle className="h-3.5 w-3.5" /> Publicar Artículo para Venta
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-xs text-slate-400 font-bold animate-pulse">Consultando la sección de ventas...</p>
              </div>
            ) : salesListings.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center space-y-4">
                <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
                <div className="max-w-xs mx-auto">
                  <h4 className="font-display text-sm font-extrabold text-slate-800">Ningún artículo en venta</h4>
                  <p className="text-xs text-slate-500 mt-1">Sube tus artículos (ropero, celular, etc.) para venderlos localmente en Chiclayo.</p>
                </div>
                <button 
                  onClick={() => {
                    const ventasCat = categories.find(c => c.slug === 'ventas' || c.nombre.toUpperCase() === 'VENTAS');
                    if (ventasCat) setCatSel(ventasCat.id);
                    setActiveTab('create-listing');
                  }}
                  className="text-xs font-bold bg-violet-650 text-white rounded-lg px-4 py-2 hover:bg-violet-750 transition"
                >
                  Publicar Mi Primer Artículo
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {salesListings.map(lst => {
                    const hasImage = lst.imagenes && lst.imagenes.length > 0;
                    const itemImg = hasImage ? lst.imagenes![0].url : 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=600&q=80';
                    
                    return (
                      <motion.div 
                        key={lst.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95, y: 15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -15 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-sm hover:border-violet-200 transition w-full min-w-0"
                      >
                        <div className="flex flex-row items-start gap-3 sm:gap-4 min-w-0 flex-1 w-full">
                          <img 
                            src={itemImg} 
                            alt={lst.titulo} 
                            referrerPolicy="no-referrer"
                            className="w-20 h-20 sm:w-24 sm:h-16 rounded-xl object-cover bg-slate-50 border border-slate-100 shrink-0" 
                          />
                          <div className="min-w-0 flex-1 w-full">
                            {/* Badges row */}
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="bg-violet-50 text-violet-750 font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase leading-none">
                                {lst.subcategoria || 'Ventas'}
                              </span>
                              
                              <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase leading-none ${
                                lst.estado === 'APROBADA' ? 'bg-emerald-100 text-emerald-800' :
                                lst.estado === 'PENDIENTE' ? 'bg-amber-100 text-amber-800 animate-pulse' :
                                lst.estado === 'PAUSADA' ? 'bg-slate-100 text-slate-600' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {lst.estado === 'APROBADA' ? 'APROBADA (En línea)' : lst.estado}
                              </span>

                              {lst.estadoProducto && (
                                <span className="bg-slate-100 text-slate-700 border border-slate-205 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase leading-none">
                                  {lst.estadoProducto}
                                </span>
                              )}
                            </div>

                            <h3 
                              onClick={() => onSelectListing(lst.id)}
                              className="font-display font-bold text-slate-800 text-sm mt-1.5 hover:text-violet-600 transition line-clamp-2 break-words cursor-pointer"
                            >
                              {lst.titulo}
                            </h3>

                            {/* Metric stats counters */}
                            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[10px] text-slate-500 mt-2 font-semibold w-full">
                              <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5 text-violet-500" /> {lst.estadisticas && lst.estadisticas[0] ? lst.estadisticas[0].vistas : 0} vistas</span>
                              <span className="flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5 text-emerald-500" /> {lst.estadisticas && lst.estadisticas[0] ? lst.estadisticas[0].clicksWhatsapp : 0} clics</span>
                              <span>S/. {lst.precio || 'Consultar'}</span>
                            </div>
                          </div>
                        </div>

                        {/* Controls dock */}
                        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end border-t border-slate-100 sm:border-t-0 pt-3 sm:pt-0 shrink-0">
                          
                          {/* Play/Pause state switch */}
                          <button 
                            onClick={() => handleToggleStatus(lst.id, lst.estado)}
                            className="h-8 w-8 rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-center transition text-slate-600 cursor-pointer"
                            title={lst.estado === 'PAUSADA' ? 'Activar Anuncio' : 'Pausar Anuncio'}
                          >
                            {lst.estado === 'PAUSADA' ? <Play className="h-3.5 w-3.5 text-emerald-600" /> : <Pause className="h-3.5 w-3.5 text-slate-600" />}
                          </button>

                          {/* Renew date tracker */}
                          <button 
                            onClick={() => handleRenewListing(lst.id)}
                            className="h-8 w-8 rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-center transition text-slate-600 cursor-pointer"
                            title="Renovar Anuncio"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>

                          {/* Edit listing trigger */}
                          <button 
                            onClick={() => handleStartEdit(lst)}
                            className="h-8 w-8 rounded-lg border border-violet-200 bg-violet-50/40 text-violet-750 hover:bg-violet-50 flex items-center justify-center transition cursor-pointer"
                            title="Editar Artículo"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>

                          {/* Delete warning */}
                          <button 
                            onClick={() => handleDeleteListing(lst.id)}
                            className="h-8 w-8 rounded-lg border border-slate-200 hover:bg-red-50 hover:text-red-650 flex items-center justify-center transition text-slate-500 cursor-pointer"
                            title="Eliminar Artículo"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>

                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Animated Confirm Modal */}
      <ConfirmModal
        isOpen={confirmOpen}
        title="¿Eliminar Anuncio?"
        message="¿Se encuentra totalmente seguro de eliminar este anuncio de SoyDeCix? Esta acción no se puede deshacer."
        onConfirm={executeDeleteListing}
        onCancel={() => {
          setConfirmOpen(false);
          setListingToDelete(null);
        }}
        confirmText="Eliminar"
        cancelText="Cancelar"
        danger={true}
      />
    </div>
  );
}
