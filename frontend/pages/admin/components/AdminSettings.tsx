import React from 'react';

interface AdminSettingsProps {
  settingsSubTab: 'headers' | 'socials' | 'legales';
  setSettingsSubTab: (tab: 'headers' | 'socials' | 'legales') => void;
  settingsSuccess: boolean;
  savingSettings: boolean;
  settingsMainTitle: string;
  setSettingsMainTitle: (val: string) => void;
  settingsMainSubtitle: string;
  setSettingsMainSubtitle: (val: string) => void;
  settingsCatHeaders: any;
  handleUpdateCatHeaderAttrib: (catName: string, attrib: 'title' | 'subtitle' | 'subcategories', val: any) => void;
  settingsInstagram: string;
  setSettingsInstagram: (val: string) => void;
  settingsTiktok: string;
  setSettingsTiktok: (val: string) => void;
  settingsWhatsapp: string;
  setSettingsWhatsapp: (val: string) => void;
  settingsPrivacidad: string;
  setSettingsPrivacidad: (val: string) => void;
  settingsTerminos: string;
  setSettingsTerminos: (val: string) => void;
  settingsContacto: string;
  setSettingsContacto: (val: string) => void;
  handleSaveSettings: (e: any) => void;
}

export default function AdminSettings({
  settingsSubTab,
  setSettingsSubTab,
  settingsSuccess,
  savingSettings,
  settingsMainTitle,
  setSettingsMainTitle,
  settingsMainSubtitle,
  setSettingsMainSubtitle,
  settingsCatHeaders,
  handleUpdateCatHeaderAttrib,
  settingsInstagram,
  setSettingsInstagram,
  settingsTiktok,
  setSettingsTiktok,
  settingsWhatsapp,
  setSettingsWhatsapp,
  settingsPrivacidad,
  setSettingsPrivacidad,
  settingsTerminos,
  setSettingsTerminos,
  settingsContacto,
  setSettingsContacto,
  handleSaveSettings
}: AdminSettingsProps) {
  return (
    <div className="space-y-8 animate-fadeIn">
      
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6">
        
        {/* Header Description Group */}
        <div className="border-b border-slate-100 pb-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-extrabold text-slate-900">
              Configuración General de la Plataforma
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Controla las cabeceras principales, administra subcategorías dinámicas, edita redes sociales y redacta políticas legales detalladas.
            </p>
          </div>
          
          {/* High Craft Subtab Selector */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-full md:w-auto shrink-0 select-none">
            <button
              type="button"
              onClick={() => setSettingsSubTab('headers')}
              className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 py-2 px-3.5 text-xs font-black uppercase tracking-wide rounded-lg transition-all duration-200 cursor-pointer ${
                settingsSubTab === 'headers' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              🖥️ Cabeceras
            </button>
            <button
              type="button"
              onClick={() => setSettingsSubTab('socials')}
              className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 py-2 px-3.5 text-xs font-black uppercase tracking-wide rounded-lg transition-all duration-200 cursor-pointer ${
                settingsSubTab === 'socials' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              📱 Redes & Footer
            </button>
            <button
              type="button"
              onClick={() => setSettingsSubTab('legales')}
              className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 py-2 px-3.5 text-xs font-black uppercase tracking-wide rounded-lg transition-all duration-200 cursor-pointer ${
                settingsSubTab === 'legales' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              ⚖️ Textos Legales
            </button>
          </div>
        </div>

        {settingsSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs font-bold animate-pulse">
            🚀 ¡Cambios guardados e implementados en toda la plataforma instantáneamente!
          </div>
        )}

        <form onSubmit={handleSaveSettings} className="space-y-6">
          
          {/* TAB SUB-SEGMENT 1: TITLES & HEADERS */}
          {settingsSubTab === 'headers' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Section A: Main Header overrides */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🖥️</span>
                  <h3 className="text-xs uppercase font-extrabold text-slate-800 tracking-wider">
                    1. Cabecera Principal de la Portada (Inicio)
                  </h3>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Título del Banner Principal</label>
                    <input 
                      type="text" 
                      required
                      value={settingsMainTitle}
                      onChange={(e) => setSettingsMainTitle(e.target.value)}
                      placeholder="Ej. Encuentra todo en Chiclayo"
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 h-11 text-xs font-bold focus:outline-none focus:border-blue-500 shadow-sm"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Subtítulo / Eslogan Descriptivo</label>
                    <textarea 
                      rows={2.5}
                      required
                      value={settingsMainSubtitle}
                      onChange={(e) => setSettingsMainSubtitle(e.target.value)}
                      placeholder="Breve explicación de las dinámicas del mercado clasificado local..."
                      className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-xs font-medium focus:outline-none focus:border-blue-500 shadow-sm leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* Section B: Category Headers & Subcategories */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 space-y-4">
                <div className="border-b border-slate-200/60 pb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📂</span>
                    <h3 className="text-xs uppercase font-extrabold text-slate-800 tracking-wider">
                      2. Cabeceras por Categoría & Subcategorías
                    </h3>
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 bg-slate-200 px-2 py-0.5 rounded-full uppercase">
                    Dinámico
                  </span>
                </div>
                <p className="text-[11px] text-slate-505 leading-relaxed font-normal">
                  Define qué títulos de bienvenida asignas cuando el usuario entra a filtros dedicados, y qué subcategorías están habilitadas para clasificar anuncios. (Separa subcategorías mediante comas).
                </p>

                <div className="grid grid-cols-1 gap-4.5 pt-2">
                  {['EMPLEOS', 'ALQUILERES', 'NEGOCIOS', 'SERVICIOS', 'EVENTOS', 'PROMOCIONES'].map(cat => {
                    const info = settingsCatHeaders[cat] || { title: '', subtitle: '', subcategories: [] };
                    return (
                      <div key={cat} className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-sm space-y-3 hover:border-slate-300 transition duration-150">
                        <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-100 px-2.5 py-1 text-[9px] font-black tracking-wider text-blue-700 uppercase">
                            Categoría: {cat}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Título Personalizado de Vista</label>
                            <input 
                              type="text" 
                              placeholder="Ej. Ofertas Laborales en Chiclayo"
                              value={info.title}
                              onChange={(e) => handleUpdateCatHeaderAttrib(cat, 'title', e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 h-8.5 text-xs font-semibold focus:outline-none focus:border-blue-500 hover:bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Subtítulo Personalizado</label>
                            <input 
                              type="text" 
                              placeholder="Ej. Encuentra tu próximo empleo."
                              value={info.subtitle}
                              onChange={(e) => handleUpdateCatHeaderAttrib(cat, 'subtitle', e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 h-8.5 text-xs font-medium focus:outline-none focus:border-blue-500 hover:bg-white"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
                            Subcategorías (separadas por coma)
                          </label>
                          <input 
                            type="text" 
                            placeholder="Ej. Tiempo Completo, Medio Tiempo, Remoto, Prácticas"
                            value={info.subcategories?.join(', ') || ''}
                            onChange={(e) => handleUpdateCatHeaderAttrib(cat, 'subcategories', e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 h-8.5 text-xs font-bold focus:outline-none placeholder-slate-350"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB SUB-SEGMENT 2: SOCIAL PLATFORMS */}
          {settingsSubTab === 'socials' && (
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 space-y-6 animate-fadeIn">
              
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <span className="text-lg">📱</span>
                <div>
                  <h3 className="text-xs uppercase font-extrabold text-slate-800 tracking-wider">
                    3. Redes Sociales & Soporte (Pie de Página)
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium">Habilita links oficiales de comunidad para conectar con tus redes de tráfico en el footer.</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1">
                <div className="bg-white p-4.5 rounded-xl border border-slate-200 space-y-2">
                  <label className="block text-[10px] uppercase font-black text-orange-600">Instagram URL</label>
                  <input 
                    type="url" 
                    value={settingsInstagram}
                    onChange={(e) => setSettingsInstagram(e.target.value)}
                    placeholder="https://instagram.com/tu_marca"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-10 text-xs font-semibold focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                  <p className="text-[9px] text-slate-400">Enlace directo al perfil para abrir en pestaña nueva.</p>
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-slate-200 space-y-2">
                  <label className="block text-[10px] uppercase font-black text-slate-800">TikTok URL / Usuario</label>
                  <input 
                    type="url" 
                    value={settingsTiktok}
                    onChange={(e) => setSettingsTiktok(e.target.value)}
                    placeholder="https://tiktok.com/@tu_cuenta"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-10 text-xs font-semibold focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                  <p className="text-[9px] text-slate-400">Enlace directo al perfil oficial o de marca.</p>
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-slate-200 space-y-2">
                  <label className="block text-[10px] uppercase font-black text-emerald-600">WhatsApp Soporte Oficial</label>
                  <input 
                    type="url" 
                    value={settingsWhatsapp}
                    onChange={(e) => setSettingsWhatsapp(e.target.value)}
                    placeholder="https://wa.me/51900000000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-10 text-xs font-semibold focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                  <p className="text-[9px] text-slate-400">Enlace directo a chat para resolver dudas generales.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB SUB-SEGMENT 3: DETAILED LEGAL CLAUSES */}
          {settingsSubTab === 'legales' && (
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 space-y-6 animate-fadeIn">
              
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <span className="text-lg">⚖️</span>
                <div>
                  <h3 className="text-xs uppercase font-extrabold text-slate-800 tracking-wider">
                    4. Textos Legales Detallados & Términos de Servicio (Páginas Dedicadas)
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium">Cada documento redactado se mostrará en una sección de página completa limpia e independiente para mayor claridad.</p>
                </div>
              </div>
              
              <div className="space-y-6 pt-1">
                <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2 shadow-sm">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-50">
                    <span className="text-xs font-extrabold text-slate-850">Sección: Política de Privacidad</span>
                    <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase">Página Separada</span>
                  </div>
                  <textarea 
                    rows={8}
                    required
                    value={settingsPrivacidad}
                    onChange={(e) => setSettingsPrivacidad(e.target.value)}
                    placeholder="Redacta la política detallada de almacenamiento y tratamiento de datos..."
                    className="w-full bg-slate-55 border border-slate-200 rounded-xl p-4 text-xs font-medium focus:outline-none focus:border-blue-500 focus:bg-white leading-relaxed font-sans"
                  />
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2 shadow-sm">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-50">
                    <span className="text-xs font-extrabold text-slate-850">Sección: Términos y Condiciones</span>
                    <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase">Página Separada</span>
                  </div>
                  <textarea 
                    rows={8}
                    required
                    value={settingsTerminos}
                    onChange={(e) => setSettingsTerminos(e.target.value)}
                    placeholder="Determina los límites de responsabilidad, exclusiones y prohibiciones de uso..."
                    className="w-full bg-slate-55 border border-slate-200 rounded-xl p-4 text-xs font-medium focus:outline-none focus:border-blue-500 focus:bg-white leading-relaxed font-sans"
                  />
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2 shadow-sm">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-50">
                    <span className="text-xs font-extrabold text-slate-850">Sección: Información de Contacto y Soporte</span>
                    <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase">Página Separada</span>
                  </div>
                  <textarea 
                    rows={8}
                    required
                    value={settingsContacto}
                    onChange={(e) => setSettingsContacto(e.target.value)}
                    placeholder="Indica correos electrónicos oficiales, horarios de respuesta y procedimientos de reporte..."
                    className="w-full bg-slate-55 border border-slate-200 rounded-xl p-4 text-xs font-medium focus:outline-none focus:border-blue-500 focus:bg-white leading-relaxed font-sans"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button 
              type="submit"
              disabled={savingSettings}
              className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 px-8 py-3.5 text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-indigo-500/10 transition active:scale-95 cursor-pointer shrink-0"
            >
              {savingSettings ? 'Guardando Ajustes...' : 'Guardar y Publicar Ajustes'}
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}
