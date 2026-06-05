import { useState, useEffect } from 'react';
import { useAuth } from '../store/authStore';
import { 
  User, 
  LogOut, 
  LayoutDashboard, 
  PlusCircle, 
  Menu, 
  X, 
  ShieldAlert,
  MapPin,
  Compass,
  Home,
  ChevronRight,
  Settings,
  ShoppingBag
} from 'lucide-react';

import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import logoSvg from '../assets/logo.svg';

interface NavbarProps {
  onNavigate?: (view: string, id?: string) => void;
  currentView?: string;
  onSelectCategory?: (slug: string | null) => void;
}

export default function Navbar({ onNavigate, currentView: propCurrentView, onSelectCategory }: NavbarProps) {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch('/api/categories');
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch (err) {
        console.error('Error fetching navbar categories:', err);
      }
    }
    loadCategories();
  }, [mobileMenuOpen]);

  // Lock scroll when any overlay is open
  useEffect(() => {
    if (mobileMenuOpen || accountSheetOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen, accountSheetOpen]);

  const currentView = propCurrentView || (
    location.pathname === '/' ? 'home'
      : location.pathname === '/inicio' ? 'inicio'
      : location.pathname === '/ventas' ? 'ventas'
      : location.pathname.startsWith('/anuncio') ? 'listing-detail'
      : location.pathname.startsWith('/dashboard') ? 'dashboard'
      : location.pathname.startsWith('/admin') ? 'admin'
      : location.pathname.startsWith('/auth') ? 'auth'
      : ''
  );

  const handleNavClick = (view: string) => {
    if (onNavigate) {
      onNavigate(view);
    } else {
      if (view === 'home') navigate('/');
      else if (view === 'inicio') navigate('/inicio');
      else if (view === 'publicar') navigate('/publicar');
      else if (view.startsWith('dashboard')) navigate('/' + view);
      else if (view === 'dashboard') navigate('/dashboard');
      else if (view === 'admin') navigate('/admin');
      else if (view === 'auth') navigate('/auth');
    }
    setMobileMenuOpen(false);
    setAccountSheetOpen(false);
  };

  const handleLogout = () => {
    logout();
    if (onNavigate) {
      onNavigate('home');
    } else {
      navigate('/');
    }
    setMobileMenuOpen(false);
    setAccountSheetOpen(false);
  };

  const getEmoji = (name: string) => {
    switch (name.toUpperCase()) {
      case 'EMPLEOS': return '💼';
      case 'ALQUILERES': return '🏠';
      case 'NEGOCIOS': return '🏪';
      case 'SERVICIOS': return '🔧';
      case 'EVENTOS': return '📅';
      case 'PROMOCIONES': return '🏷️';
      default: return '✨';
    }
  };

  const isAdmin = user && (user.role === 'ADMIN' || user.role === 'MODERADOR');

  return (
    <>
      {/* ─────────────── TOP HEADER ─────────────── */}
      <header className="sticky top-0 w-full border-b border-slate-200/90 bg-white/95 backdrop-blur-md shadow-sm transition-all duration-300 z-50">
        <div className="mx-auto flex h-16.5 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* Brand */}
          <Link 
            to="/" 
            className="flex cursor-pointer items-center gap-2 transition duration-200 hover:opacity-90 select-none group"
          >
            <img src={logoSvg} alt="Logo SoyDeCix" className="h-9 w-auto" />
            <div className="flex flex-col justify-center">
              <div className="text-xl md:text-2.5xl font-black tracking-tight italic leading-none text-slate-900">
                SoyDe<span className="text-orange-500 group-hover:text-orange-600 transition duration-150">Cix</span>
              </div>
              <span className="text-[10px] font-extrabold text-blue-600 uppercase tracking-widest flex items-center gap-1 mt-1 leading-none">
                <MapPin className="h-2.5 w-2.5 text-orange-500 animate-pulse shrink-0" /> Chiclayo • Perú
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1.5 bg-slate-100/75 p-1 rounded-full border border-slate-200/50">
            <Link 
              to="/inicio"
              className={`text-xs font-extrabold tracking-wide px-4 py-2 rounded-full transition duration-150 flex items-center gap-1.5 cursor-pointer ${
                currentView === 'inicio'
                  ? 'bg-white text-blue-600 shadow-sm font-black' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Home className="h-4 w-4" />
              Inicio
            </Link>

            <Link 
              to="/"
              className={`text-xs font-extrabold tracking-wide px-4 py-2 rounded-full transition duration-150 flex items-center gap-1.5 cursor-pointer ${
                currentView === 'home' || currentView === 'listing-detail'
                  ? 'bg-white text-blue-600 shadow-sm font-black' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Compass className="h-4 w-4" />
              Explorar
            </Link>

            <Link 
              to="/ventas"
              className={`text-xs font-extrabold tracking-wide px-4 py-2 rounded-full transition duration-150 flex items-center gap-1.5 cursor-pointer ${
                currentView === 'ventas'
                  ? 'bg-white text-violet-600 shadow-sm font-black' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              Ventas
            </Link>
            
            {user && (
              <Link 
                to="/dashboard"
                className={`text-xs font-extrabold tracking-wide px-4 py-2 rounded-full transition duration-150 flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'dashboard' 
                    ? 'bg-white text-blue-600 shadow-sm font-black' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                Mis Publicaciones
              </Link>
            )}

            {isAdmin && (
              <Link 
                to="/admin"
                className={`text-xs font-extrabold tracking-wide px-4 py-2 rounded-full transition duration-150 flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'admin' 
                    ? 'bg-orange-500 text-white shadow-sm font-black' 
                    : 'text-slate-600 hover:text-orange-600 hover:bg-white/50'
                }`}
              >
                <ShieldAlert className="h-4 w-4" />
                Panel de Control
              </Link>
            )}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
                <Link 
                  to="/dashboard?tab=profile"
                  className="flex items-center space-x-3 bg-slate-50 border border-slate-200/60 pl-3.5 pr-2 py-1.5 rounded-full cursor-pointer hover:border-slate-300 transition duration-150"
                  title="Gestionar mi Perfil"
                >
                  <div className="flex flex-col text-right">
                    <span className="text-xs font-bold text-slate-800 leading-tight">
                      {user.nombre}
                    </span>
                    <span className="text-[9px] uppercase font-black text-slate-400 tracking-wider">
                      {user.role === 'ADMIN' ? '👑 Admin' : '✓ Verificado'}
                    </span>
                  </div>

                  <div className="h-7 w-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm shadow-blue-600/10 shrink-0">
                    {user.nombre.charAt(0).toUpperCase()}
                  </div>

                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      handleLogout();
                    }}
                    className="text-slate-400 hover:text-red-500 p-1.5 rounded-full hover:bg-red-50 transition border border-transparent hover:border-red-100"
                    title="Cerrar sesión"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </Link>
            ) : (
              <Link 
                to="/auth"
                className="text-xs font-extrabold border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-500 hover:bg-slate-50/50 px-4.5 py-2.5 rounded-full transition cursor-pointer"
              >
                Iniciar Sesión
              </Link>
            )}

            <Link 
              to="/publicar"
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 px-5 py-2.5 text-xs font-black uppercase text-white shadow-lg shadow-orange-500/10 hover:shadow-orange-500/20 transition duration-200 hover:-translate-y-0.5"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Publicar Gratis</span>
            </Link>
          </div>

          {/* Mobile — only hamburger in top header */}
          <div className="flex md:hidden items-center space-x-1">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-full border transition active:scale-95 ${
                mobileMenuOpen 
                  ? 'bg-slate-100 text-slate-900 border-slate-200' 
                  : 'text-slate-650 border-transparent hover:bg-slate-50'
              }`}
              title="Categorías"
            >
              {mobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>

        </div>
      </header>

      {/* ─────────────── BOTTOM MOBILE TAB BAR ─────────────── */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-lg px-2 py-2 flex md:hidden items-center justify-around pb-safe">
        
        {/* Inicio */}
        <button 
          onClick={() => handleNavClick('inicio')}
          className={`flex flex-col items-center gap-0.5 min-w-[48px] transition active:scale-95 cursor-pointer ${
            currentView === 'inicio' ? 'text-blue-600 font-extrabold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Home className="h-5.5 w-5.5" />
          <span className="text-[9px]">Inicio</span>
        </button>

        {/* Explorar */}
        <button 
          onClick={() => handleNavClick('home')}
          className={`flex flex-col items-center gap-0.5 min-w-[48px] transition active:scale-95 cursor-pointer ${
            currentView === 'home' || currentView === 'listing-detail' ? 'text-blue-600 font-extrabold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Compass className="h-5.5 w-5.5" />
          <span className="text-[9px]">Explorar</span>
        </button>

        {/* Publicar — floating center button */}
        <button 
          onClick={() => handleNavClick('publicar')}
          className="flex items-center justify-center -translate-y-4 h-12 w-12 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg active:scale-95 cursor-pointer border-2 border-white shrink-0 aspect-square"
          title="Publicar Gratis"
        >
          <PlusCircle className="h-6 w-6 shrink-0" />
        </button>

        {/* Ventas */}
        <button 
          onClick={() => navigate('/ventas')}
          className={`flex flex-col items-center gap-0.5 min-w-[48px] transition active:scale-95 cursor-pointer ${
            currentView === 'ventas' ? 'text-violet-600 font-extrabold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShoppingBag className="h-5.5 w-5.5" />
          <span className="text-[9px]">Ventas</span>
        </button>



        {/* Cuenta — always visible, opens account sheet */}
        <button 
          onClick={() => setAccountSheetOpen(true)}
          className={`flex flex-col items-center gap-0.5 min-w-[48px] transition active:scale-95 cursor-pointer relative ${
            accountSheetOpen ? 'text-blue-600 font-extrabold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {user ? (
            <>
              <div className="h-5.5 w-5.5 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[10px] shadow-sm shadow-blue-600/20">
                {user.nombre.charAt(0).toUpperCase()}
              </div>
              <span className="text-[9px]">Cuenta</span>
            </>
          ) : (
            <>
              <User className="h-5.5 w-5.5" />
              <span className="text-[9px]">Ingresar</span>
            </>
          )}
        </button>
      </div>

      {/* ─────────────── CATEGORIES DRAWER (hamburger) ─────────────── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-[99999] bg-slate-900/60 backdrop-blur-sm md:hidden"
            />

            {/* Offcanvas Panel */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 left-0 z-[100000] flex h-full w-[300px] sm:w-[340px] max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl md:hidden overflow-hidden"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-slate-150 p-4 shrink-0">
                <div className="flex items-center gap-2">
                  <img src={logoSvg} alt="Logo SoyDeCix" className="h-8 w-auto" />
                  <div className="flex flex-col">
                    <div className="text-lg font-black tracking-tight italic leading-none text-slate-900">
                      SoyDe<span className="text-orange-500">Cix</span>
                    </div>
                    <span className="text-[9px] font-extrabold text-blue-600 uppercase tracking-widest flex items-center gap-1 mt-0.5 leading-none">
                      <MapPin className="h-2.5 w-2.5 text-orange-500" /> Chiclayo
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full p-1.5 text-slate-550 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Categories only */}
              <div className="flex-1 overflow-y-auto p-4">
                <span className="block text-[10px] uppercase font-black text-slate-400 tracking-widest px-1 mb-3">
                  Categorías
                </span>
                {categories.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2.5">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          if (onSelectCategory) {
                            onSelectCategory(cat.slug);
                          }
                          setMobileMenuOpen(false);
                        }}
                        className="w-full text-left text-sm font-extrabold py-3.5 px-4 rounded-2xl bg-slate-50 hover:bg-slate-100 active:scale-[0.98] border border-slate-200/40 hover:border-slate-200/80 text-slate-700 flex items-center gap-3.5 transition duration-150 cursor-pointer select-none leading-none"
                      >
                        <span className="text-lg shrink-0 p-2 bg-white rounded-xl shadow-sm border border-slate-100/80 flex items-center justify-center leading-none">
                          {getEmoji(cat.nombre)}
                        </span>
                        <span className="truncate">{cat.nombre}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-xs text-slate-400 font-bold">
                    Cargando categorías...
                  </div>
                )}
              </div>

              {/* Drawer Footer */}
              <div className="border-t border-slate-150 bg-slate-50 p-4 shrink-0 flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                <span>SoyDeCix Chiclayo</span>
                <span>Versión 2.0</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ─────────────── ACCOUNT BOTTOM SHEET ─────────────── */}
      <AnimatePresence>
        {accountSheetOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setAccountSheetOpen(false)}
              className="fixed inset-0 z-[99999] bg-slate-900/60 backdrop-blur-sm md:hidden"
            />

            {/* Bottom Sheet Panel */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 240 }}
              className="fixed bottom-0 left-0 right-0 z-[100000] bg-white rounded-t-3xl shadow-2xl md:hidden overflow-hidden"
              style={{ paddingBottom: 'env(safe-area-inset-bottom, 16px)' }}
            >
              {/* Drag pill */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="h-1 w-10 rounded-full bg-slate-300" />
              </div>

              {/* Sheet Header */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
                <span className="text-sm font-black text-slate-800 uppercase tracking-wide">
                  {user ? 'Mi Cuenta' : 'Acceso'}
                </span>
                <button
                  onClick={() => setAccountSheetOpen(false)}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <div className="p-5 space-y-3">
                {user ? (
                  <>
                    {/* User info card clickable to edit profile */}
                    <div 
                      onClick={() => handleNavClick('dashboard?tab=profile')}
                      className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100/70 rounded-2xl mb-1 cursor-pointer hover:border-blue-300 transition duration-150"
                    >
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-blue-600/20 shrink-0">
                        {user.nombre.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-black text-slate-800 truncate leading-tight">
                          {user.nombre} {user.apellidos}
                        </div>
                        <div className="text-xs text-slate-500 truncate mt-0.5">{user.email}</div>
                        <span className="inline-flex items-center gap-1 mt-1.5 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                          {user.role === 'ADMIN' ? '👑 Administrador' : user.role === 'MODERADOR' ? '🛡️ Moderador' : '✓ Verificado'}
                        </span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-blue-400 shrink-0" />
                    </div>

                    {/* Mi Perfil Settings tab shortcut */}
                    <button
                      onClick={() => handleNavClick('dashboard?tab=profile')}
                      className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl bg-slate-50 hover:bg-blue-50 border border-slate-200/50 hover:border-blue-200/60 text-slate-700 hover:text-blue-700 transition active:scale-[0.98] cursor-pointer"
                    >
                      <div className="h-9 w-9 rounded-xl bg-orange-100 flex items-center justify-center shrink-0">
                        <User className="h-4.5 w-4.5 text-orange-600" />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="text-sm font-extrabold leading-tight">Mi Perfil y Contraseña</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Edita tu nombre, número y clave</div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                    </button>

                    {/* Dashboard */}
                    <button
                      onClick={() => handleNavClick('dashboard')}
                      className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl bg-slate-50 hover:bg-blue-50 border border-slate-200/50 hover:border-blue-200/60 text-slate-700 hover:text-blue-700 transition active:scale-[0.98] cursor-pointer"
                    >
                      <div className="h-9 w-9 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                        <LayoutDashboard className="h-4.5 w-4.5 text-blue-600" />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="text-sm font-extrabold leading-tight">Mis Publicaciones</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Gestiona tus anuncios</div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                    </button>

                    {/* Admin panel — only for admin/moderador */}
                    {isAdmin && (
                      <button
                        onClick={() => handleNavClick('admin')}
                        className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl bg-purple-50 hover:bg-purple-100 border border-purple-100/70 hover:border-purple-200/80 text-purple-700 transition active:scale-[0.98] cursor-pointer"
                      >
                        <div className="h-9 w-9 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
                          <ShieldAlert className="h-4.5 w-4.5 text-purple-600" />
                        </div>
                        <div className="flex-1 text-left">
                          <div className="text-sm font-extrabold leading-tight">Panel de Control</div>
                          <div className="text-[10px] text-purple-400 mt-0.5">Administración del sitio</div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-purple-400 shrink-0" />
                      </button>
                    )}

                    {/* Cerrar sesión */}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-100/70 hover:border-red-200/80 text-red-600 transition active:scale-[0.98] cursor-pointer mt-1"
                    >
                      <div className="h-9 w-9 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
                        <LogOut className="h-4.5 w-4.5 text-red-500" />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="text-sm font-extrabold leading-tight">Cerrar Sesión</div>
                        <div className="text-[10px] text-red-400 mt-0.5">Salir de tu cuenta</div>
                      </div>
                    </button>
                  </>
                ) : (
                  <>
                    {/* Not logged in */}
                    <p className="text-xs text-slate-500 text-center pb-1">
                      Inicia sesión para acceder a tu cuenta
                    </p>
                    <button
                      onClick={() => handleNavClick('auth')}
                      className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white transition active:scale-[0.98] cursor-pointer shadow-md shadow-blue-600/20"
                    >
                      <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <User className="h-4.5 w-4.5 text-white" />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="text-sm font-extrabold leading-tight">Iniciar Sesión</div>
                        <div className="text-[10px] text-blue-200 mt-0.5">Accede a tu cuenta</div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-white/70 shrink-0" />
                    </button>
                  </>
                )}
              </div>

              {/* Sheet footer spacing */}
              <div className="h-20" />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
