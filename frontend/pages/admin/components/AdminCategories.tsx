import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlusCircle, Tag, UserCheck, Trash2 } from 'lucide-react';

interface AdminCategoriesProps {
  categoriesDetailed: any[];
  editingCategoryId: string | null;
  catFormNombre: string;
  setCatFormNombre: (val: string) => void;
  catFormSlug: string;
  setCatFormSlug: (val: string) => void;
  catFormDescripcion: string;
  setCatFormDescripcion: (val: string) => void;
  catFormIcono: string;
  setCatFormIcono: (val: string) => void;
  catFormTitle: string;
  setCatFormTitle: (val: string) => void;
  catFormSubtitle: string;
  setCatFormSubtitle: (val: string) => void;
  catFormSubcategoriesText: string;
  setCatFormSubcategoriesText: (val: string) => void;
  catSuccess: string | null;
  catError: string | null;
  handleCreateOrUpdateCategory: (e: any) => void;
  handleCancelEditCategory: () => void;
  handleStartEditCategory: (cat: any) => void;
  handleDeleteCategory: (id: string, name: string) => void;
}

export default function AdminCategories({
  categoriesDetailed,
  editingCategoryId,
  catFormNombre,
  setCatFormNombre,
  catFormSlug,
  setCatFormSlug,
  catFormDescripcion,
  setCatFormDescripcion,
  catFormIcono,
  setCatFormIcono,
  catFormTitle,
  setCatFormTitle,
  catFormSubtitle,
  setCatFormSubtitle,
  catFormSubcategoriesText,
  setCatFormSubcategoriesText,
  catSuccess,
  catError,
  handleCreateOrUpdateCategory,
  handleCancelEditCategory,
  handleStartEditCategory,
  handleDeleteCategory
}: AdminCategoriesProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
      
      {/* Left Column: Form to create or edit a category */}
      <div className="md:col-span-1 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="border-b border-slate-150 pb-2 flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-extrabold text-slate-800">
            {editingCategoryId ? 'Editar Categoría' : 'Crear Categoría'}
          </h3>
          {editingCategoryId && (
            <button
              type="button"
              onClick={handleCancelEditCategory}
              className="px-2 py-1 text-[10px] font-extrabold text-slate-500 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded transition cursor-pointer"
            >
              Cancelar
            </button>
          )}
        </div>

        {catSuccess && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 rounded-lg text-xs font-semibold leading-relaxed">
            {catSuccess}
          </div>
        )}

        {catError && (
          <div className="bg-red-50 border border-red-100 text-red-700 p-3 rounded-lg text-xs font-semibold leading-relaxed">
            {catError}
          </div>
        )}

        <form onSubmit={handleCreateOrUpdateCategory} className="space-y-4">
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Nombre Técnico (Categoría)</label>
            <input 
              type="text"
              required
              placeholder="Ej. EMPLEOS, ALQUILERES"
              value={catFormNombre}
              onChange={(e) => {
                setCatFormNombre(e.target.value);
                if (!editingCategoryId) {
                  setCatFormSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                }
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 font-bold"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Slug URL única</label>
            <input 
              type="text"
              required
              placeholder="ej. empleos, alquileres"
              value={catFormSlug}
              onChange={(e) => setCatFormSlug(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Descripción corta de base de datos</label>
            <textarea 
              placeholder="Descripción de la categoría para auditoría..."
              value={catFormDescripcion}
              onChange={(e) => setCatFormDescripcion(e.target.value)}
              className="w-full h-16 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 resize-none font-semibold text-slate-650"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Icono de Lucide (Nombre)</label>
            <input 
              type="text"
              placeholder="Ej. Briefcase, Home, Tag, Sparkles"
              value={catFormIcono}
              onChange={(e) => setCatFormIcono(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-3">
            <span className="block text-[10px] uppercase font-bold text-slate-500">Cabeceras y SEO (Configuraciones)</span>
            
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Título de Encabezado Comercial</label>
              <input 
                type="text"
                placeholder="Ej. Bolsa de Trabajo de Chiclayo"
                value={catFormTitle}
                onChange={(e) => setCatFormTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 text-slate-700 font-semibold"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Subtítulo Descriptivo de Página</label>
              <input 
                type="text"
                placeholder="Ej. Encuentra las mejores ofertas de empleo..."
                value={catFormSubtitle}
                onChange={(e) => setCatFormSubtitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 text-slate-700 font-semibold"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3">
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Subcategorías (Separadas por comas)</label>
            <input 
              type="text"
              placeholder="Ej. Trabajo remoto, Tiempo completo, Prácticas"
              value={catFormSubcategoriesText}
              onChange={(e) => setCatFormSubcategoriesText(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 font-semibold text-slate-700"
            />
            <span className="block text-[9px] text-slate-400 font-medium mt-1 leading-normal">
              Escriba las subcategorías que el usuario podrá seleccionar.
            </span>
          </div>

          <button 
            type="submit"
            className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl cursor-pointer active:scale-98 transition flex items-center justify-center gap-1.5"
          >
            <PlusCircle className="h-4 w-4" />
            {editingCategoryId ? 'Guardar Cambios de Categoría' : 'Publicar Categoría'}
          </button>
        </form>
      </div>

      {/* Right Column: List of categories */}
      <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="border-b border-slate-50 pb-2 flex justify-between items-center">
          <h3 className="font-display text-sm font-extrabold text-slate-800">
            Categorías Existentes y Sus Subcategorías ({categoriesDetailed.length})
          </h3>
          <span className="text-[10px] font-bold text-slate-400">GESTOR DE PUBLICACIONES</span>
        </div>

        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {categoriesDetailed.map((cat: any) => (
              <motion.div 
                key={cat.id} 
                layout
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -15 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="rounded-2xl border border-slate-150 p-4 bg-slate-50/50 hover:bg-slate-50 transition space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                      <Tag className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-slate-800 text-sm">{cat.nombre}</h4>
                        <span className="text-[10px] font-mono bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">
                          /{cat.slug}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-semibold mt-0.5 leading-normal">
                        {cat.title} — <span className="font-medium text-slate-400">{cat.subtitle}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button 
                      type="button"
                      onClick={() => handleStartEditCategory(cat)}
                      className="bg-white border border-slate-200 text-blue-600 hover:bg-blue-50 p-2 rounded-xl transition cursor-pointer"
                      title="Editar Categoría"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                    </button>
                    
                    <button 
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id, cat.nombre)}
                      className="bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-xl transition cursor-pointer"
                      title="Eliminar Categoría"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Subcategories list */}
                <div className="bg-white rounded-xl border border-slate-100 p-3 space-y-2">
                  <span className="block text-[9px] uppercase font-black text-slate-400 tracking-wider">
                    Subcategorías de este grupo ({cat.subcategories?.length || 0}):
                  </span>
                  
                  {cat.subcategories && cat.subcategories.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      <AnimatePresence mode="popLayout">
                        {cat.subcategories.map((sub: string, idx: number) => (
                          <motion.span 
                            key={`${cat.id}-sub-${sub}-${idx}`} 
                            layout
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.15 }}
                            className="text-[10px] bg-slate-100 border border-slate-200/60 text-slate-700 font-semibold px-2 py-0.5 rounded-lg inline-block"
                          >
                            {sub}
                          </motion.span>
                        ))}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-400 italic">Ninguna subcategoría configurada para este tablón.</p>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {categoriesDetailed.length === 0 && <p className="text-center py-12 text-slate-400 font-semibold border border-dashed border-slate-200 rounded-2xl bg-slate-50/20">Ninguna categoría comercial registrada.</p>}
        </div>
      </div>

    </div>
  );
}
