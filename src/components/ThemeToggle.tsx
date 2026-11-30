import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion } from 'motion/react';

interface ThemeToggleProps {
  theme: 'light' | 'dark';
  onChange: (theme: 'light' | 'dark') => void;
  className?: string;
  isCollapsed?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onChange, className, isCollapsed = false }) => {
  if (isCollapsed) {
    return (
      <div className={cn("flex flex-col items-center gap-2 py-2 px-1 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/40 dark:border-slate-700/30 transition-all duration-300", className)}>
        <button
          type="button"
          onClick={() => onChange('light')}
          className={cn(
            "p-2 rounded-lg transition-all duration-300 relative",
            theme === 'light' 
              ? "text-amber-500 bg-white dark:bg-slate-700 shadow-sm" 
              : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
          )}
          title="Modo Claro"
        >
          <Sun size={16} className="font-extrabold" />
        </button>
        <button
          type="button"
          onClick={() => onChange('dark')}
          className={cn(
            "p-2 rounded-lg transition-all duration-300 relative",
            theme === 'dark' 
              ? "text-indigo-400 bg-white dark:bg-slate-700 shadow-sm" 
              : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
          )}
          title="Modo Escuro"
        >
          <Moon size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className={cn(
      "relative flex items-center p-1 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/40 w-full transition-all duration-300",
      className
    )}>
      {/* Sliding background pill */}
      <div 
        className={cn(
          "absolute top-1 bottom-1 rounded-lg bg-white dark:bg-slate-700 shadow-sm border border-slate-200/30 dark:border-slate-600/30 transition-all duration-300 ease-out",
          theme === 'light' ? "left-1 w-[calc(50%-4px)]" : "left-[calc(50%+2px)] w-[calc(50%-4px)]"
        )}
      />

      <button
        type="button"
        onClick={() => onChange('light')}
        className={cn(
          "flex-1 z-10 py-1.5 px-3 rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-all duration-300 cursor-pointer",
          theme === 'light' 
            ? "text-amber-600 dark:text-amber-400" 
            : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
        )}
      >
        <Sun size={14} className={cn("transition-transform duration-300", theme === 'light' && "rotate-12")} />
        <span>Claro</span>
      </button>

      <button
        type="button"
        onClick={() => onChange('dark')}
        className={cn(
          "flex-1 z-10 py-1.5 px-3 rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-all duration-300 cursor-pointer",
          theme === 'dark' 
            ? "text-indigo-600 dark:text-indigo-400" 
            : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
        )}
      >
        <Moon size={14} className={cn("transition-transform duration-300", theme === 'dark' && "scale-110")} />
        <span>Escuro</span>
      </button>
    </div>
  );
};
