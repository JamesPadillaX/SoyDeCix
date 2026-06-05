import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './store/authStore';
import Navbar from './components/Navbar';
import logoSvg from './assets/logo.svg';
import Footer from './components/Footer';
import HomeView from './pages/HomeView';
import AuthView from './pages/AuthView';
import PublicarView from './pages/PublicarView';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ListingDetailView from './pages/ListingDetailView';
import LegalView from './pages/LegalView';
import HomeCix from './pages/HomeCix';
import VentasView from './pages/VentasView';
import ToastContainer, { ToastMessage } from './components/Toast';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useSearchParams, useLocation } from 'react-router-dom';

// ─── Splash screen shown while localStorage session is being restored ──────────
function AppLoadingScreen() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
        gap: '1rem',
      }}
    >
      <img
        src={logoSvg}
        alt="SoyDeCix Logo"
        style={{
          width: '72px',
          height: 'auto',
          animation: 'cix-pulse 2s infinite ease-in-out',
        }}
      />
      <p
        style={{
          color: 'rgba(255,255,255,0.9)',
          fontSize: '0.95rem',
          fontWeight: 800,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          marginTop: '0.5rem',
        }}
      >
        SoyDeCix
      </p>
      <style>{`@keyframes cix-pulse { 0%, 100% { transform: scale(1); opacity: 0.85; } 50% { transform: scale(1.1); opacity: 1; } }`}</style>
    </div>
  );
}

function MainAppShell() {
  const { user, token, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchParams] = useSearchParams();
  const globalCategory = searchParams.get('category');

  useEffect(() => {
    const path = location.pathname;
    if (path === '/') {
      document.title = 'SoyDeCix - Clasificados Gratis en Chiclayo';
    } else if (path === '/inicio') {
      document.title = 'Inicio - SoyDeCix';
    } else if (path === '/ventas') {
      document.title = 'Ventas Chiclayo - Compra y vende artículos | SoyDeCix';
    } else if (path === '/publicar') {
      document.title = 'Publicar Anuncio Gratis - SoyDeCix';
    } else if (path === '/auth') {
      document.title = 'Ingresar / Registrarse - SoyDeCix';
    } else if (path === '/dashboard') {
      document.title = 'Mi Panel de Usuario - SoyDeCix';
    } else if (path.startsWith('/admin')) {
      document.title = 'Panel de Control - SoyDeCix';
    }
  }, [location.pathname]);

  // Navigation states
  const [favorites, setFavorites] = useState<string[]>([]);

  // Toast notifications state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (type: 'success' | 'info' | 'error' | 'delete' | 'edit', title: string, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, title, message }]);

    // Auto remove after 4.5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  // Monitor or load favorite collections initially when user is successfully loaded
  const loadFavorites = async () => {
    if (!token) {
      setFavorites([]);
      return;
    }
    try {
      const res = await fetch('/api/favorites', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setFavorites(data.map((item: any) => item.id));
      }
    } catch (err) {
      // Soft logging
    }
  };

  useEffect(() => {
    loadFavorites();
  }, [token, user]);

  // Handle bookmark favorite toggle
  const handleToggleFavorite = async (id: string, e: any) => {
    if (e && e.stopPropagation) {
      e.stopPropagation(); // Stop parent triggers
    }
    if (!token) {
      alert('Inicie sesión para guardar en favoritos.');
      navigate('/auth');
      return;
    }

    try {
      const res = await fetch(`/api/listings/${id}/favorite`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.favorited) {
          setFavorites(prev => [...prev, id]);
        } else {
          setFavorites(prev => prev.filter(item => item !== id));
        }
      }
    } catch (err) {
      console.error('Favorite error:', err);
    }
  };

  const handleNavigate = (view: string) => {
    if (view === 'home') navigate('/');
    else if (view === 'dashboard') navigate('/dashboard');
    else if (view === 'admin') navigate('/admin');
    else if (view === 'auth') navigate('/auth');
    else navigate(`/legal/${view}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectListing = (id: string) => {
    navigate(`/anuncio/${id}`, { state: { fromSearch: window.location.search } });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── CRITICAL FIX: Block route evaluation while session restores from localStorage ──
  // Without this, protected routes read token===null and redirect to /auth even
  // though the user IS logged in (the localStorage read hasn't finished yet).
  if (loading) {
    return <AppLoadingScreen />;
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 font-sans antialiased text-slate-900">

      {/* Navbar Header section */}
      <Navbar
        onSelectCategory={(slug) => {
          if (slug) {
            navigate(`/?category=${encodeURIComponent(slug)}`);
          } else {
            navigate('/');
          }
        }}
      />

      {/* Main body canvas section with appropriate fluid container blocks */}
      <main className={`flex-1 mx-auto w-full pb-24 md:pb-8 ${
        location.pathname === '/inicio' ? 'pt-0' : 'max-w-7xl px-4 pt-8 sm:px-6'
      }`}>

        <Routes>
          <Route path="/" element={
            <HomeView
              onSelectListing={handleSelectListing}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              initialCategory={globalCategory}
              onCategoryChange={() => {}}
            />
          } />

          <Route path="/inicio" element={<HomeCix />} />

          <Route path="/ventas" element={
            <VentasView />
          } />

          <Route path="/publicar" element={<PublicarView />} />

          <Route path="/auth" element={
            <AuthView onSuccess={(view) => handleNavigate(view)} />
          } />

          <Route path="/dashboard" element={
            token ? (
              <UserDashboard
                onSelectListing={handleSelectListing}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                showToast={showToast}
              />
            ) : (
              <Navigate to="/auth" replace />
            )
          } />

          {/* Admin route: redirect to /auth if not logged in, to / if logged but not admin */}
          <Route path="/admin/*" element={
            !token ? (
              <Navigate to="/auth" replace />
            ) : user?.role === 'ADMIN' || user?.role === 'MODERADOR' ? (
              <AdminDashboard showToast={showToast} />
            ) : (
              <Navigate to="/" replace />
            )
          } />

          <Route path="/anuncio/:id" element={
            <ListingDetailView
              onToggleFavorite={handleToggleFavorite}
              favorites={favorites}
            />
          } />

          <Route path="/legal/:section" element={
            <LegalView />
          } />

          <Route path="/privacidad" element={<Navigate to="/legal/privacidad" replace />} />
          <Route path="/terminos" element={<Navigate to="/legal/terminos" replace />} />
          <Route path="/contacto" element={<Navigate to="/legal/contacto" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Footer copyright section */}
      <Footer />

      {/* Global Animated Toasts Layer */}
      <ToastContainer toasts={toasts} onClose={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />

    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MainAppShell />
      </AuthProvider>
    </BrowserRouter>
  );
}
