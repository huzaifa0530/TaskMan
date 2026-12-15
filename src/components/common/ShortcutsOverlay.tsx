import React, { useEffect } from 'react';
import { X, Keyboard, Command } from 'lucide-react';

interface ShortcutsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsOverlay: React.FC<ShortcutsOverlayProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOpen && e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shortcuts = [
    { key: '1', desc: 'Jump to Main Dashboard' },
    { key: '2', desc: 'Jump to Processes View' },
    { key: '3', desc: 'Jump to Performance Telemetry' },
    { key: '4', desc: 'Jump to Application History' },
    { key: '5', desc: 'Jump to Startup Boot Apps' },
    { key: '6', desc: 'Jump to User Sessions' },
    { key: '7', desc: 'Jump to System Services' },
    // { key: '8', desc: 'Jump to Details Inspector' },
    { key: 'Esc', desc: 'Return to Dashboard / Close Panels / Deselect' },
    { key: '/', desc: 'Quick focus search input filter' },
    { key: 'Space / Enter', desc: 'Inspect card / Expand properties / Trigger action' },
    { key: 'Tab / Shift+Tab', desc: 'Full sequential card and button focus navigation' },
    { key: '?', desc: 'Toggle this keyboard shortcut helper' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-xl bg-[#0D1420] border border-hud-border/90  shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(0,229,255,0.2)] overflow-hidden flex flex-col hud-chamfer" style={{height:"90vh"}}>
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            
            <h2 className="text-base font-bold font-hud tracking-wide text-white uppercase">
              KEYBOARD NAVIGATION
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close shortcuts"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-2.5 max-h-[70vh] overflow-y-auto">
          {shortcuts.map((sc) => (
            <div
              key={sc.key}
              className="flex items-center justify-between p-2.5 bg-canvas border border-hud-border/50 text-xs"
            >
              <span className="text-slate-300 font-sans">{sc.desc}</span>
              <kbd className="px-2.5 py-1 bg-[#121C2D] border border-hud-cyan/40 text-hud-cyan font-mono font-bold text-[11px] shadow-[0_0_8px_rgba(0,229,255,0.2)]">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="px-6 py-3 border-t border-hud-border/60 bg-[#070B12]/80 text-center text-slate-400 text-xs font-mono">
          Press <kbd className="text-hud-cyan">Esc</kbd> anytime to dismiss
        </div>
      </div>
    </div>
  );
};
