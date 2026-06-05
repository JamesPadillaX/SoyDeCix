import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, X } from 'lucide-react';

interface Option {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  label?: string;
  icon?: React.ReactNode;
  className?: string;
}

export default function CustomSelect({
  value,
  onChange,
  options,
  placeholder = 'Seleccionar...',
  label,
  icon,
  className = ''
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const selectedOption = options.find(opt => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  // Handle click outside to close dropdown on desktop
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Lock body scroll on mobile when drawer is open
  useEffect(() => {
    if (isOpen) {
      // Check if it's mobile view before locking
      if (window.innerWidth < 640) {
        document.body.style.overflow = 'hidden';
      }
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between h-11 px-4 bg-slate-50 border border-slate-200/85 hover:border-slate-350 focus:border-blue-500 rounded-full transition text-left cursor-pointer select-none"
      >
        <div className="flex items-center gap-2 min-w-0 flex-grow">
          {icon && <span className="shrink-0 text-slate-400">{icon}</span>}
          <span className={`text-sm font-bold truncate ${selectedOption ? 'text-slate-700' : 'text-slate-400'}`}>
            {displayLabel}
          </span>
        </div>
        <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 ml-1 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* DESKTOP DROPDOWN (sm and larger screens) */}
      {isOpen && (
        <div className="hidden sm:block absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-lg z-50 max-h-60 overflow-y-auto py-1.5 min-w-[220px] animate-fadeIn">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelect(opt.value)}
                className={`w-full text-left px-4.5 py-2 text-xs font-bold transition ${
                  isSelected 
                    ? 'bg-blue-50 text-blue-700 font-extrabold' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {/* MOBILE DRAWER (Below sm screens) */}
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <div 
            className="sm:hidden fixed inset-0 bg-slate-900/60 z-50 transition-opacity duration-300 animate-fadeIn"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Slide-up Drawer Container */}
          <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white rounded-t-[2.5rem] p-5 pb-8 z-50 max-h-[85vh] overflow-y-auto flex flex-col shadow-2xl animate-slideUp transition-all">
            
            {/* Top Drag/Indicator Bar & Title */}
            <div className="flex flex-col items-center mb-4 shrink-0">
              <div className="w-12 h-1 bg-slate-200 rounded-full mb-3" />
              <div className="flex items-center justify-between w-full px-1">
                <span className="text-xs uppercase font-black tracking-widest text-slate-400">
                  {label || 'Seleccionar opción'}
                </span>
                <button 
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-slate-100 rounded-full text-slate-400 transition"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* Scrollable Options List */}
            <div className="space-y-1.5 overflow-y-auto pr-1">
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full text-left py-3.5 px-4.5 rounded-xl transition flex items-center justify-between border ${
                      isSelected 
                        ? 'bg-blue-50 border-blue-200 text-blue-700 font-black' 
                        : 'bg-slate-50/50 border-slate-100 hover:bg-slate-50 text-slate-700 font-bold'
                    }`}
                  >
                    <span className="text-xs sm:text-sm">{opt.label}</span>
                    {isSelected && (
                      <span className="h-2 w-2 rounded-full bg-blue-600 shadow shadow-blue-500/50" />
                    )}
                  </button>
                );
              })}
            </div>
            
          </div>
        </>
      )}

    </div>
  );
}
