import React from 'react';
import {Layers,History,Rocket,Users,Server,ArrowRight,Activity,} from 'lucide-react';
import { SectionType } from '../../types';
import { TelemetrySnapshot } from '../../services/telemetryService';
import { formatBytes, formatSpeed, formatPercentage } from '../../utils/formatters';

interface MainDashboardProps {
  telemetry: TelemetrySnapshot;
  onNavigate: (section: SectionType) => void;
}

export const MainDashboard: React.FC<MainDashboardProps> = ({ telemetry, onNavigate }) => {
  const { processes, performance, appHistory, startupApps, users, services } = telemetry;

  // Aggregate metrics
  const runningProcessesCount = processes.filter((p) => p.status === 'Running').length;
  const aggregateCpu = processes.reduce((acc, p) => acc + (p.usagePercentage || 0), 0);
  const enabledStartupCount = startupApps.filter((a) => a.status === 'Enabled').length;
  const runningServicesCount = services.filter((s) => s.status === 'Running').length;
 

  const dashboardCards = [
    {
      id: 'processes' as SectionType,
      title: 'Processes',
      shortcut: '2',
      badge: `${runningProcessesCount} Active`,
      icon: <Layers size={22} className="text-hud-cyan" />,
      description: 'Active applications, background workers, and thread dispatchers',
      metrics: [
        { label: 'Total Processes', value: `${processes.length}` },
        { label: 'Running / Suspended', value: `${runningProcessesCount} / ${processes.length - runningProcessesCount}` },
        { label: 'Aggregate Process CPU', value: formatPercentage(aggregateCpu) },
        { label: 'Peak Consumer', value: processes[0]?.processName || 'N/A' },
      ],
      accentColor: 'border-hud-cyan/40 hover:border-hud-cyan',
      glowColor: 'group-hover:shadow-[0_0_25px_rgba(0,229,255,0.2)]',
    },
    {
      id: 'performance' as SectionType,
      title: 'Performance',
      shortcut: '3',
      badge: `${formatPercentage(performance.cpu.utilizationPercentage)} CPU`,
      icon: <Activity size={22} className="text-hud-emerald" />,
      description: 'Live hardware subsystem telemetry, utilization graphs, and clock speeds',
      metrics: [
        { label: 'CPU Utilization', value: formatPercentage(performance.cpu.utilizationPercentage) },
        { label: 'RAM In Use', value: `${formatBytes(performance.memory.usedBytes)} (${formatPercentage((performance.memory.usedBytes / performance.memory.totalBytes) * 100)})` },
        { label: 'Disk R/W Total', value: formatSpeed(performance.disk.readBytesPerSec + performance.disk.writeBytesPerSec) },
        
      ],
      accentColor: 'border-hud-emerald/40 hover:border-hud-emerald',
      glowColor: 'group-hover:shadow-[0_0_25px_rgba(16,185,129,0.2)]',
    },
    {
      id: 'app-history' as SectionType,
      title: 'App History',
      shortcut: '4',
      badge: `${appHistory.length} Tracked`,
      icon: <History size={22} className="text-sky-400" />,
      description: 'Historical CPU execution time and cumulative network bandwidth usage',
      metrics: [
        { label: 'Tracked Apps', value: `${appHistory.length} Applications` },
        { label: 'Tracking Window', value: '30-Day Moving Window' },
        { label: 'Max CPU Consumer', value: appHistory[0]?.name || 'N/A' },
        { label: 'Total Tracked Bandwidth', value: formatBytes(appHistory.reduce((a, b) => a + (b.networkBytes || 0), 0)) },
      ],
      accentColor: 'border-sky-400/40 hover:border-sky-400',
      glowColor: 'group-hover:shadow-[0_0_25px_rgba(56,189,248,0.2)]',
    },
    {
      id: 'startup-apps' as SectionType,
      title: 'Startup Apps',
      shortcut: '5',
      badge: `${enabledStartupCount} / ${startupApps.length} Enabled`,
      icon: <Rocket size={22} className="text-hud-amber" />,
      description: 'Autostart binaries, desktop launch agents, and boot performance impact',
      metrics: [
        { label: 'Enabled at Boot', value: `${enabledStartupCount} Items` },
        { label: 'Disabled at Boot', value: `${startupApps.length - enabledStartupCount} Items` },
        { label: 'High Impact Items', value: `${startupApps.filter((a) => a.startupImpact === 'High').length} Registered` },
        { label: 'Sentinel Hook', value: 'Active System Hook' },
      ],
      accentColor: 'border-hud-amber/40 hover:border-hud-amber',
      glowColor: 'group-hover:shadow-[0_0_25px_rgba(245,158,11,0.2)]',
    },
  {
  id: 'users' as SectionType,
  title: 'Users',
  shortcut: '6',
  badge: `${users.length} Sessions`,
  icon: <Users size={22} className="text-violet-400" />,
  description: 'User sessions, process activity, CPU consumption, and memory allocation.',
  metrics: [
    {
      label: 'Logged-in Sessions',
      value: `${users.length}`,
    },
    {
      label: 'Total Processes',
      value: `${users.reduce((total, u) => total + u.processCount, 0)}`,
    },
    {
      label: 'Total User Memory',
      value: formatBytes(
        users.reduce((total, u) => total + u.memoryUsageBytes, 0)
      ),
    },
    {
      label: 'Combined CPU Usage',
      value: formatPercentage(
        users.reduce((total, u) => total + Math.max(0, u.cpu), 0)
      ),
    },
  ],
  accentColor: 'border-violet-400/40 hover:border-violet-400',
  glowColor: 'group-hover:shadow-[0_0_25px_rgba(167,139,250,0.2)]',
},
    // {
    //   id: 'details' as SectionType,
    //   title: 'Details',
    //   shortcut: '8',
    //   badge: `${processes.length} PIDs`,
    //   icon: <FileCode2 size={22} className="text-rose-400" />,
    //   description: 'Low-level kernel process inspection, architectures, priorities, and paths',
    //   metrics: [
    //     { label: 'Indexed PIDs', value: `${processes.length} Processes` },
    //     { label: '64-bit Binaries', value: `${processes.filter((p) => p.architecture === '64-bit').length}` },
    //     { label: '32-bit Emulated', value: `${processes.filter((p) => p.architecture === '32-bit').length}` },
    //     { label: 'Realtime Priorities', value: `${processes.filter((p) => p.priority === 'Realtime').length} Kernel Level` },
    //   ],
    //   accentColor: 'border-rose-400/40 hover:border-rose-400',
    //   glowColor: 'group-hover:shadow-[0_0_25px_rgba(251,113,133,0.2)]',
    // },
    {
      id: 'services' as SectionType,
      title: 'Services',
      shortcut: '7',
      badge: `${runningServicesCount} / ${services.length} Running`,
      icon: <Server size={22} className="text-emerald-400" />,
      description: 'System services, background daemons, startup types, and IPC endpoints',
      metrics: [
        { label: 'Running Services', value: `${runningServicesCount} Active` },
        { label: 'Automatic Boot', value: `${services.filter((s) => s.startupType === 'Automatic').length}` },
        { label: 'Sentinel Core Daemon', value: 'Running (PID 1042)' },
      ],
      accentColor: 'border-emerald-400/40 hover:border-emerald-400',
      glowColor: 'group-hover:shadow-[0_0_25px_rgba(52,211,153,0.2)]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Tactical Banner */}
      <div className="p-4 md:p-6 from-card hud-chamfer to-card border border-hud-border/80 shadow-[0_4px_30px_rgba(0,0,0,0.8)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 bg-hud-cyan/5  blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2  bg-hud-cyan animate-ping" />
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-hud-cyan">
                SYSTEM TELEMETRY HUD ACTIVE
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold font-hud tracking-wide text-white uppercase mt-1">
              COMMAND MATRIX & SUBSYSTEM OVERVIEW
            </h2>
            <p className="text-xs md:text-sm text-slate-300 font-sans max-w-2xl mt-1 leading-relaxed">
              Select any telemetry module card below to access live diagnostic telemetry, process inspection, service lifecycle controls, and resource charts.
            </p>
          </div>

          <div className="flex items-center gap-4 p-3 font-telemetry" style={{lineHeight:'1.8rem'}}>
            <div>
              <div className="text-[25px] uppercase font-mono">CPU Core</div>
              <div className="text-[25px] font-bold text-hud-cyan">
                {formatPercentage(performance.cpu.utilizationPercentage)}
              </div>
            </div>
            <div className="w-px h-10 bg-slate-800" />
            <div>
              <div className="text-[25px] uppercase font-mono">RAM Used</div>
              <div className="text-[25px] font-bold text-hud-emerald">
                {formatBytes(performance.memory.usedBytes)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-5">
        {dashboardCards.map((card) => (
          <div
            key={card.id}
            role="button"
            tabIndex={0}
            onClick={() => {
              onNavigate(card.id);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigate(card.id);
              }
            }}
            className={`group hud-card cursor-pointer flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 ${card.accentColor} ${card.glowColor}`}
      
    >
      <div className="fchild">
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold font-hud tracking-wide text-white group-hover:text-hud-cyan transition-colors uppercase">
                        {card.title}
                      </h3>
                      <kbd className="text-[10px] font-mono px-1.5 py-0.5  group-hover:text-hud-cyan group-hover:bg-hud-cyan/10 border border-slate-700">
                        {card.shortcut}
                      </kbd>
                    </div>
                    <span className="text-[11px] font-mono font-medium text-slate-400">
                      {card.badge}
                    </span>
                  </div>
                </div>

                <div style={{marginTop:"5%"}} className="text-slate-500 group-hover:text-hud-cyan group-hover:translate-x-1 transition-all">
                  <ArrowRight size={18} />
                </div>
              </div>

              <p className="text-xs text-slate-400 mb-4 line-clamp-2 leading-relaxed font-sans">
                {card.description}
              </p>

              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-800/80">
                {card.metrics.map((m, idx) => (
                  <div key={idx} className="bg-[#070B12]/60 p-2  border border-slate-800/50">
                    <div className="text-[10px] font-mono text-slate-400 uppercase truncate">
                      {m.label}
                    </div>
                    <div className="text-xs font-semibold font-telemetry text-slate-200 truncate mt-0.5">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-2.5 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="group-hover:text-hud-cyan transition-colors">Inspect Module</span>
              <span className="text-[10px] text-slate-400">Press [{card.shortcut}]</span>
            </div>
</div>
          </div>
        ))}
      </div>
    </div>
  );
};
