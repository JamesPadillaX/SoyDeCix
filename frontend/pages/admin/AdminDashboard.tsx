import React, { useState, useEffect } from 'react';
import { useAuth } from '../../store/authStore';
import { Publicacion, Usuario, Reporte, Banner, AdminMetrics } from '../../types';
import { ShieldAlert } from 'lucide-react';
import ConfirmModal from '../../components/ConfirmModal';

// Modular child components
import AdminStats from './components/AdminStats';
import AdminListings from './components/AdminListings';
import AdminReports from './components/AdminReports';
import AdminUsers from './components/AdminUsers';
import AdminBanners from './components/AdminBanners';
import AdminCategories from './components/AdminCategories';
import AdminSettings from './components/AdminSettings';
import AdminNotifications from './components/AdminNotifications';

type AdminTab = 'metrics' | 'listings' | 'reports' | 'users' | 'banners' | 'settings' | 'categories' | 'noticias';

interface AdminDashboardProps {
  showToast?: (type: 'success' | 'info' | 'error' | 'delete' | 'edit', title: string, message: string) => void;
}

export default function AdminDashboard({ showToast }: AdminDashboardProps) {
  const { token, user, refreshProfile } = useAuth();
  
  // Dashboard active tab
  const [activeTab, setActiveTab] = useState<AdminTab>('metrics');

  // Server state parameters
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [listings, setListings] = useState<Publicacion[]>([]);
  const [reports, setReports] = useState<Reporte[]>([]);
  const [users, setUsers] = useState<Usuario[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  // New/Edit banner form state
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [bannerTarget, setBannerTarget] = useState('');
  const [bannerPosition, setBannerPosition] = useState('BANNER_SUPERIOR');
  const [bannerSuccess, setBannerSuccess] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerActivo, setBannerActivo] = useState(true);

  // Promote users states
  const [promoteEmail, setPromoteEmail] = useState('');
  const [promoteRole, setPromoteRole] = useState<'ADMIN' | 'MODERADOR'>('MODERADOR');
  const [promoteSuccess, setPromoteSuccess] = useState<string | null>(null);
  const [promoteError, setPromoteError] = useState<string | null>(null);
  const [promoting, setPromoting] = useState(false);

  // Categories management states
  const [categoriesDetailed, setCategoriesDetailed] = useState<any[]>([]);
  const [catFormNombre, setCatFormNombre] = useState('');
  const [catFormSlug, setCatFormSlug] = useState('');
  const [catFormDescripcion, setCatFormDescripcion] = useState('');
  const [catFormIcono, setCatFormIcono] = useState('Tag');
  const [catFormTitle, setCatFormTitle] = useState('');
  const [catFormSubtitle, setCatFormSubtitle] = useState('');
  const [catFormSubcategoriesText, setCatFormSubcategoriesText] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catError, setCatError] = useState<string | null>(null);
  const [catSuccess, setCatSuccess] = useState<string | null>(null);

  // General Settings states
  const [settingsMainTitle, setSettingsMainTitle] = useState('');
  const [settingsMainSubtitle, setSettingsMainSubtitle] = useState('');
  const [settingsCatHeaders, setSettingsCatHeaders] = useState<any>({});
  const [settingsInstagram, setSettingsInstagram] = useState('');
  const [settingsTiktok, setSettingsTiktok] = useState('');
  const [settingsWhatsapp, setSettingsWhatsapp] = useState('');
  const [settingsPrivacidad, setSettingsPrivacidad] = useState('');
  const [settingsTerminos, setSettingsTerminos] = useState('');
  const [settingsContacto, setSettingsContacto] = useState('');
  const [settingsSuccess, setSettingsSuccess] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSubTab, setSettingsSubTab] = useState<'headers' | 'socials' | 'legales'>('headers');

  // Confirm delete modal states
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmType, setConfirmType] = useState<'USER' | 'BANNER' | 'CATEGORY' | 'LISTING' | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string>('');
  const [deleteTargetExtra, setDeleteTargetExtra] = useState<string>('');

  const fetchAdminData = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };

      // Load statistics metrics
      const statsRes = await fetch('/api/admin/stats', { headers });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setMetrics(statsData);
      }

      // Load listings for moderation
      const listRes = await fetch('/api/admin/listings', { headers });
      if (listRes.ok) {
        const lists = await listRes.json();
        setListings(lists);
      }

      // Load support user reports
      const repRes = await fetch('/api/admin/reports', { headers });
      if (repRes.ok) {
        const reps = await repRes.json();
        setReports(reps);
      }

      // Load users registry list (only if ADMIN)
      if (user?.role === 'ADMIN') {
        const usrRes = await fetch('/api/admin/users', { headers });
        if (usrRes.ok) {
          const usrs = await usrRes.json();
          setUsers(usrs);
        }
      }

      // Load detailed categories & subcategories for admin console
      const detCatRes = await fetch('/api/admin/detailed-categories', { headers });
      if (detCatRes.ok) {
        const detCats = await detCatRes.json();
        setCategoriesDetailed(detCats);
      }

      // Load master advertisement banners
      const banRes = await fetch('/api/banners');
      if (banRes.ok) {
        const bans = await banRes.json();
        setBanners(bans);
      }

      // Load general platform configurations
      const configRes = await fetch('/api/settings');
      if (configRes.ok) {
        const sData = await configRes.json();
        setSettingsMainTitle(sData.mainHeader?.title || '');
        setSettingsMainSubtitle(sData.mainHeader?.subtitle || '');
        setSettingsCatHeaders(sData.categoryHeaders || {});
        setSettingsInstagram(sData.socials?.instagram || '');
        setSettingsTiktok(sData.socials?.tiktok || '');
        setSettingsWhatsapp(sData.socials?.whatsapp || '');
        setSettingsPrivacidad(sData.legales?.privacidad || '');
        setSettingsTerminos(sData.legales?.terminos || '');
        setSettingsContacto(sData.legales?.contacto || '');
      }

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [token, activeTab]);

  // Approve listing
  const handleReviewListing = async (id: string, nextState: 'APROBADA' | 'RECHAZADA') => {
    try {
      const res = await fetch(`/api/admin/listings/${id}/review`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ estado: nextState })
      });
      if (res.ok) {
        fetchAdminData();
        if (showToast) {
          showToast(
            nextState === 'APROBADA' ? 'success' : 'error',
            nextState === 'APROBADA' ? 'Anuncio Aprobado' : 'Anuncio Rechazado',
            `El anuncio ha sido marcado como ${nextState} correctamente.`
          );
        }
      }
    } catch (err) {
      alert('Error al moderar publicación.');
    }
  };

  // Toggle featured status manually (for offline billing progression)
  const handleToggleFeatured = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/listings/${id}/toggle-featured`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        fetchAdminData();
        if (showToast) {
          showToast('info', 'Estado Destacado Modificado', 'El estado destacado de la publicación ha sido actualizado.');
        }
      } else {
        const errData = await res.json();
        alert(errData.error || 'Error al cambiar estado destacado del aviso.');
      }
    } catch (err) {
      alert('Error del servidor al intentar cambiar estado destacado.');
    }
  };

  // Delete listing (admin power - false reports, spam, etc.)
  const handleDeleteListing = (id: string, titulo: string) => {
    setConfirmType('LISTING');
    setDeleteTargetId(id);
    setDeleteTargetExtra(titulo);
    setConfirmOpen(true);
  };

  // Change user role
  const handleUpdateRole = async (targetId: string, nextRole: 'ADMIN' | 'MODERADOR' | 'USUARIO') => {
    try {
      const res = await fetch(`/api/admin/users/${targetId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: nextRole })
      });
      if (res.ok) {
        fetchAdminData();
        // If the admin changed their own role, refresh the session so
        // the new permissions are reflected immediately (no re-login needed)
        if (targetId === user?.id) {
          await refreshProfile();
        }
        if (showToast) {
          showToast('edit', 'Rol de Usuario Actualizado', `El rol ha sido cambiado a ${nextRole}.`);
        }
      }
    } catch (err) {
      alert('Error en cambio de rol.');
    }
  };

  // Trigger delete user
  const handleDeleteUser = (targetId: string) => {
    setConfirmType('USER');
    setDeleteTargetId(targetId);
    setConfirmOpen(true);
  };

  // Mark report solved
  const handleReviewReport = async (id: string, nextState: 'REVISADO' | 'DESCARTADO') => {
    try {
      const res = await fetch(`/api/admin/reports/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ estado: nextState })
      });
      if (res.ok) {
        fetchAdminData();
        if (showToast) {
          showToast('success', 'Reporte Atendido', `El reporte ha sido marcado como ${nextState}.`);
        }
      }
    } catch (err) {
      alert('Error al radicar estado del reporte.');
    }
  };

  // Sponsor banner actions
  const handlePreloadBannerUrl = (pos: string) => {
    let url = '';
    if (pos === 'BANNER_SUPERIOR') {
      url = 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80';
    } else if (pos === 'BANNER_LATERAL') {
      url = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80';
    } else {
      url = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80';
    }
    setBannerUrl(url);
  };

  const handleBannerFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setBannerUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStartEditBanner = (b: Banner) => {
    setEditingBannerId(b.id);
    setBannerTitle(b.titulo);
    setBannerUrl(b.imageUrl);
    setBannerTarget(b.linkUrl || '');
    setBannerPosition(b.posicion);
    setBannerActivo(b.activo);
    setBannerSuccess(false);
  };

  const handleCancelEditBanner = () => {
    setEditingBannerId(null);
    setBannerTitle('');
    setBannerUrl('');
    setBannerTarget('');
    setBannerPosition('BANNER_SUPERIOR');
    setBannerActivo(true);
    setBannerSuccess(false);
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const url = editingBannerId ? `/api/admin/banners/${editingBannerId}` : '/api/admin/banners';
      const method = editingBannerId ? 'PUT' : 'POST';
      
      const payload: any = {
        titulo: bannerTitle,
        imageUrl: bannerUrl,
        linkUrl: bannerTarget || null,
        posicion: bannerPosition,
      };
      
      if (editingBannerId) {
        payload.activo = bannerActivo;
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setBannerSuccess(true);
        if (showToast) {
          showToast(
            editingBannerId ? 'edit' : 'success',
            editingBannerId ? 'Banner Guardado' : 'Banner Publicado',
            'El banner patrocinado comercial fue guardado correctamente.'
          );
        }
        handleCancelEditBanner();
        fetchAdminData();
        setTimeout(() => setBannerSuccess(false), 3000);
      } else {
        alert('Error al registrar banner publicitario.');
      }
    } catch (err) {
      alert('Error en registro.');
    }
  };

  // Trigger delete banner
  const handleDeleteBanner = (id: string) => {
    setConfirmType('BANNER');
    setDeleteTargetId(id);
    setConfirmOpen(true);
  };

  // Promote users
  const handlePromoteUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoteSuccess(null);
    setPromoteError(null);
    setPromoting(true);

    try {
      // FIXED: was '/api/admin/promote' (non-existent) — correct endpoint:
      const res = await fetch('/api/admin/users/promote-by-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          email: promoteEmail,
          role: promoteRole,
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo promover al usuario.');
      }

      setPromoteSuccess(`¡Usuario ${promoteEmail} promovido a ${promoteRole} exitosamente!`);
      setPromoteEmail('');
      fetchAdminData();
      // If promoting yourself, refresh the session immediately
      if (promoteEmail.toLowerCase() === user?.email?.toLowerCase()) {
        await refreshProfile();
      }
      if (showToast) {
        showToast('success', 'Usuario Promovido', `El usuario ${promoteEmail} ahora tiene rol ${promoteRole}.`);
      }
    } catch (err: any) {
      setPromoteError(err.message || 'Error de red.');
    } finally {
      setPromoting(false);
    }
  };

  // Categories management
  const handleCreateOrUpdateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatError(null);
    setCatSuccess(null);

    const subcats = catFormSubcategoriesText
      ? catFormSubcategoriesText.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    const payload = {
      nombre: catFormNombre.toUpperCase().trim(),
      slug: catFormSlug.toLowerCase().trim(),
      descripcion: catFormDescripcion.trim(),
      icono: catFormIcono.trim(),
      title: catFormTitle || catFormNombre,
      subtitle: catFormSubtitle || catFormDescripcion,
      subcategories: subcats,
    };

    try {
      const url = editingCategoryId ? `/api/admin/categories/${editingCategoryId}` : '/api/admin/categories';
      const method = editingCategoryId ? 'PUT' : 'POST';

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
        throw new Error(data.error || 'Ocurrió un error al guardar la categoría.');
      }

      setCatSuccess(editingCategoryId ? '¡Categoría actualizada exitosamente!' : '¡Categoría creada exitosamente!');
      if (showToast) {
        showToast(
          editingCategoryId ? 'edit' : 'success',
          editingCategoryId ? 'Categoría Editada' : 'Categoría Creada',
          editingCategoryId 
            ? `La categoría "${catFormNombre}" ha sido editada correctamente.` 
            : `La categoría "${catFormNombre}" se ha creado exitosamente.`
        );
      }
      
      // Reset form
      setCatFormNombre('');
      setCatFormSlug('');
      setCatFormDescripcion('');
      setCatFormIcono('Tag');
      setCatFormTitle('');
      setCatFormSubtitle('');
      setCatFormSubcategoriesText('');
      setEditingCategoryId(null);

      fetchAdminData();
      setTimeout(() => setCatSuccess(null), 4000);
    } catch (err: any) {
      setCatError(err.message || 'Error de servidor.');
    }
  };

  const handleStartEditCategory = (cat: any) => {
    setEditingCategoryId(cat.id);
    setCatFormNombre(cat.nombre);
    setCatFormSlug(cat.slug);
    setCatFormDescripcion(cat.descripcion || '');
    setCatFormIcono(cat.icono || 'Tag');
    setCatFormTitle(cat.title || cat.nombre);
    setCatFormSubtitle(cat.subtitle || cat.descripcion || '');
    setCatFormSubcategoriesText(Array.isArray(cat.subcategories) ? cat.subcategories.join(', ') : '');
    setCatError(null);
    setCatSuccess(null);
  };

  const handleCancelEditCategory = () => {
    setEditingCategoryId(null);
    setCatFormNombre('');
    setCatFormSlug('');
    setCatFormDescripcion('');
    setCatFormIcono('Tag');
    setCatFormTitle('');
    setCatFormSubtitle('');
    setCatFormSubcategoriesText('');
    setCatError(null);
    setCatSuccess(null);
  };

  // Trigger delete category
  const handleDeleteCategory = (id: string, nombreCat: string) => {
    setConfirmType('CATEGORY');
    setDeleteTargetId(id);
    setDeleteTargetExtra(nombreCat);
    setConfirmOpen(true);
  };

  // Unified execution handler for admin deletions
  const executeAdminDelete = async () => {
    if (!confirmType || !deleteTargetId) return;
    try {
      if (confirmType === 'USER') {
        const res = await fetch(`/api/admin/users/${deleteTargetId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Fallo suspender.');
        fetchAdminData();
        if (showToast) {
          showToast('delete', 'Usuario Suspendido', 'El usuario y sus clasificados fueron removidos.');
        }
      } else if (confirmType === 'LISTING') {
        const res = await fetch(`/api/admin/listings/${deleteTargetId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al eliminar anuncio.');
        fetchAdminData();
        if (showToast) {
          showToast('delete', 'Anuncio Eliminado', `El anuncio "${deleteTargetExtra}" fue eliminado del sistema.`);
        }
      } else if (confirmType === 'BANNER') {
        const res = await fetch(`/api/admin/banners/${deleteTargetId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          fetchAdminData();
          if (showToast) {
            showToast('delete', 'Banner Eliminado', 'El banner publicitario fue removido del sistema.');
          }
        }
      } else if (confirmType === 'CATEGORY') {
        const res = await fetch(`/api/admin/categories/${deleteTargetId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Error al eliminar categoría.');
        }
        setCatSuccess('Categoría eliminada exitosamente.');
        if (showToast) {
          showToast('delete', 'Categoría Eliminada', `La categoría "${deleteTargetExtra}" ha sido eliminada de SoyDeCix.`);
        }
        fetchAdminData();
        setTimeout(() => setCatSuccess(null), 4000);
      }
    } catch (err: any) {
      if (confirmType === 'CATEGORY') {
        setCatError(err.message || 'Error de red.');
      } else {
        alert(err.message || 'Error en eliminación.');
      }
    } finally {
      setConfirmOpen(false);
      setConfirmType(null);
      setDeleteTargetId('');
      setDeleteTargetExtra('');
    }
  };

  // General configuration settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      setSavingSettings(true);
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          mainHeader: {
            title: settingsMainTitle,
            subtitle: settingsMainSubtitle
          },
          categoryHeaders: settingsCatHeaders,
          socials: {
            instagram: settingsInstagram,
            tiktok: settingsTiktok,
            whatsapp: settingsWhatsapp
          },
          legales: {
            privacidad: settingsPrivacidad,
            terminos: settingsTerminos,
            contacto: settingsContacto
          }
        })
      });
      if (res.ok) {
        setSettingsSuccess(true);
        if (showToast) {
          showToast('success', 'Configuración Guardada', 'Ajustes globales actualizados.');
        }
        setTimeout(() => setSettingsSuccess(false), 3000);
        window.dispatchEvent(new Event('settingsUpdated'));
      } else {
        alert('Error al guardar configuración general.');
      }
    } catch (err) {
      alert('Error de conexión al actualizar config.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleUpdateCatHeaderAttrib = (catName: string, attrib: 'title' | 'subtitle' | 'subcategories', val: any) => {
    setSettingsCatHeaders((prev: any) => {
      const copy = { ...prev };
      if (!copy[catName]) {
        copy[catName] = { title: '', subtitle: '', subcategories: [] };
      }
      if (attrib === 'subcategories') {
        copy[catName].subcategories = val.split(',').map((s: string) => s.trim()).filter(Boolean);
      } else {
        copy[catName][attrib] = val;
      }
      return copy;
    });
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* 1. ADMINISTRATION BRAND HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 font-display flex items-center gap-1.5 leading-none">
            <ShieldAlert className="h-4 w-4 text-orange-500 shrink-0" /> Consola de Moderación SoyDeCix
          </span>
          <h1 className="font-display text-xl md:text-2xl font-black text-slate-950 tracking-tight mt-1">
            Panel de Operaciones {user?.role === 'ADMIN' ? 'Administrativo' : 'de Moderación'}
          </h1>
        </div>

        {/* Console tabs switches */}
        <div className="flex overflow-x-auto scrollbar-none whitespace-nowrap lg:flex-wrap items-center gap-1.5 p-1.5 border border-slate-200 rounded-2xl bg-white max-w-full">
          <button 
            onClick={() => setActiveTab('metrics')}
            className={`px-3 py-2 rounded-xl transition cursor-pointer ${activeTab === 'metrics' ? 'bg-blue-600 text-white shadow shadow-sm font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Métricas
          </button>
          
          <button 
            onClick={() => setActiveTab('listings')}
            className={`px-3 py-2 rounded-xl transition cursor-pointer ${activeTab === 'listings' ? 'bg-blue-600 text-white shadow shadow-sm font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Aprobación ({listings.filter(l => l.estado === 'PENDIENTE').length})
          </button>

          <button 
            onClick={() => setActiveTab('reports')}
            className={`px-3 py-2 rounded-xl transition cursor-pointer ${activeTab === 'reports' ? 'bg-blue-600 text-white shadow shadow-sm font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Reportes ({reports.filter(r => r.estado === 'PENDIENTE').length})
          </button>

          {user?.role === 'ADMIN' && (
            <button 
              onClick={() => setActiveTab('users')}
              className={`px-3 py-2 rounded-xl transition cursor-pointer ${activeTab === 'users' ? 'bg-blue-600 text-white shadow shadow-sm font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              Usuarios
            </button>
          )}

          {user?.role === 'ADMIN' && (
            <button 
              onClick={() => setActiveTab('banners')}
              className={`px-3 py-2 rounded-xl transition cursor-pointer ${activeTab === 'banners' ? 'bg-blue-600 text-white shadow shadow-sm font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              Banners
            </button>
          )}

          {user?.role === 'ADMIN' && (
            <button 
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-2 rounded-xl transition cursor-pointer ${activeTab === 'settings' ? 'bg-blue-600 text-white shadow shadow-sm font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              Configuración Web
            </button>
          )}

          {user?.role === 'ADMIN' && (
            <button 
              onClick={() => setActiveTab('categories')}
              className={`px-3 py-2 rounded-xl transition cursor-pointer ${activeTab === 'categories' ? 'bg-blue-600 text-white shadow shadow-sm font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              Categorías y Subcategorías
            </button>
          )}

          <button 
            onClick={() => setActiveTab('noticias')}
            className={`px-3 py-2 rounded-xl transition cursor-pointer ${activeTab === 'noticias' ? 'bg-blue-600 text-white shadow shadow-sm font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Avisos Comunitarios
          </button>
        </div>
      </div>

      {loading && (
        <div className="py-24 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-blue-600 mb-2" />
          <p className="text-xs text-slate-500 font-bold">Consultando registros...</p>
        </div>
      )}

      {/* 2. CORE ACTIONABLE TABS INTERFACES */}
      {!loading && (
        <>
          {activeTab === 'metrics' && metrics && (
            <AdminStats metrics={metrics} />
          )}

          {activeTab === 'listings' && (
            <AdminListings 
              listings={listings}
              handleToggleFeatured={handleToggleFeatured}
              handleReviewListing={handleReviewListing}
              handleDeleteListing={handleDeleteListing}
            />
          )}

          {activeTab === 'reports' && (
            <AdminReports 
              reports={reports}
              handleReviewReport={handleReviewReport}
            />
          )}

          {activeTab === 'users' && user?.role === 'ADMIN' && (
            <AdminUsers 
              users={users}
              currentUser={user}
              promoteEmail={promoteEmail}
              setPromoteEmail={setPromoteEmail}
              promoteRole={promoteRole}
              setPromoteRole={setPromoteRole}
              promoting={promoting}
              promoteSuccess={promoteSuccess}
              promoteError={promoteError}
              handlePromoteUser={handlePromoteUser}
              handleUpdateRole={handleUpdateRole}
              handleDeleteUser={handleDeleteUser}
            />
          )}

          {activeTab === 'banners' && user?.role === 'ADMIN' && (
            <AdminBanners 
              banners={banners}
              editingBannerId={editingBannerId}
              bannerTitle={bannerTitle}
              setBannerTitle={setBannerTitle}
              bannerUrl={bannerUrl}
              setBannerUrl={setBannerUrl}
              bannerTarget={bannerTarget}
              setBannerTarget={setBannerTarget}
              bannerPosition={bannerPosition}
              setBannerPosition={setBannerPosition}
              bannerActivo={bannerActivo}
              setBannerActivo={setBannerActivo}
              bannerSuccess={bannerSuccess}
              handleCreateBanner={handleCreateBanner}
              handleCancelEditBanner={handleCancelEditBanner}
              handleStartEditBanner={handleStartEditBanner}
              handleDeleteBanner={handleDeleteBanner}
              handleBannerFileSelect={handleBannerFileSelect}
              handlePreloadBannerUrl={handlePreloadBannerUrl}
            />
          )}

          {activeTab === 'categories' && user?.role === 'ADMIN' && (
            <AdminCategories 
              categoriesDetailed={categoriesDetailed}
              editingCategoryId={editingCategoryId}
              catFormNombre={catFormNombre}
              setCatFormNombre={setCatFormNombre}
              catFormSlug={catFormSlug}
              setCatFormSlug={setCatFormSlug}
              catFormDescripcion={catFormDescripcion}
              setCatFormDescripcion={setCatFormDescripcion}
              catFormIcono={catFormIcono}
              setCatFormIcono={setCatFormIcono}
              catFormTitle={catFormTitle}
              setCatFormTitle={setCatFormTitle}
              catFormSubtitle={catFormSubtitle}
              setCatFormSubtitle={setCatFormSubtitle}
              catFormSubcategoriesText={catFormSubcategoriesText}
              setCatFormSubcategoriesText={setCatFormSubcategoriesText}
              catSuccess={catSuccess}
              catError={catError}
              handleCreateOrUpdateCategory={handleCreateOrUpdateCategory}
              handleCancelEditCategory={handleCancelEditCategory}
              handleStartEditCategory={handleStartEditCategory}
              handleDeleteCategory={handleDeleteCategory}
            />
          )}

          {activeTab === 'settings' && (
            <AdminSettings 
              settingsSubTab={settingsSubTab}
              setSettingsSubTab={setSettingsSubTab}
              settingsSuccess={settingsSuccess}
              savingSettings={savingSettings}
              settingsMainTitle={settingsMainTitle}
              setSettingsMainTitle={setSettingsMainTitle}
              settingsMainSubtitle={settingsMainSubtitle}
              setSettingsMainSubtitle={setSettingsMainSubtitle}
              settingsCatHeaders={settingsCatHeaders}
              handleUpdateCatHeaderAttrib={handleUpdateCatHeaderAttrib}
              settingsInstagram={settingsInstagram}
              setSettingsInstagram={setSettingsInstagram}
              settingsTiktok={settingsTiktok}
              setSettingsTiktok={setSettingsTiktok}
              settingsWhatsapp={settingsWhatsapp}
              setSettingsWhatsapp={setSettingsWhatsapp}
              settingsPrivacidad={settingsPrivacidad}
              setSettingsPrivacidad={setSettingsPrivacidad}
              settingsTerminos={settingsTerminos}
              setSettingsTerminos={setSettingsTerminos}
              settingsContacto={settingsContacto}
              setSettingsContacto={setSettingsContacto}
              handleSaveSettings={handleSaveSettings}
            />
          )}

          {activeTab === 'noticias' && (
            <AdminNotifications 
              token={token}
              showToast={showToast}
            />
          )}
        </>
      )}

      {/* Animated Confirm Modal */}
      <ConfirmModal
        isOpen={confirmOpen}
        title={
          confirmType === 'USER' ? '¿Suspender Usuario?' :
          confirmType === 'BANNER' ? '¿Eliminar Banner?' :
          confirmType === 'CATEGORY' ? '¿Eliminar Categoría?' :
          confirmType === 'LISTING' ? '¿Eliminar Anuncio?' : ''
        }
        message={
          confirmType === 'USER' ? '¿Seguro que deseas suspender y eliminar a este usuario de SoyDeCix? Se borrarán en cascada todas sus publicaciones. Esta acción no se puede deshacer.' :
          confirmType === 'BANNER' ? '¿Desea eliminar este banner publicitario de SoyDeCix? Esta acción no se puede deshacer.' :
          confirmType === 'CATEGORY' ? `¿Está seguro que desea eliminar la categoría '${deleteTargetExtra}'? Se comprobará que no tenga anuncios asociados. Esta acción no se puede deshacer.` :
          confirmType === 'LISTING' ? `¿Está seguro que desea eliminar el anuncio "${deleteTargetExtra}"? Esto eliminará el anuncio, sus imágenes, favoritos y reportes asociados. Esta acción no se puede deshacer.` : ''
        }
        onConfirm={executeAdminDelete}
        onCancel={() => {
          setConfirmOpen(false);
          setConfirmType(null);
          setDeleteTargetId('');
          setDeleteTargetExtra('');
        }}
        confirmText="Eliminar"
        cancelText="Cancelar"
        danger={true}
      />
    </div>
  );
}
