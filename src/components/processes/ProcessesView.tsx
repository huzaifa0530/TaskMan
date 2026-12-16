
import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  Cpu,
  Layers,
  HardDrive,
  Wifi,
  Activity,
  Zap,
  User,
  Filter,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { ProcessDto, ProcessGroupDto } from '../../types';
import { ProcessIcon } from '../common/ProcessIcon';
import {
  formatBytes,
  formatSpeed,
  formatPercentage,
  getStatusStyle,
  getUtilizationColor,
} from '../../utils/formatters';

interface ProcessesViewProps {
  processes: ProcessDto[];
  processGroups: ProcessGroupDto[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProcess: (process: ProcessDto) => void;
}

type SortField =
  | 'cpu'
  | 'memory'
  | 'disk'
  | 'network'
  | 'gpu'
  | 'power'
  | 'name'
  | 'pid';

type FilterStatus = 'all' | 'running' | 'suspended' | 'high_cpu' | 'high_memory';
type ViewMode = 'grouped' | 'individual';

const POWER_RANK: Record<string, number> = {
  'not supported': 0,
  'very low': 1,
  low: 2,
  moderate: 3,
  high: 4,
  'very high': 5,
};

const powerRank = (v?: string | null): number =>
  POWER_RANK[(v ?? '').toLowerCase()] ?? 0;

const powerColor = (v?: string | null): string => {
  const r = powerRank(v);
  if (r >= 4) return 'text-red-400';
  if (r === 3) return 'text-hud-amber';
  if (r >= 1) return 'text-slate-200';
  return 'text-slate-500';
};

const procDisk = (p: ProcessDto): number =>
  Math.max(0, p.diskReadMBps ?? 0) + Math.max(0, p.diskWriteMBps ?? 0);

const procNet = (p: ProcessDto): number =>
  Math.max(0, p.networkDownloadBytesPerSecond ?? 0) +
  Math.max(0, p.networkUploadBytesPerSecond ?? 0);

interface ProcessGroup {
  groupKey: string;
  name: string;
  processes: ProcessDto[];
  status: string;
  userName: string | null;
  cpu: number | null;
  memory: number;
  disk: number | null;
  network: number | null;
  gpu: number | null;
  power: string | null;
  minPid: number;
}

const buildGroups = (groups: ProcessGroupDto[]): ProcessGroup[] =>
  groups.map((g) => ({
    name: g.applicationName,
    groupKey: g.groupKey,
    processes: g.processes,
    status: g.processes.some((p) => p.status === 'Running')
      ? 'Running'
      : g.processes[0]?.status ?? 'Unknown',
    userName: g.processes[0]?.username ?? null,
    cpu: g.totalCpu,
    memory: g.totalMemoryUsage,
    disk:
      g.totalDiskReadMBps < 0 && g.totalDiskWriteMBps < 0
        ? null
        : (Math.max(0, g.totalDiskReadMBps) + Math.max(0, g.totalDiskWriteMBps)) *
          1024 *
          1024,
    network:
      g.totalNetworkDownloadBytesPerSecond < 0 &&
      g.totalNetworkUploadBytesPerSecond < 0
        ? null
        : Math.max(0, g.totalNetworkDownloadBytesPerSecond) +
          Math.max(0, g.totalNetworkUploadBytesPerSecond),
    gpu: g.totalGpuUsagePercentage < 0 ? null : g.totalGpuUsagePercentage,
    power: firstPowerLevel(g.processes),
    minPid: g.processes.length
      ? Math.min(...g.processes.map((p) => p.processId))
      : 0,
  }));
interface Metrics {
  name: string;
  pid: number;
  cpu: number;
  memory: number;
  disk: number;
  network: number;
  gpu: number;
  power: number;
}
const procMetrics = (p: ProcessDto): Metrics => ({
  name: p.processName.toLowerCase(),
  pid: p.processId,
  cpu: p.cpu ?? -1,
  memory: p.memoryUsage ?? 0,
  disk: (p.diskReadMBps ?? 0) + (p.diskWriteMBps ?? 0),
  network:
    (p.networkDownloadBytesPerSecond ?? 0) +
    (p.networkUploadBytesPerSecond ?? 0),
  gpu: p.gpuUsagePercentage ?? -1,
  power: powerRank(p.power_usage),
});

const groupMetrics = (g: ProcessGroup): Metrics => ({
  name: g.name.toLowerCase(),
  pid: g.minPid,
  cpu: g.cpu ?? -1,
  memory: g.memory,
  disk: g.disk ?? -1,
  network: g.network ?? -1,
  gpu: g.gpu ?? -1,
  power: powerRank(g.power),
});

const compareMetrics = (a: Metrics, b: Metrics, field: SortField): number => {
  switch (field) {
    case 'name':
      return a.name.localeCompare(b.name);
    case 'pid':
      return a.pid - b.pid;
    default:
      return b[field] - a[field];
  }
};

const SORT_ITEMS: { id: SortField; label: string }[] = [
  { id: 'cpu', label: 'CPU' },
  { id: 'memory', label: 'RAM' },
  { id: 'disk', label: 'Disk' },
  { id: 'network', label: 'Network' },
  { id: 'gpu', label: 'GPU' },
  { id: 'power', label: 'Power' },
  { id: 'name', label: 'Name' },
  { id: 'pid', label: 'PID' },
];

const Tile: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  valueClass?: string;
}> = ({ icon, label, value, valueClass = 'text-slate-200' }) => (
  <div className="bg-[#070B12]/70 p-2 min-w-0">
    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
      {icon}
      {label}
    </div>
    <div className={`text-xs font-bold font-telemetry mt-0.5 truncate ${valueClass}`}>
      {value}
    </div>
  </div>
);

