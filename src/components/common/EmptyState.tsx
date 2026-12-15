import React from 'react';
import { SearchX, RefreshCw, AlertCircle } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No Records Found',
  description = 'No matching telemetry records or active items were detected for current filter parameters.',
  actionLabel = 'Reset Filters',
  onAction,
  icon,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center  border border-hud-border/40 bg-card/40 my-6">
      <div className="w-16 h-16  bg-elevated flex items-center justify-center border border-hud-border text-hud-cyan mb-4 shadow-hud-glow">
        {icon || <SearchX size={32} />}
      </div>
      <h3 className="text-lg font-semibold text-white font-hud tracking-wide mb-1">
        {title}
      </h3>
      <p className="text-sm text-slate-400 max-w-md mb-6 leading-relaxed">
        {description}
      </p>
      {onAction && (
        <button
          onClick={onAction}
          className="flex items-center gap-2 px-4 py-2  bg-hud-cyan/15 hover:bg-hud-cyan/25 text-hud-cyan border border-hud-cyan/40 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-hud-cyan"
        >
          <RefreshCw size={14} />
          {actionLabel}
        </button>
      )}
    </div>
  );
};

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ message, onRetry }) => {
  return (
    <div className="flex flex-col items-center justify-center p-10 text-center  border border-hud-crimson/50 bg-hud-crimson/10 my-6 shadow-[0_0_30px_rgba(239,68,68,0.15)]">
      <div className="w-16 h-16  bg-card flex items-center justify-center border border-hud-crimson text-hud-crimson mb-4 animate-bounce">
        <AlertCircle size={32} />
      </div>
      <div className="text-xs font-mono font-bold tracking-widest text-hud-crimson uppercase mb-1">
        TELEMETRY LINK SEVERED
      </div>
      <h3 className="text-xl font-bold text-white font-hud mb-2">
        Subsystem Communication Failure
      </h3>
      <p className="text-sm text-slate-300 font-mono bg-black/60 p-3  border border-hud-crimson/30 max-w-2xl mb-6 break-all">
        {message}
      </p>
      <button
        onClick={onRetry}
        className="flex items-center gap-2 px-6 py-2.5  bg-hud-crimson hover:bg-red-600 text-white font-semibold text-sm transition-all shadow-[0_0_15px_rgba(239,68,68,0.5)] focus:outline-none focus:ring-2 focus:ring-red-400"
      >
        <RefreshCw size={16} />
        Re-establish IPC Link
      </button>
    </div>
  );
};
