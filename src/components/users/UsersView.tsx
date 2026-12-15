import React, { useState } from 'react';
import {
  Cpu,
  Layers,
  HardDrive,
  Layers2,
  X,
  Monitor,
  Wifi,
  Gauge,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  ArrowDown,
  ArrowUp,
} from 'lucide-react';

import { UserSessionDto, ProcessDto } from '../../types';
import {
  formatBytes,
  formatPercentage,
  formatSpeed,
  getStatusStyle,
  getUtilizationColor,
} from '../../utils/formatters';

interface UsersViewProps {
  users: UserSessionDto[];
  searchQuery: string;
}

/** Power level -> color + rank (mirrors Task Manager colors) */
const powerStyle = (level?: string | null) => {
  const v = (level ?? '').toLowerCase();
  switch (v) {
    case 'very high':
      return 'text-red-400';
    case 'high':
      return 'text-orange-400';
    case 'moderate':
      return 'text-amber-300';
    case 'low':
      return 'text-emerald-400';
    case 'very low':
      return 'text-slate-400';
    default:
      return 'text-slate-500';
  }
};

/** Power trend -> icon + color */
const TrendIcon: React.FC<{ trend?: string | null }> = ({ trend }) => {
  const v = (trend ?? '').toLowerCase();
  if (v === 'increasing')
    return <ArrowUpRight size={11} className="text-red-400" />;
  if (v === 'decreasing')
    return <ArrowDownRight size={11} className="text-emerald-400" />;
  return <Minus size={11} className="text-slate-500" />;
};

