import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  PlusCircle, 
  Trash2, 
  Edit3, 
  Megaphone, 
  AlertTriangle, 
  Info, 
  Calendar,
  X,
  Plus,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Noticia {
  id: string;
  tipo: 'NOVEDAD' | 'PROBLEMA' | 'INFO' | 'EVENTO';
  titulo: string;
  contenido: string;
  fecha: string;
  autor: string;
}

interface AdminNotificationsProps {
  token: string | null;
  showToast?: (type: 'success' | 'info' | 'error' | 'delete' | 'edit', title: string, message: string) => void;
}

export default function AdminNotifications({ token, showToast }: AdminNotificationsProps) {
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal / Form state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tipo, setTipo] = useState<'NOVEDAD' | 'PROBLEMA' | 'INFO' | 'EVENTO'>('NOVEDAD');
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [autor, setAutor] = useState('');

  const fetchNoticias = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNoticias(data);
      }
    } catch (err) {
      console.error('Error loading notices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNoticias();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setTipo('NOVEDAD');
    setTitulo('');
    setContenido('');
    setAutor('Soporte SoyDeCix');
    setModalOpen(true);
  };

  const openEditModal = (n: Noticia) => {
    setEditingId(n.id);
    setTipo(n.tipo);
    setTitulo(n.titulo);
    setContenido(n.contenido);
    setAutor(n.autor);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo || !contenido) {
      if (showToast) showToast('error', 'Campos requeridos', 'Por favor complete el título y contenido.');
      return;
    }

    try {
      const url = editingId 
        ? `/api/admin/notifications/${editingId}`
        : '/api/admin/notifications';
      
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ tipo, titulo, contenido, autor })
      });

      const data = await res.json();

      if (res.ok) {
        if (editingId) {
          setNoticias(prev => prev.map(n => n.id === editingId ? data.noticia : n));
          if (showToast) showToast('edit', 'Aviso Actualizado', 'El aviso comunitario ha sido modificado con éxito.');
        } else {
          setNoticias(prev => [data.noticia, ...prev]);
          if (showToast) showToast('success', 'Aviso Registrado', 'El nuevo aviso ha sido publicado en el portal.');
        }
        setModalOpen(false);
      } else {
        if (showToast) {
          showToast('error', 'Error al registrar', data.error || 'No se pudo guardar la notificación.');
        }
      }
    } catch (err: any) {
      console.error(err);
      if (showToast) {
        showToast('error', 'Error de red', 'Error de red al registrar la notificación.');
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Está seguro de que desea eliminar este aviso definitivamente?')) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/notifications/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();

      if (res.ok) {
        setNoticias(prev => prev.filter(n => n.id !== id));
        if (showToast) showToast('delete', 'Aviso Eliminado', 'El aviso ha sido retirado de la plataforma.');
      } else {
        if (showToast) {
          showToast('error', 'Error al eliminar', data.error || 'No se pudo eliminar el aviso.');
        }
      }
    } catch (err) {
      console.error(err);
      if (showToast) {
        showToast('error', 'Error de conexión', 'No se pudo completar la solicitud de eliminación.');
      }
    }
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case 'NOVEDAD':
        return <Megaphone className="h-4.5 w-4.5 text-blue-600" />;
      case 'PROBLEMA':
        return <AlertTriangle className="h-4.5 w-4.5 text-rose-600" />;
      case 'EVENTO':
        return <Calendar className="h-4.5 w-4.5 text-purple-600" />;
      default:
        return <Info className="h-4.5 w-4.5 text-slate-650" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn">
      {/* Header and Add Button */}
      <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
            <Bell className="h-4 w-4 text-blue-500" />
            Gestión de Avisos y Novedades del Portal
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Administra alertas, caídas de servidor, novedades y comunicados dirigidos al portal comunitario SoyDeCix.
          </p>
        </div>

        <button 
          onClick={openAddModal}
          className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition active:scale-95 cursor-pointer shadow shadow-blue-600/10"
        >
          <Plus className="h-4 w-4" /> Agregar Nota
        </button>
      </div>

      {/* Main List */}
      <div className="p-6">
        {loading ? (
          <div className="py-12 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            <p className="text-xs text-slate-400 mt-2.5 font-bold">Consultando base de avisos comunitarios...</p>
          </div>
        ) : noticias.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            Ningún aviso comunitario registrado en el portal.
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {noticias.map((n) => (
                <motion.div 
                  key={n.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -15 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className={`rounded-xl border p-4.5 flex items-start gap-4 transition min-w-0 ${
                    n.tipo === 'PROBLEMA' ? 'border-rose-250 bg-rose-50/20' : 'border-slate-200'
                  }`}
                >
                  <div className="h-9 w-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                    {getTipoIcon(n.tipo)}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                        n.tipo === 'NOVEDAD' ? 'bg-blue-100 text-blue-800' :
                        n.tipo === 'PROBLEMA' ? 'bg-rose-100 text-rose-800' :
                        n.tipo === 'EVENTO' ? 'bg-purple-100 text-purple-800' :
                        'bg-slate-100 text-slate-800'
                      }`}>
                        {n.tipo}
                      </span>
                      <span className="text-[10px] text-slate-450 font-bold">{n.fecha}</span>
                      <span className="text-[10px] text-slate-400">• Por {n.autor}</span>
                    </div>

                    <h3 className="font-display font-extrabold text-slate-900 text-sm leading-snug">
                      {n.titulo}
                    </h3>
                    <p className="text-xs text-slate-600 font-normal leading-relaxed whitespace-pre-wrap break-words">
                      {n.contenido}
                    </p>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-1.5 shrink-0 self-start">
                    <button 
                      onClick={() => openEditModal(n)}
                      className="h-8 w-8 rounded-lg border border-slate-200 hover:bg-slate-50 hover:text-blue-600 flex items-center justify-center transition text-slate-550 cursor-pointer"
                      title="Editar aviso"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button 
                      onClick={() => handleDelete(n.id)}
                      className="h-8 w-8 rounded-lg border border-slate-200 hover:bg-red-50 hover:text-red-600 flex items-center justify-center transition text-slate-450 cursor-pointer"
                      title="Eliminar aviso"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Editor Modal */}
      <AnimatePresence>
        {modalOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[99999]"
              onClick={() => setModalOpen(false)}
            />

            {/* Modal Dialog */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 sm:inset-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[500px] max-h-[90vh] overflow-y-auto bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 z-[100000] space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="font-display text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Megaphone className="h-4.5 w-4.5 text-blue-500" />
                  {editingId ? 'Editar aviso comunitario' : 'Crear nuevo aviso comunitario'}
                </h3>
                <button 
                  onClick={() => setModalOpen(false)}
                  className="p-1 hover:bg-slate-100 rounded-full text-slate-400 transition cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-slate-650">
                <div className="grid grid-cols-2 gap-4">
                  {/* Type select */}
                  <div>
                    <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5 tracking-wider">Tipo de Nota</label>
                    <select
                      value={tipo}
                      onChange={(e: any) => setTipo(e.target.value)}
                      className="h-10 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-extrabold text-slate-700 cursor-pointer"
                    >
                      <option value="NOVEDAD">✨ NOVEDAD</option>
                      <option value="PROBLEMA">⚠️ INCIDENCIA / PROBLEMA</option>
                      <option value="INFO">ℹ️ INFORMACIÓN</option>
                      <option value="EVENTO">📅 EVENTO</option>
                    </select>
                  </div>

                  {/* Author input */}
                  <div>
                    <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5 tracking-wider">Autor / Firma</label>
                    <input
                      type="text"
                      placeholder="Ej. Soporte SoyDeCix"
                      value={autor}
                      onChange={(e) => setAutor(e.target.value)}
                      className="h-10 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-bold"
                    />
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5 tracking-wider">Título del Aviso</label>
                  <input
                    type="text"
                    placeholder="Ej. Cambio de servidor programado para mañana"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    className="h-10 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-bold"
                    required
                  />
                </div>

                {/* Content */}
                <div>
                  <label className="block text-[10px] uppercase font-black text-slate-400 mb-1.5 tracking-wider">Contenido del Aviso</label>
                  <textarea
                    rows={4}
                    placeholder="Describe los detalles del aviso de forma clara..."
                    value={contenido}
                    onChange={(e) => setContenido(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-normal leading-relaxed"
                    required
                  />
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="h-10 px-5 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-slate-600 transition active:scale-95 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="h-10 px-6 bg-blue-600 hover:bg-blue-700 text-white font-extrabold uppercase tracking-wider rounded-xl transition active:scale-95 cursor-pointer flex items-center gap-1.5"
                  >
                    {editingId ? 'Guardar Cambios' : 'Publicar Nota'}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
