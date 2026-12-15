import React from 'react';

interface SkeletonCardProps {
  count?: number;
  type?: 'process' | 'performance' | 'service' | 'general';
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({ count = 6, type = 'process' }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="hud-card p-4  border border-hud-border/40 bg-card/60 flex flex-col gap-3 relative overflow-hidden"
        >
          {/* Subtle scanning highlight */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-hud-cyan/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />

          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10  bg-slate-800/80" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-28 bg-slate-800 rounded" />
              <div className="h-3 w-16 bg-slate-800/60 rounded" />
            </div>
            <div className="w-14 h-5  bg-slate-800/70" />
          </div>

          {/* Metric grid */}
          <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-800/60">
            <div className="space-y-1">
              <div className="h-2.5 w-12 bg-slate-800/50 rounded" />
              <div className="h-4 w-16 bg-slate-800/80 rounded" />
            </div>
            <div className="space-y-1">
              <div className="h-2.5 w-12 bg-slate-800/50 rounded" />
              <div className="h-4 w-16 bg-slate-800/80 rounded" />
            </div>
          </div>

          {/* Footer / bar */}
          <div className="h-1.5 w-full bg-slate-800/60 rounded-full mt-1" />
        </div>
      ))}
    </div>
  );
};