export const UsersView: React.FC<UsersViewProps> = ({
  users,
  searchQuery,
}) => {
  const [selectedSession, setSelectedSession] =
    useState<number | null>(null);

  const query = searchQuery.toLowerCase().trim();

  const filteredUsers = users.filter((user) =>
    user.username.toLowerCase().includes(query) ||
    String(user.sessionId).includes(query)
  );

  const activeSession = users.find(
    (user) => user.sessionId === selectedSession
  );

  const handleSelectUser = (sessionId: number) => {
    setSelectedSession((current) =>
      current === sessionId ? null : sessionId
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between p-4 text-xs font-mono text-slate-300 hud-chamfer">
        <div>
          <div className="font-bold text-white font-hud text-sm uppercase">
            ACTIVE USER ACCOUNTS & SESSION CONTEXTS
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredUsers.map((user) => {
          const isSelected = selectedSession === user.sessionId;
          const statusStyle = getStatusStyle(user.sessionStatus);
          const cpuColor = getUtilizationColor(user.cpu);
          const gpuColor = getUtilizationColor(user.gpuUsagePercentage);

          return (
            <div
              key={user.sessionId}
              role="button"
              tabIndex={0}
              onClick={() => handleSelectUser(user.sessionId)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleSelectUser(user.sessionId);
                }
              }}
              className={`hud-card group p-5 cursor-pointer flex flex-col justify-between transition-all duration-150 border ${
                isSelected
                  ? 'bg-card border-violet-500 shadow-[0_0_20px_rgba(167,139,250,0.3)] ring-1 ring-violet-500'
                  : 'hover:border-hud-border/80'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h4 className="text-base font-bold text-white font-hud">
                      {user.username}
                    </h4>
                    <div className="text-xs font-mono mt-1">
                      Session ID: {user.sessionId}
                    </div>
                  </div>
                </div>

                {/* ---- Metric tiles: CPU / RAM / Disk / Network / GPU / Processes ---- */}
                <div className="grid grid-cols-2 gap-2.5 my-3 text-xs font-mono">
                  {/* CPU */}
                  <div className="p-2.5">
                    <div className="text-[10px] uppercase flex items-center gap-1">
                      <Cpu size={11} />
                      CPU Load
                    </div>
                    <div className={`text-sm font-bold mt-1 ${cpuColor.text}`}>
                      {formatPercentage(user.cpu)}
                    </div>
                  </div>

                  {/* Memory */}
                  <div className="p-2.5">
                    <div className="text-[10px] uppercase flex items-center gap-1">
                      <Layers size={11} />
                      Memory
                    </div>
                    <div className="text-sm font-bold text-hud-emerald mt-1">
                      {formatBytes(user.memoryUsageBytes)}
                    </div>
                  </div>

                  {/* Disk — total + read/write split */}
                  <div className="p-2.5">
                    <div className="text-[10px] uppercase flex items-center gap-1">
                      <HardDrive size={11} />
                      Disk Rate
                    </div>
                    <div className="text-xs font-bold text-slate-200 mt-1">
                      {formatSpeed(
                        Math.max(0, user.diskTotalMBps) * 1024 * 1024
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-2">
                      <span className="flex items-center gap-0.5">
                        <ArrowDown size={9} />
                        {formatSpeed(user.diskReadMBps * 1024 * 1024)}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <ArrowUp size={9} />
                        {formatSpeed(user.diskWriteMBps * 1024 * 1024)}
                      </span>
                    </div>
                  </div>

                  {/* Network — up/down in B/s, total in Mbps */}
                  <div className="p-2.5">
                    <div className="text-[10px] uppercase flex items-center gap-1">
                      <Wifi size={11} />
                      Network
                    </div>
                    <div className="text-xs font-bold text-sky-400 mt-1">
                      {user.networkMbps.toFixed(3)} Mbps
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-2">
                      <span className="flex items-center gap-0.5">
                        <ArrowDown size={9} />
                        {formatSpeed(user.networkDownloadBytesPerSecond)}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <ArrowUp size={9} />
                        {formatSpeed(user.networkUploadBytesPerSecond)}
                      </span>
                    </div>
                  </div>

                  {/* GPU — usage + engines chips */}
                  <div className="p-2.5">
                    <div className="text-[10px] uppercase flex items-center gap-1">
                      <Gauge size={11} />
                      GPU
                    </div>
                    <div className={`text-sm font-bold mt-1 ${gpuColor.text}`}>
                      {formatPercentage(user.gpuUsagePercentage)}
                    </div>
                    {user.gpuEngines?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {user.gpuEngines.slice(0, 3).map((eng) => (
                          <span
                            key={eng}
                            className="text-[9px] px-1 py-0.5 rounded bg-violet-500/10 text-violet-300 border border-violet-500/20"
                          >
                            {eng}
                          </span>
                        ))}
                        {user.gpuEngines.length > 3 && (
                          <span className="text-[9px] text-slate-500">
                            +{user.gpuEngines.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Processes */}
                  <div className="p-2.5">
                    <div className="text-[10px] uppercase flex items-center gap-1">
                      <Layers2 size={11} />
                      Processes
                    </div>
                    <div className="text-xs font-bold text-sky-400 mt-1">
                      {user.processCount}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {activeSession && (
        <div className="p-5 border border-violet-500/50 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <div className="text-xs font-mono font-bold text-violet-400 uppercase">
                SESSION PROCESSES
              </div>
              <h3 className="text-lg font-bold text-white mt-1">
                {activeSession.username} | Session {activeSession.sessionId}
              </h3>
              <p className="text-xs mt-1">
                {activeSession.processes?.length ?? 0} processes
              </p>
            </div>

            <button
              onClick={() => setSelectedSession(null)}
              className="text-xs hover:text-white px-2 py-1 flex items-center gap-1"
            >
              <X size={13} /> Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeSession.processes?.map((process: ProcessDto, index: number) => (
              <div
                key={`${process.processId}-${index}`}
                className="p-3 bg-[#070B12] border border-slate-800 flex flex-col gap-1.5"
              >
                {/* Row 1: icon + name + PID */}
                <div className="flex items-center gap-2">
                  <Monitor size={15} className="text-hud-cyan shrink-0" />
                  <div className="text-xs font-bold text-white break-all flex-1">
                    {process.processName}
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">
                    PID {process.processId}
                  </span>
                </div>

                {/* Row 2: CPU · RAM · GPU */}
                <div className="grid grid-cols-3 gap-1 text-[10px] font-mono">
                  <div className="text-slate-400">
                    CPU{' '}
                    <span className="text-white font-bold">
                      {Number(process.usagePercentage ?? 0).toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-slate-400">
                    RAM{' '}
                    <span className="text-hud-emerald font-bold">
                      {formatBytes(Number(process.memoryBytes ?? 0))}
                    </span>
                  </div>
                  <div className="text-slate-400">
                    GPU{' '}
                    <span className="text-violet-300 font-bold">
                      {Number(process.gpuPercentage ?? 0).toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Row 3: Disk ↓↑ + Net ↓↑ */}
                <div className="grid grid-cols-2 gap-1 text-[10px] font-mono text-slate-500">
                  <div className="flex items-center gap-1">
                    <HardDrive size={9} />
                    <span className="flex items-center gap-0.5 text-slate-400">
                      <ArrowDown size={9} />
                      {formatSpeed(Number(process.readBytesPerSecond ?? 0))}
                    </span>
                    <span className="flex items-center gap-0.5 text-slate-400">
                      <ArrowUp size={9} />
                      {formatSpeed(Number(process.writeBytesPerSecond ?? 0))}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Wifi size={9} />
                    <span className="flex items-center gap-0.5 text-slate-400">
                      <ArrowDown size={9} />
                      {formatSpeed(Number(process.downloadBytesPerSecond ?? 0))}
                    </span>
                    <span className="flex items-center gap-0.5 text-slate-400">
                      <ArrowUp size={9} />
                      {formatSpeed(Number(process.uploadBytesPerSecond ?? 0))}
                    </span>
                  </div>
                </div>

                {/* Row 4: GPU engine · Power · Trend */}
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono border-t border-slate-800/60 pt-1.5">
                  <div className="flex items-center gap-1">
                    <Gauge size={9} className="text-violet-400" />
                    <span className="text-violet-300">
                      {process.gpuEngine ?? 'N/A'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1">
                      <Zap size={9} />
                      <span className={powerStyle(process.powerUsageLevel)}>
                        {process.powerUsageLevel ?? 'N/A'}
                      </span>
                    </span>
                    <span className="flex items-center gap-0.5">
                      <TrendIcon trend={process.powerUsageTrend} />
                      <span className="text-slate-400 capitalize">
                        {process.powerUsageTrend ?? 'Stable'}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {(!activeSession.processes ||
              activeSession.processes.length === 0) && (
              <p className="text-sm col-span-full">
                No processes found for this session.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};