const MetricTiles: React.FC<{
  cpu: number | null;
  memory: number;
  disk: number | null;
  network: number | null;
  gpu: number | null;
  gpuEngine?: string | null;
  power: string | null;
}> = ({ cpu, memory, disk, network, gpu, gpuEngine, power }) => {
  const cpuColor = getUtilizationColor(cpu ?? 0);

  return (
    <div className="grid grid-cols-2 gap-2 my-2.5 text-xs font-mono">
      <Tile
        icon={<Cpu size={11} className="text-hud-cyan" />}
        label="CPU"
        value={cpu === null ? 'N/A' : formatPercentage(cpu)}
        valueClass={`text-sm ${cpuColor.text}`}
      />
      <Tile
        icon={<Layers size={11} className="text-hud-emerald" />}
        label="Memory"
        value={formatBytes(memory)}
        valueClass="text-sm text-hud-emerald"
      />
      <Tile
        icon={<HardDrive size={11} className="text-hud-amber" />}
        label="Disk"
        value={disk === null ? 'N/A' : formatSpeed(disk)}
      />
      <Tile
        icon={<Wifi size={11} className="text-sky-400" />}
        label="Network"
        value={network === null ? 'N/A' : formatSpeed(network)}
        valueClass="text-sky-400"
      />
      <Tile
        icon={<Activity size={11} className="text-purple-400" />}
        label="GPU"
        value={
          <>
            {gpu === null ? 'N/A' : formatPercentage(gpu)}
            {gpuEngine ? (
              <span className="ml-1 text-[10px] font-normal text-slate-400">
                {gpuEngine}
              </span>
            ) : null}
          </>
        }
        valueClass="text-purple-300"
      />
      <Tile
        icon={<Zap size={11} className="text-yellow-400" />}
        label="Power"
        value={power ?? 'N/A'}
        valueClass={powerColor(power)}
      />
    </div>
  );
};

