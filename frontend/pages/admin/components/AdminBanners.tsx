import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, UserCheck } from 'lucide-react';
import { Banner } from '../../../types';
import CustomSelect from '../../../components/CustomSelect';

interface AdminBannersProps {
  banners: Banner[];
  editingBannerId: string | null;
  bannerTitle: string;
  setBannerTitle: (title: string) => void;
  bannerUrl: string;
  setBannerUrl: (url: string) => void;
  bannerTarget: string;
  setBannerTarget: (target: string) => void;
  bannerPosition: string;
  setBannerPosition: (pos: string) => void;
  bannerActivo: boolean;
  setBannerActivo: (active: boolean) => void;
  bannerSuccess: boolean;
  handleCreateBanner: (e: any) => void;
  handleCancelEditBanner: () => void;
  handleStartEditBanner: (banner: Banner) => void;
  handleDeleteBanner: (id: string) => void;
  handleBannerFileSelect: (e: any) => void;
  handlePreloadBannerUrl: (pos: string) => void;
}

export default function AdminBanners({
  banners,
  editingBannerId,
  bannerTitle,
  setBannerTitle,
  bannerUrl,
  setBannerUrl,
  bannerTarget,
  setBannerTarget,
  bannerPosition,
  setBannerPosition,
  bannerActivo,
  setBannerActivo,
  bannerSuccess,
  handleCreateBanner,
  handleCancelEditBanner,
  handleStartEditBanner,
  handleDeleteBanner,
  handleBannerFileSelect,
  handlePreloadBannerUrl
}: AdminBannersProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
      
      {/* Left Column: Form to create or edit sponsor banner */}
      <div className="md:col-span-1 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="border-b border-slate-150 pb-2 flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-extrabold text-slate-800">
            {editingBannerId ? 'Editar Banner Patrocinado' : 'Crear Banner Patrocinado'}
          </h3>
          {editingBannerId && (
            <button
              type="button"
              onClick={handleCancelEditBanner}
              className="px-2 py-1 text-[10px] font-extrabold text-slate-500 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded transition cursor-pointer"
            >
              Cancelar
            </button>
          )}
        </div>
        
        {bannerSuccess && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 rounded-lg text-xs font-semibold leading-none">
            ¡Banner guardado correctamente!
          </div>
        )}

        <form onSubmit={handleCreateBanner} className="space-y-4">
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Título publicitario</label>
            <input 
              type="text"
              required
              placeholder="Ej. ¡Lleva 3 Kingkones a precio de 2!"
              value={bannerTitle}
              onChange={(e) => setBannerTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Posición del Banner</label>
            <CustomSelect
              value={bannerPosition}
              onChange={(val) => {
                setBannerPosition(val);
              }}
              options={[
                { value: 'BANNER_SUPERIOR', label: 'Superior (Top Header, 1200x200)' },
                { value: 'BANNER_LATERAL', label: 'Lateral (Sponsor Box, 600x400)' },
                { value: 'BANNER_HOME', label: 'Grid Central (Middle, 1200x300)' },
              ]}
              placeholder="Seleccionar posición..."
              label="Posición del Banner"
            />
          </div>

          {/* Banner image selector */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
            <span className="block text-[10px] uppercase font-bold text-slate-500">Imagen del Banner</span>
            
            {/* File Picker */}
            <div className="space-y-1">
              <span className="block text-[9px] text-slate-400 font-extrabold uppercase">Seleccionar Archivo Local</span>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleBannerFileSelect}
                className="block w-full text-[10px] text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-xl file:border-0 file:text-[10px] file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
              />
            </div>

            <div className="text-center text-[9px] text-slate-400 font-bold">— O enlace URL manual —</div>

            {/* Text input backup */}
            <div className="flex gap-1.5">
              <input 
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={bannerUrl.startsWith('data:') ? '' : bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
                className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
              />
              <button 
                type="button"
                onClick={() => handlePreloadBannerUrl(bannerPosition)}
                className="px-2 bg-white text-slate-600 rounded-lg text-[10px] font-bold border border-slate-200 hover:bg-slate-50 whitespace-nowrap"
                title="Generar enlace de muestra"
              >
                Muestra
              </button>
            </div>

            {bannerUrl && (
              <div className="pt-1.5 border-t border-slate-200">
                <span className="block text-[9px] uppercase font-bold text-slate-400">Vista Previa:</span>
                <img 
                  src={bannerUrl} 
                  alt="Vista previa banner" 
                  referrerPolicy="no-referrer"
                  className="mt-1 h-14 w-full object-cover rounded-lg border border-slate-100 bg-white"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Enlace Redirección (Opcional)</label>
            <input 
              type="text"
              placeholder="Ej. /promociones o /dashboard"
              value={bannerTarget}
              onChange={(e) => setBannerTarget(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-blue-500"
            />
          </div>

          {editingBannerId && (
            <div className="flex items-center gap-2 py-1 bg-slate-50 border border-slate-200 rounded-xl px-3">
              <input 
                type="checkbox"
                id="bannerActivoCheckbox"
                checked={bannerActivo}
                onChange={(e) => setBannerActivo(e.target.checked)}
                className="h-4.5 w-4.5 text-blue-600 border-slate-300 rounded cursor-pointer"
              />
              <label htmlFor="bannerActivoCheckbox" className="text-xs text-slate-700 font-bold cursor-pointer select-none">
                ¿Banner Activo / Visible?
              </label>
            </div>
          )}

          <button 
            type="submit"
            className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl cursor-pointer active:scale-98 transition"
          >
            {editingBannerId ? 'Guardar Cambios del Banner' : 'Publicar Banner'}
          </button>
        </form>
      </div>

      {/* Right Column: List and status of banners (Monetizations) */}
      <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h3 className="font-display text-sm font-extrabold text-slate-800 border-b border-slate-50 pb-2 flex justify-between items-center">
          <span>Banners Comerciales ({banners.length})</span>
          <span className="text-[10px] font-bold text-slate-400">GESTOR ACTIVO</span>
        </h3>

        <div className="space-y-3 text-xs font-semibold text-slate-600">
          <AnimatePresence mode="popLayout">
            {banners.map(b => (
              <motion.div 
                key={b.id} 
                layout
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -15 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="rounded-xl border border-slate-150 p-3 bg-slate-50/60 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img 
                    src={b.imageUrl} 
                    alt={b.titulo} 
                    referrerPolicy="no-referrer"
                    className="h-11 w-18 object-cover rounded-lg bg-slate-200 border border-slate-100 shrink-0" 
                  />
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-800 truncate" title={b.titulo}>{b.titulo}</h4>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-[9px] uppercase font-black text-blue-600 bg-blue-50 border border-blue-100/55 px-1.5 py-0.5 rounded">
                        {b.posicion}
                      </span>
                      <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                        b.activo ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {b.activo ? 'Activo' : 'Pausado'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {/* Edit Banner Button */}
                  <button 
                    onClick={() => handleStartEditBanner(b)}
                    className="text-slate-500 hover:text-blue-600 p-1.5 hover:bg-blue-50 rounded transition cursor-pointer"
                    title="Editar banner comercial"
                  >
                    <UserCheck className="h-4 w-4 text-blue-600" />
                  </button>

                  <button 
                    onClick={() => handleDeleteBanner(b.id)}
                    className="text-slate-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded transition cursor-pointer"
                    title="Remover banner"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {banners.length === 0 && <p className="text-center py-10 text-slate-400 font-medium bg-slate-50/40 rounded-xl border border-dashed border-slate-200">Ningún anuncio de banner comercial registrado.</p>}
        </div>
      </div>

    </div>
  );
}
