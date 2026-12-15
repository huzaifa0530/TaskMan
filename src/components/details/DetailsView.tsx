import React, { useState, useMemo } from 'react';
import {
  FileCode2,
  Cpu,
  Layers,
  HardDrive,
  Wifi,
  CornerDownRight,
  Clock,
  Terminal,
  Shield,
  XCircle,
  Activity,
  ArrowUpDown,
  Filter,
} from 'lucide-react';
import { ProcessDto } from '../../types';
import { ProcessIcon } from '../common/ProcessIcon';
import {
  formatBytes,
  formatSpeed,
  formatPercentage,
  getStatusStyle,
  getUtilizationColor,
} from '../../utils/formatters';

interface DetailsViewProps {
  processes: ProcessDto[];
  searchQuery: string;
  onSelectProcess: (process: ProcessDto) => void;
  onKillProcess: (pid: number) => void;
}

export const DetailsView: React.FC<DetailsViewProps> = ({
  processes,
  searchQuery,
  onSelectProcess,
  onKillProcess,
}) => {
  const [archFilter, setArchFilter] = useState<'all' | '64-bit' | '32-bit'>('all');

  const filteredProcesses = useMemo(() => {
    let result = [...processes];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.processName.toLowerCase().includes(q) ||
          p.processId.toString().includes(q) ||
          (p.executablePath && p.executablePath.toLowerCase().includes(q)) ||
          (p.userName && p.userName.toLowerCase().includes(q))
      );
    }

    if (archFilter !== 'all') {
      result = result.filter((p) => p.architecture === archFilter);
    }

    return result;
  }, [processes, searchQuery, archFilter]);

  const handleEndTask = (e: React.MouseEvent, proc: ProcessDto) => {
    e.stopPropagation();
    if (confirm(`Kill process "${proc.processName}" (PID ${proc.processId})?`)) {
      onKillProcess(proc.processId);
    }
  };

  return (
    <div className="space-y-4">
      {/* Technical Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card p-3.5 rounded-2xl border border-hud-border/70">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5 uppercase mr-1">
            <Filter size={13} className="text-rose-400" />
            Architecture:
          </span>
          {(['all', '64-bit', '32-bit'] as const).map((arch) => (
            <button
              key={arch}
              onClick={() => {
                setArchFilter(arch);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all border ${
                archFilter === arch
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/60 font-bold shadow-[0_0_8px_rgba(244,63,94,0.25)]'
                  : 'bg-canvas text-slate-400 border-hud-border/40 hover:text-white hover:bg-elevated'
              }`}
            >
              {arch === 'all' ? 'All Architectures' : arch}
            </button>
          ))}
        </div>

        <div className="text-xs font-mono text-slate-400">
          Inspecting <span className="text-white font-bold">{filteredProcesses.length}</span> process
          descriptors
        </div>
      </div>

      {/* Technical Details Cards Grid (Strictly Cards!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProcesses.map((proc) => {
          const statusStyle = getStatusStyle(proc.status);
          const cpuColor = getUtilizationColor(proc.usagePercentage);

          return (
            <div
              key={proc.processId}
              role="button"
              tabIndex={0}
              onClick={() => {
                onSelectProcess(proc);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectProcess(proc);
                }
              }}
              className="hud-card group p-4 rounded-xl cursor-pointer flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-hud-cyan border hover:border-rose-400/50"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ProcessIcon name={proc.processName} iconUrl={proc.processIcon} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="text-sm font-bold text-white group-hover:text-rose-400 transition-colors truncate font-sans">
                          {proc.processName}
                        </h4>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          PID {proc.processId}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 mt-0.5">
                        <span className="truncate">User: {proc.userName || 'N/A'}</span>
                        {proc.architecture && (
                          <>
                            <span>•</span>
                            <span className="text-rose-300 font-bold">{proc.architecture}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Priority Badge */}
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#121C2D] border border-slate-700 text-slate-300 flex-shrink-0">
                    {proc.priority || 'Normal'}
                  </span>
                </div>

                {/* Technical Metric Values */}
                <div className="grid grid-cols-2 gap-2 my-2.5 text-xs font-mono">
                  <div className="bg-[#070B12]/80 p-2 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <Cpu size={10} className="text-hud-cyan" />
                      CPU Activity
                    </div>
                    <div className={`text-xs font-bold font-telemetry mt-0.5 ${cpuColor.text}`}>
                      {formatPercentage(proc.usagePercentage)}
                    </div>
                  </div>

                  <div className="bg-[#070B12]/80 p-2 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <Layers size={10} className="text-hud-emerald" />
                      RAM Footprint
                    </div>
                    <div className="text-xs font-bold font-telemetry text-hud-emerald mt-0.5">
                      {proc.memoryBytes !== null ? (
                        `${formatBytes(proc.memoryBytes)} (${formatPercentage(proc.memorySharePercentage)})`
                      ) : (
                        <span className="italic text-slate-400">Unavailable</span>
                      )}
                    </div>
                  </div>

                  <div className="bg-[#070B12]/80 p-2 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <HardDrive size={10} className="text-hud-amber" />
                      Disk I/O
                    </div>
                    <div className="text-xs font-bold font-telemetry text-slate-200 mt-0.5 truncate">
                      {formatSpeed(proc.totalBytesPerSecond)}
                    </div>
                  </div>

                  <div className="bg-[#070B12]/80 p-2 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <Wifi size={10} className="text-sky-400" />
                      Network Throughput
                    </div>
                    <div className="text-xs font-bold font-telemetry text-sky-400 mt-0.5 truncate">
                      {formatSpeed((proc.downloadBytesPerSecond ?? 0) + (proc.uploadBytesPerSecond ?? 0))}
                    </div>
                  </div>
                </div>

                {/* Technical Path Strip */}
                <div className="space-y-1.5 my-2 text-[10px] font-mono">
                  <div className="flex items-center gap-1.5 text-slate-400 truncate">
                    <CornerDownRight size={11} className="text-slate-500" />
                    <span>Parent PID:</span>
                    <span className="text-slate-200">
                      {proc.parentProcessId !== null ? proc.parentProcessId : 'None'}
                    </span>
                    <span className="ml-2">Threads: {proc.threadsCount ?? 'N/A'}</span>
                  </div>

                  <div className="p-2 rounded bg-black/40 border border-slate-800/80 text-slate-400 truncate">
                    Path: {proc.executablePath || <span className="italic text-slate-500">Unavailable</span>}
                  </div>
                </div>
              </div>

              {/* Footer: End Task & Inspect Prompt */}
              <div className="pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-xs font-mono">
                <button
                  type="button"
                  onClick={(e) => handleEndTask(e, proc)}
                  className="flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300 hover:underline"
                >
                  <XCircle size={12} />
                  <span>End Task</span>
                </button>

                <span className="text-hud-cyan text-[11px] group-hover:underline">
                  Inspect Descriptor →
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
