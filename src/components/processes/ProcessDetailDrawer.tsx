import React, { useEffect, useState } from 'react';
import {
  X,
  Cpu,
  Layers,
  HardDrive,
  Wifi,
  Zap,
  Activity,
  Terminal,
  Clock,
  User,
  ShieldAlert,
  Sliders,
  XCircle,
  FileText,
  CornerDownRight,
} from 'lucide-react';
import { ProcessDto, ProcessPriority } from '../../types';
import { ProcessIcon } from '../common/ProcessIcon';
import {
  formatBytes,
  formatSpeed,
  formatPercentage,
  getStatusStyle,
  getPowerLevelStyle,
  getUtilizationColor,
} from '../../utils/formatters';
import { telemetryService } from '../../services/telemetryService';

interface ProcessDetailDrawerProps {
  process: ProcessDto | null;
  onClose: () => void;
  onKillProcess: (pid: number) => Promise<void>;
}

export const ProcessDetailDrawer: React.FC<ProcessDetailDrawerProps> = (
  
  {
  process,
  onClose,
  onKillProcess,
}) => {
  const [isKilling, setIsKilling] = useState(false);
const [actionError, setActionError] = useState<string | null>(null);
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (process && e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [process, onClose]);

  if (!process) return null;

  const statusStyle = getStatusStyle(process.status);
  const powerStyle = getPowerLevelStyle(process.powerUsageLevel);
  const cpuColor = getUtilizationColor(process.usagePercentage);

  const priorities: ProcessPriority[] = [
    'Realtime',
    'High',
    'Above Normal',
    'Normal',
    'Below Normal',
    'Low',
  ];


 const handleKill = async () => {
  if (isKilling) return;

  if (
    !confirm(
      `Terminate process "${process.processName}" (PID ${process.processId})?`
    )
  ) {
    return;
  }

  setIsKilling(true);
  setActionError(null);

  try {
    await onKillProcess(process.processId);
    onClose();
  } catch (error) {
    setActionError(
      error instanceof Error
        ? error.message
        : 'Unable to terminate process.'
    );
  } finally {
    setIsKilling(false);
  }
};

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/75 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-xl h-full bg-[#0D1420] border-l border-hud-border/80 shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_30px_rgba(0,229,255,0.15)] flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-6 border-b border-hud-border/70 bg-[#070B12]/80 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <ProcessIcon name={process.processName} iconUrl={process.processIcon} size="lg" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold font-hud tracking-wide text-white">
                  {process.processName}
                </h2>
                <span className="text-xs font-mono px-2 py-0.5  bg-slate-800 text-slate-300 border border-slate-700">
                  PID {process.processId}
                </span>
                {process.architecture && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5  bg-sky-950/80 text-sky-400 border border-sky-800/60">
                    {process.architecture}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2.5 mt-1 text-xs font-mono text-slate-400">
                <span className={`inline-block w-2 h-2 -full ${statusStyle.dot}`} />
                <span className="text-slate-300">{process.status || 'Unavailable'}</span>
                <span>•</span>
                <span>User: {process.userName || 'Unavailable'}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-hud-cyan"
            aria-label="Close inspector drawer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 font-sans">
          {/* Real-time Telemetry Readout Grid */}
          <div>
            <div className="text-xs font-semibold text-slate-400 font-hud uppercase tracking-wider mb-3">
              Live Telemetry Readouts
            </div>
            <div className="gap-3 flex" style={{flexDirection:"column"}}>
              <div className="p-3 bg-card border border-hud-border/60">
                <div className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
                  <Cpu size={12} className="text-hud-cyan" />
                  CPU Usage
                </div>
                <div className={`text-base font-bold font-telemetry mt-1 ${cpuColor.text}`}>
                  {formatPercentage(process.usagePercentage)}
                </div>
                <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                  CPU Time: {process.cpuTimeSeconds ? `${process.cpuTimeSeconds}s` : 'Unavailable'}
                </div>
              </div>

              <div className="p-3 bg-card border border-hud-border/60">
                <div className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
                  <Layers size={12} className="text-hud-emerald" />
                  Memory Footprint
                </div>
                <div className="text-base font-bold font-telemetry text-hud-emerald mt-1">
                  {formatBytes(process.memoryBytes)}
                </div>
                <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                  {formatPercentage(process.memorySharePercentage)} system share
                </div>
              </div>

             
              <div className="p-3 bg-card border border-hud-border/60">
                <div className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
                  <Wifi size={12} className="text-sky-400" />
                  Network Transfer
                </div>
                <div className="text-base font-bold font-telemetry text-sky-400 mt-1">
                  {formatSpeed((process.downloadBytesPerSecond ?? 0) + (process.uploadBytesPerSecond ?? 0))}
                </div>
                <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                  ↓ {formatSpeed(process.downloadBytesPerSecond)}
                </div>
              </div>


            </div>
          </div>

    
      
        </div>
{actionError && (
  <div className="mx-6 mb-2 p-3 text-sm text-red-400 bg-red-950/30 border border-red-500/30">
    {actionError}
  </div>
)}
        {/* Drawer Action Footer */}
        <div className="p-4 border-t border-hud-border/70 bg-[#070B12]/80 flex items-center justify-between gap-3">
        <button
  type="button"
  disabled={isKilling}
  onClick={handleKill}
  className="flex items-center gap-2 px-4 py-2 bg-hud-crimson/15 hover:bg-hud-crimson text-hud-crimson hover:text-white border border-hud-crimson/50 text-xs font-semibold uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed"
>
  <XCircle size={15} />
  {isKilling ? 'Terminating...' : 'End Task / Terminate PID'}
</button>

          <button
            type="button"
            onClick={() => {
              onClose();
            }}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
