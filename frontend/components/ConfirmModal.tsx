import { X, AlertTriangle } from 'lucide-react';
import { useEffect } from 'react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Eliminar',
  cancelText = 'Cancelar',
  danger = true
}: ConfirmModalProps) {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay Backdrop */}
      <div 
        onClick={onCancel}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300 animate-fadeIn"
      />

      {/* Modal Box */}
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white p-6 shadow-2xl border border-slate-100 transition-all duration-300 transform scale-100 animate-zoomIn z-10 space-y-6">
        
        {/* Header decoration */}
        <div className="flex items-start gap-4">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
            danger ? 'bg-red-50 text-red-650' : 'bg-amber-50 text-amber-600'
          }`}>
            <AlertTriangle className="h-6 w-6" />
          </div>

          <div className="space-y-1.5 flex-1">
            <h3 className="font-display text-lg font-black text-slate-900 leading-tight">
              {title}
            </h3>
            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
              {message}
            </p>
          </div>

          <button 
            onClick={onCancel}
            className="text-slate-405 hover:text-slate-700 hover:bg-slate-50 p-1.5 rounded-full transition"
            title="Cerrar"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Buttons Action bar */}
        <div className="flex items-center gap-3 justify-end pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-full text-xs font-bold text-slate-600 transition active:scale-95 cursor-pointer"
          >
            {cancelText}
          </button>
          
          <button
            type="button"
            onClick={() => {
              onConfirm();
            }}
            className={`px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-wider text-white shadow-md transition active:scale-95 cursor-pointer ${
              danger 
                ? 'bg-red-600 hover:bg-red-700 shadow-red-500/10 hover:shadow-red-500/20' 
                : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/10'
            }`}
          >
            {confirmText}
          </button>
        </div>

      </div>
    </div>
  );
}
