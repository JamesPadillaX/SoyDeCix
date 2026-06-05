import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, Info, Trash2, Edit3, X, Sparkles } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error' | 'delete' | 'edit';
  title: string;
  message: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onClose: (id: string) => void;
}

export default function ToastContainer({ toasts, onClose }: ToastContainerProps) {
  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 left-4 md:left-auto md:right-5 z-[9999] flex flex-col gap-3 max-w-none md:max-w-sm w-auto md:w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          let bgColor = 'bg-white/95 border-slate-200/95';
          let textColor = 'text-slate-900';
          let icon = <Info className="h-5 w-5 text-blue-500" />;
          let accentBar = 'bg-blue-500';

          switch (toast.type) {
            case 'success':
              bgColor = 'bg-emerald-950/95 border-emerald-800/50';
              textColor = 'text-emerald-50';
              icon = <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />;
              accentBar = 'bg-emerald-400';
              break;
            case 'edit':
              bgColor = 'bg-indigo-950/95 border-indigo-800/50';
              textColor = 'text-indigo-50';
              icon = <Edit3 className="h-5 w-5 text-indigo-400 shrink-0" />;
              accentBar = 'bg-indigo-400';
              break;
            case 'delete':
              bgColor = 'bg-rose-950/95 border-rose-800/50';
              textColor = 'text-rose-50';
              icon = <Trash2 className="h-5 w-5 text-rose-400 shrink-0" />;
              accentBar = 'bg-rose-400';
              break;
            case 'error':
              bgColor = 'bg-red-950/95 border-red-800/50';
              textColor = 'text-red-50';
              icon = <X className="h-5 w-5 text-red-400 shrink-0" />;
              accentBar = 'bg-red-400';
              break;
          }

          return (
            <motion.div
              layout
              key={toast.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -20, transition: { duration: 0.15 } }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className={`pointer-events-auto relative overflow-hidden rounded-2xl border p-4.5 shadow-2xl backdrop-blur-md flex items-start gap-3.5 ${bgColor} ${textColor}`}
              id={`toast-${toast.id}`}
            >
              {/* Vertical accent colored string */}
              <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${accentBar}`} />

              <div className="pt-0.5">{icon}</div>

              <div className="flex-1 space-y-1 pr-6">
                <h4 className="text-xs font-black uppercase tracking-wider leading-none">
                  {toast.title}
                </h4>
                <p className="text-[11px] font-bold opacity-85 leading-relaxed">
                  {toast.message}
                </p>
              </div>

              <button
                onClick={() => onClose(toast.id)}
                className="absolute top-3 right-3 opacity-60 hover:opacity-100 transition p-1 hover:bg-white/10 rounded-lg cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
