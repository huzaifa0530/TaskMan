import React, { useState, useMemo } from 'react';
import {
  Play,
  Square,
  RotateCw,
  Sliders,
  Workflow,
  X,
  Filter,
  ExternalLink,
  Search,
  Copy,
  Monitor,
  Settings2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ServiceDto, ServiceStartupType } from '../../types';
import { getStatusStyle } from '../../utils/formatters';
import { telemetryService } from '../../services/telemetryService';

interface ServicesViewProps {
  services: ServiceDto[];
  searchQuery: string;
}

export const ServicesView: React.FC<ServicesViewProps> = ({
  services,
  searchQuery,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [activePropertiesService, setActivePropertiesService] =
    useState<ServiceDto | null>(null);
  const [expandedName, setExpandedName] = useState<string | null>(null);

  const filteredServices = useMemo(() => {
    let result = [...services];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (s) =>
          s.serviceName.toLowerCase().includes(q) ||
          s.displayName.toLowerCase().includes(q) ||
          (s.description && s.description.toLowerCase().includes(q))
      );
    }

    if (filterStatus !== 'all') {
      result = result.filter(
        (s) => s.status.toLowerCase() === filterStatus.toLowerCase()
      );
    }

    return result;
  }, [services, searchQuery, filterStatus]);

  const currentPropertiesService = useMemo(() => {
    if (!activePropertiesService) return null;
    return (
      services.find(
        (s) => s.serviceName === activePropertiesService.serviceName
      ) || activePropertiesService
    );
  }, [services, activePropertiesService]);

  const handleStart = async (serviceName: string) => {
    try {
      await telemetryService.startService(serviceName);
    } catch (error) {
      alert(`Failed to start service: ${error}`);
    }
  };

  const handleStop = async (serviceName: string) => {
    try {
      await telemetryService.stopService(serviceName);
    } catch (error) {
      alert(`Failed to stop service: ${error}`);
    }
  };

  const handleRestart = async (serviceName: string) => {
    try {
      await telemetryService.restartService(serviceName);
    } catch (error) {
      alert(`Failed to restart service: ${error}`);
    }
  };

  const handleOpenServicesConsole = async (serviceName: string) => {
    try {
      const res = await fetch(
        'https://localhost:7236/api/Services/open-console',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ serviceName }),
        }
      );
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status}: ${text || res.statusText}`);
      }
    } catch (err) {
      alert(`Failed to open Services console:\n${String(err)}`);
    }
  };

  const handleGoToDetails = (srv: ServiceDto) => {
    if (!srv.processId) {
      alert('This service has no active process.');
      return;
    }
    window.dispatchEvent(
      new CustomEvent('navigate', {
        detail: { section: 'processes', search: String(srv.processId) },
      })
    );
  };

  const handleSearchOnline = (srv: ServiceDto) => {
    const url = `https://www.bing.com/search?q=${encodeURIComponent(
      srv.serviceName + ' windows service'
    )}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = (srv: ServiceDto) => {
    const text = `${srv.displayName}\t${srv.status}\t${srv.serviceName}`;
    navigator.clipboard.writeText(text).then(
      () => alert('Copied to clipboard.'),
      () => alert('Copy failed.')
    );
  };

  const handleOpenProperties = (srv: ServiceDto) => {
    setActivePropertiesService(srv);
  };

  const toggleAccordion = (serviceName: string) => {
    setExpandedName((cur) => (cur === serviceName ? null : serviceName));
  };

  const runningCount = services.filter((s) => s.status === 'Running').length;
  const stoppedCount = services.filter((s) => s.status === 'Stopped').length;

  return (
    <div className="space-y-5">
      {/* ================= Header ================= */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 px-5 hud-chamfer bg-card border border-hud-border/70">
        <div className="flex items-center gap-3">
          <div>
            <h3 className="text-base font-bold font-hud text-white uppercase">
              BACKGROUND SERVICES & SYSTEM DAEMONS
            </h3>
            <p className="text-xs font-mono ">
              <span className="text-hud-emerald font-bold">{runningCount}</span>{' '}
              running, <span className="">{stoppedCount}</span> stopped • Total{' '}
              <span className="text-white font-bold">{services.length}</span>{' '}
              services
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-mono mr-1 flex items-center gap-1">
            <Filter size={12} className="text-hud-cyan" />
            Status:
          </span>
          {['all', 'running', 'stopped'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all border ${
                filterStatus === st
                  ? 'bg-hud-cyan/15 text-hud-cyan border-hud-cyan font-bold shadow-[0_0_8px_rgba(0,229,255,0.2)]'
                  : 'bg-canvas border-hud-border/40 hover:text-white'
              }`}
            >
              {st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* ================= Properties Panel ================= */}
      {currentPropertiesService && (
        <div className="p-6 rounded-2xl bg-[#0D1420] border border-hud-cyan/70 shadow-[0_0_30px_rgba(0,229,255,0.15)] space-y-5 animate-in slide-in-from-top-3 duration-200">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-hud-border/60">
            <div className="flex items-center gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold font-hud text-white">
                    {currentPropertiesService.displayName}
                  </h3>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {currentPropertiesService.serviceName}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs font-mono ">
                  <span>
                    Log On: {currentPropertiesService.logOnAs || 'LocalSystem'}
                  </span>
                  {currentPropertiesService.processId && (
                    <>
                      <span>•</span>
                      <span className="text-hud-cyan">
                        PID {currentPropertiesService.processId}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => setActivePropertiesService(null)}
              className="p-1.5 rounded-lg hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-hud-cyan"
              aria-label="Close service properties"
            >
              <X size={20} />
            </button>
          </div>

          <div className="text-xs text-slate-300 leading-relaxed font-sans bg-canvas p-3 rounded-xl border border-slate-800">
            {currentPropertiesService.description || (
              <span className="italic ">
                No extended description provided by service publisher.
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-canvas border border-slate-800 space-y-3">
              <div className="text-[10px] uppercase flex items-center gap-1.5 font-bold">
                <Workflow size={13} className="text-hud-cyan" />
                Service Execution Control
              </div>

              <div className="flex items-center gap-2">
                <span>Current Status:</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    getStatusStyle(currentPropertiesService.status).badge
                  }`}
                >
                  {currentPropertiesService.status}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-2 flex-wrap">
                <button
                  type="button"
                  disabled={
                    currentPropertiesService.status === 'Running' ||
                    currentPropertiesService.status === 'Starting'
                  }
                  onClick={() =>
                    handleStart(currentPropertiesService.serviceName)
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-hud-emerald/15 hover:bg-hud-emerald text-hud-emerald hover:text-white border border-hud-emerald/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <Play size={13} />
                  Start
                </button>

                <button
                  type="button"
                  disabled={
                    currentPropertiesService.status === 'Stopped' ||
                    currentPropertiesService.status === 'Stopping'
                  }
                  onClick={() =>
                    handleStop(currentPropertiesService.serviceName)
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-hud-crimson/15 hover:bg-hud-crimson text-hud-crimson hover:text-white border border-hud-crimson/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <Square size={13} />
                  Stop
                </button>

                <button
                  type="button"
                  disabled={currentPropertiesService.status !== 'Running'}
                  onClick={() =>
                    handleRestart(currentPropertiesService.serviceName)
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500 text-sky-400 hover:text-white border border-sky-500/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <RotateCw size={13} />
                  Restart
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-canvas border border-slate-800 space-y-3">
              <div className="text-[10px] uppercase flex items-center gap-1.5 font-bold">
                <Sliders size={13} className="text-hud-cyan" />
                Startup Type Configuration
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    'Automatic',
                    'Manual',
                    'Disabled',
                    'Automatic (Delayed)',
                  ] as ServiceStartupType[]
                ).map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`p-2 rounded-lg text-xs font-mono transition-all border ${
                      currentPropertiesService.startupType === type
                        ? 'bg-hud-cyan/20 border-hud-cyan text-hud-cyan font-bold shadow-[0_0_8px_rgba(0,229,255,0.2)]'
                        : 'bg-card border-hud-border/40 hover:text-white'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="p-3 rounded-xl bg-canvas border border-slate-800 text-slate-300 truncate select-all">
              <span className="text-[10px] uppercase block mb-0.5">
                Path To Executable:
              </span>
              {currentPropertiesService.executablePath || (
                <span className="italic ">Unavailable</span>
              )}
            </div>

            <div className="p-3 rounded-xl bg-canvas border border-slate-800 text-slate-300 truncate">
              <span className="text-[10px] uppercase block mb-0.5">
                Service Group:
              </span>
              {currentPropertiesService.group || (
                <span className="italic ">No group</span>
              )}
            </div>

            <div className="p-3 rounded-xl bg-canvas border border-slate-800">
              <span className="text-[10px] uppercase block mb-1">
                Service Dependencies:
              </span>
              <div className="flex gap-2 flex-wrap">
                {currentPropertiesService.dependencies.length > 0 ? (
                  currentPropertiesService.dependencies.map((dep) => (
                    <span
                      key={dep}
                      className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[11px]"
                    >
                      {dep}
                    </span>
                  ))
                ) : (
                  <span className="italic text-[11px]">
                    No explicit dependencies registered
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= Service Cards ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
        {filteredServices.map((srv) => {
          const statusStyle = getStatusStyle(srv.status);
          const isRunning = srv.status === 'Running';
          const isStopped = srv.status === 'Stopped';
          const isOpen = expandedName === srv.serviceName;

          /* 8-item menu — Pause/Resume removed */
          const menuItems = [
            {
              id: 'start',
              label: 'Start Service',
              icon: <Play size={14} />,
              disabled: isRunning || srv.status === 'Starting',
              onClick: () => handleStart(srv.serviceName),
            },
            {
              id: 'stop',
              label: 'Stop Service',
              icon: <Square size={14} />,
              disabled: isStopped || srv.status === 'Stopping',
              danger: true,
              onClick: () => handleStop(srv.serviceName),
            },
            {
              id: 'restart',
              label: 'Restart Service',
              icon: <RotateCw size={14} />,
              disabled: !isRunning,
              onClick: () => handleRestart(srv.serviceName),
            },
            {
              id: 'properties',
              label: 'Properties',
              icon: <Settings2 size={14} />,
              onClick: () => handleOpenProperties(srv),
            },
            {
              id: 'goto-details',
              label: 'Go to Details',
              icon: <Monitor size={14} />,
              disabled: !srv.processId,
              onClick: () => handleGoToDetails(srv),
            },
            {
              id: 'open-console',
              label: 'Open Services Console',
              icon: <ExternalLink size={14} />,
              onClick: () => handleOpenServicesConsole(srv.serviceName),
            },
            {
              id: 'search-online',
              label: 'Search Online',
              icon: <Search size={14} />,
              onClick: () => handleSearchOnline(srv),
            },
            {
              id: 'copy',
              label: 'Copy',
              icon: <Copy size={14} />,
              onClick: () => handleCopy(srv),
            },
          ];

          return (
            <div
              key={srv.serviceName}
              className={`hud-card group rounded-xl flex flex-col transition-all duration-150 border overflow-hidden ${
                activePropertiesService?.serviceName === srv.serviceName
                  ? 'border-hud-cyan ring-1 ring-hud-cyan bg-card'
                  : isOpen
                  ? 'border-hud-cyan/60 bg-card'
                  : ''
              }`}
            >
              {/* Accordion Header */}
              <button
                type="button"
                onClick={() => toggleAccordion(srv.serviceName)}
                aria-expanded={isOpen}
                className="p-4 text-left w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-hud-cyan"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xl font-bold text-white group-hover:text-hud-cyan transition-colors truncate font-sans">
                      {srv.displayName}
                    </h4>
                    <div className="text-[15px] font-mono truncate mt-0.5">
                      {srv.serviceName}
                    </div>

                    <p className="text-lg line-clamp-2 my-2 leading-relaxed font-sans min-h-[2.5rem]">
                      {srv.description || (
                        <span className="italic ">
                          Unavailable / No description
                        </span>
                      )}
                    </p>

                    <div className="grid grid-cols-3 gap-2 my-1 text-xs font-mono">
                      <div className="p-2">
                        <div className="text-[10px] uppercase">State</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}
                          />
                          <span className="font-bold">{srv.status}</span>
                        </div>
                      </div>
                      <div className="p-2">
                        <div className="text-[10px] uppercase">PID</div>
                        <div className="mt-0.5 text-slate-400">
                          {srv.processId ? srv.pid : 'None'}
                        </div>
                      </div>
                      <div className="p-2 min-w-0">
                        <div className="text-[10px] uppercase">Group</div>
                        <div
                          className="mt-0.5 text-slate-400 truncate"
                          title={srv.group ?? ''}
                        >
                          {srv.group || (
                            <span className="italic text-slate-600">—</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 mt-1 text-slate-400 group-hover:text-hud-cyan transition-colors">
                    {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>
              </button>

              {/* Accordion Body */}
              {isOpen && (
                <div className="border-t border-hud-border/60 bg-[#070B12]/60 px-2 py-1.5 space-y-0.5">
                  {menuItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={item.disabled}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (item.disabled) return;
                        item.onClick();
                        setExpandedName(null);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-md text-xs font-mono text-left transition-colors ${
                        item.disabled
                          ? 'text-slate-600 cursor-not-allowed'
                          : item.danger
                          ? 'text-red-400 hover:bg-red-500/10'
                          : 'text-slate-200 hover:bg-hud-cyan/10 hover:text-hud-cyan'
                      }`}
                    >
                      {item.icon && (
                        <span className="shrink-0">{item.icon}</span>
                      )}
                      <span className="flex-1">{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};