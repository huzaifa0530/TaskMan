import React, { useState, useEffect } from 'react';
import { MoreVertical } from 'lucide-react';

export interface MenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
  onClick: () => void;
}

interface ContextMenuProps {
  items: MenuItem[];
  children?: React.ReactNode;
  triggerAriaLabel?: string;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  items,
  children,
  triggerAriaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!open) return;

    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent && e.key !== 'Escape') return;
      setOpen(false);
    };
    const onScroll = () => setOpen(false);

    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    window.addEventListener('scroll', onScroll, true);

    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open]);

  const handleContextMenu = (e: React.MouseEvent) => {
    if (!children) return;
    e.preventDefault();
    e.stopPropagation();
    setPos({ x: e.clientX, y: e.clientY });
    setOpen(true);
  };

  const handleTriggerClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({ x: rect.right, y: rect.bottom });
    setOpen((v) => !v);
  };

  return (
    <>
      {children ? (
        <div onContextMenu={handleContextMenu} className="contents">
          {children}
        </div>
      ) : (
        <button
          type="button"
          onClick={handleTriggerClick}
          aria-label={triggerAriaLabel}
          aria-haspopup="menu"
          className="p-1.5 rounded hover:bg-slate-800/60 text-slate-400 hover:text-white transition-colors"
        >
          <MoreVertical size={16} />
        </button>
      )}

      {open && (
        <div
          role="menu"
          className="fixed z-[9999] min-w-[220px] bg-[#0D1420] border border-hud-border/80 rounded-lg shadow-[0_8px_32px_rgba(0,0,0,0.6)] py-1.5"
          style={{ left: pos.x, top: pos.y }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {items.map((item) => (
            <button
              key={item.id}
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                if (item.disabled) return;
                item.onClick();
                setOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-mono text-left transition-colors ${
                item.disabled
                  ? 'text-slate-600 cursor-not-allowed'
                  : item.danger
                  ? 'text-red-400 hover:bg-red-500/10'
                  : 'text-slate-200 hover:bg-hud-cyan/10 hover:text-hud-cyan'
              }`}
            >
              {item.icon && <span className="shrink-0">{item.icon}</span>}
              <span className="flex-1">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
};