export const ProcessesView: React.FC<ProcessesViewProps> = ({
  processes,
  processGroups,
  searchQuery,
  onSelectProcess,
}) => {
  const [sortField, setSortField] = useState<SortField>('cpu');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grouped');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const matchesSearch = (p: ProcessDto, q: string) =>
    p.processName.toLowerCase().includes(q) ||
    p.processId.toString().includes(q) ||
    (p.userName ? p.userName.toLowerCase().includes(q) : false);

  const sortDir = (n: number) => (sortAsc ? -n : n);

  const filteredProcesses = useMemo(() => {
    let result = [...processes];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((p) => matchesSearch(p, q));
    }

    if (statusFilter === 'running') {
      result = result.filter((p) => p.status === 'Running');
    } else if (statusFilter === 'suspended') {
      result = result.filter((p) => p.status === 'Suspended');
    } else if (statusFilter === 'high_cpu') {
      result = result.filter((p) => (p.usagePercentage ?? 0) >= 10);
    } else if (statusFilter === 'high_memory') {
      result = result.filter((p) => (p.memoryBytes ?? 0) >= 1000000000);
    }

    result.sort((a, b) =>
      sortDir(compareMetrics(procMetrics(a), procMetrics(b), sortField))
    );

    return result;
  }, [processes, searchQuery, sortField, sortAsc, statusFilter]);

  const filteredGroups = useMemo(() => {
    let groups = buildGroups(processGroups);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      groups = groups.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          g.processes.some((p) => matchesSearch(p, q))
      );
    }

    if (statusFilter === 'running') {
      groups = groups.filter((g) =>
        g.processes.some((p) => p.status === 'Running')
      );
    } else if (statusFilter === 'suspended') {
      groups = groups.filter((g) =>
        g.processes.some((p) => p.status === 'Suspended')
      );
    } else if (statusFilter === 'high_cpu') {
      groups = groups.filter((g) => g.cpu !== null && g.cpu >= 10);
    } else if (statusFilter === 'high_memory') {
      groups = groups.filter((g) => g.memory >= 1000000000);
    }

    groups.sort((a, b) =>
      sortDir(compareMetrics(groupMetrics(a), groupMetrics(b), sortField))
    );

    return groups;
  }, [processGroups, searchQuery, sortField, sortAsc, statusFilter]);

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(field === 'name' || field === 'pid');
    }
  };

  const toggleExpanded = (name: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  const sortedChildren = (g: ProcessGroup): ProcessDto[] =>
    [...g.processes].sort((a, b) =>
      sortDir(compareMetrics(procMetrics(a), procMetrics(b), sortField))
    );

  const shownCount =
    viewMode === 'grouped' ? filteredGroups.length : filteredProcesses.length;

  const totalCount =
    viewMode === 'grouped' ? processGroups.length : processes.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 bg-card p-3.5 hud-chamfer border border-hud-border/70">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5 uppercase mr-1">
            <Filter size={13} className="text-hud-cyan" />
            Filter:
          </span>
          {(['all', 'running', 'suspended', 'high_cpu', 'high_memory'] as FilterStatus[]).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 text-xs font-mono transition-all border ${
                statusFilter === st
                  ? 'bg-hud-cyan/15 text-hud-cyan border-hud-cyan/50 font-bold shadow-[0_0_8px_rgba(0,229,255,0.2)]'
                  : 'bg-canvas text-slate-400 border-hud-border/40 hover:text-white hover:bg-elevated'
              }`}
            >
              {st === 'all'
                ? 'All Statuses'
                : st === 'high_cpu'
                ? 'High CPU (≥10%)'
                : st === 'high_memory'
                ? 'High RAM (≥1 GB)'
                : st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5 uppercase mr-1">
              <ArrowUpDown size={13} className="text-hud-cyan" />
              Sort:
            </span>
            {SORT_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSortChange(item.id)}
                className={`px-2 py-1 text-xs font-mono transition-all border flex items-center gap-1 ${
                  sortField === item.id
                    ? 'bg-hud-cyan/20 text-white border-hud-cyan font-bold shadow-[0_0_8px_rgba(0,229,255,0.25)]'
                    : 'bg-canvas text-slate-400 border-hud-border/40 hover:text-white hover:bg-elevated'
                }`}
              >
                <span>{item.label}</span>
                {sortField === item.id && (
                  <span className="text-[10px] text-hud-cyan">
                    {sortAsc ? '▲' : '▼'}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400 uppercase mr-1">
              View:
            </span>
            {(['grouped', 'individual'] as ViewMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={`px-2.5 py-1 text-xs font-mono transition-all border ${
                  viewMode === m
                    ? 'bg-hud-cyan/20 text-white border-hud-cyan font-bold'
                    : 'bg-canvas text-slate-400 border-hud-border/40 hover:text-white hover:bg-elevated'
                }`}
              >
                {m === 'grouped' ? 'Grouped (apps)' : 'Individual (PIDs)'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
        <span>
          Showing{' '}
          <span className="text-hud-cyan font-bold font-telemetry">
            {shownCount}
          </span>{' '}
          of{' '}
          <span className="text-white font-telemetry">{totalCount}</span>{' '}
          {viewMode === 'grouped'
            ? 'application groups'
            : 'process telemetry cards'}
        </span>
        <span className="text-[11px] text-slate-400 hidden sm:inline">
          {viewMode === 'grouped'
            ? 'Tip: Click a group to expand its processes'
            : 'Tip: Click card to inspect deep metrics & terminate PID'}
        </span>
      </div>

      {viewMode === 'individual' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
          {filteredProcesses.map((proc) => {
            const statusStyle = getStatusStyle(proc.status);

            return (
              <div
                key={proc.processId}
                role="button"
                tabIndex={0}
                onClick={() => onSelectProcess(proc)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProcess(proc);
                  }
                }}
                className="hud-card group p-4 cursor-pointer flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-hud-cyan relative"
              >
                <div>
                  <div className="p-3 flex items-start justify-between gap-2.5 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ProcessIcon
                        name={proc.processName}
                        iconUrl={proc.processIcon}
                        size="md"
                        className="group-hover:border-hud-cyan transition-colors"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="text-sm font-bold text-white group-hover:text-hud-cyan transition-colors truncate font-sans">
                            {proc.processName}
                          </h4>
                          <span className="text-[10px] font-mono px-1.5 bg-slate-800 text-slate-300 border border-slate-700">
                            {proc.processId}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono truncate mt-0.5 flex items-center gap-1.5">
                          <User size={10} className="text-slate-500" />
                          <span>
                            {proc.userName || (
                              <span className="italic text-slate-600">N/A</span>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="px-2 mt-4 py-0.5 text-[10px] font-mono flex items-center gap-1.5 flex-shrink-0">
                      <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                      <span>{proc.status || 'N/A'}</span>
                    </span>
                  </div>

                  <MetricTiles
                    cpu={proc.usagePercentage ?? 0}
                    memory={proc.memoryBytes ?? 0}
                    disk={procDisk(proc)}
                    network={procNet(proc)}
                    gpu={proc.gpuPercentage ?? 0}
                    gpuEngine={proc.gpuEngine}
                    power={proc.powerUsageLevel ?? null}
                  />
                </div>

                <div className="pt-2 flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span />
                  <span className="text-hud-cyan group-hover:underline">
                    Inspect Process →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
          {filteredGroups.map((g) => {
            const statusStyle = getStatusStyle(g.status);
            const isMulti = g.processes.length > 1;
            const isOpen = expanded.has(g.name);
            const first = g.processes[0];

            return (
              <div key={g.name} className="hud-card group p-4 flex flex-col relative">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    isMulti && first
                      ? toggleExpanded(g.name)
                      : first && onSelectProcess(first)
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isMulti && first) toggleExpanded(g.name);
                      else if (first) onSelectProcess(first);
                    }
                  }}
                  className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-hud-cyan"
                >
                  <div className="p-3 flex items-start justify-between gap-2.5 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ProcessIcon
                        name={g.name}
                        iconUrl={first?.processIcon}
                        size="md"
                        className="group-hover:border-hud-cyan transition-colors"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="text-sm font-bold text-white group-hover:text-hud-cyan transition-colors truncate font-sans">
                            {g.name}
                          </h4>
                          <span className="text-[10px] font-mono px-1.5 bg-slate-800 text-slate-300 border border-slate-700">
                            {isMulti ? `${g.processes.length} processes` : first?.processId}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono truncate mt-0.5 flex items-center gap-1.5">
                          <User size={10} className="text-slate-500" />
                          <span>
                            {g.userName || (
                              <span className="italic text-slate-600">N/A</span>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="px-2 mt-4 py-0.5 text-[10px] font-mono flex items-center gap-1.5 flex-shrink-0">
                      <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                      <span>{g.status || 'N/A'}</span>
                    </span>
                  </div>

                  <MetricTiles
                    cpu={g.cpu}
                    memory={g.memory}
                    disk={g.disk}
                    network={g.network}
                    gpu={g.gpu}
                    gpuEngine={!isMulti ? first?.gpuEngine : null}
                    power={g.power}
                  />

                  <div className="pt-1 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span />
                    {isMulti ? (
                      <span className="text-hud-cyan flex items-center gap-1">
                        {isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                        {isOpen ? 'Hide processes' : 'Show processes'}
                      </span>
                    ) : (
                      <span className="text-hud-cyan group-hover:underline">
                        Inspect Process →
                      </span>
                    )}
                  </div>
                </div>

                {isMulti && isOpen && (
                  <div className="mt-3 border-t border-hud-border/40 pt-2 space-y-1 max-h-72 overflow-y-auto">
                    {sortedChildren(g).map((p) => (
                      <button
                        key={p.processId}
                        onClick={() => onSelectProcess(p)}
                        className="w-full text-left grid grid-cols-[3.5rem_1fr_1fr_1fr] gap-2 px-2 py-1 text-[11px] font-mono bg-[#070B12]/60 hover:bg-elevated border border-transparent hover:border-hud-cyan/40"
                      >
                        <span className="text-slate-300">{p.processId}</span>
                        <span className="text-hud-cyan truncate">
                          {formatPercentage(p.usagePercentage ?? 0)}
                        </span>
                        <span className="text-hud-emerald truncate">
                          {formatBytes(p.memoryBytes ?? 0)}
                        </span>
                        <span className="text-slate-400 truncate">
                          {formatSpeed(procDisk(p) + procNet(p))}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
