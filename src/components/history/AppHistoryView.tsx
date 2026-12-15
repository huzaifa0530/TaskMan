
import React, { useState, useMemo } from 'react';
import {  History,  Cpu,  Wifi,  ArrowUpDown,  Layers,} from 'lucide-react';

import { AppHistoryDto } from '../../types';
import {
  formatBytes,
  formatDurationHHMMSS,
} from '../../utils/formatters';

interface AppHistoryViewProps {
  appHistory: AppHistoryDto[];
  searchQuery: string;
}

type SortField = 'cpu' | 'network' | 'name';

export const AppHistoryView: React.FC<AppHistoryViewProps> = ({
  appHistory,
  searchQuery,
}) => {
  const [sortField, setSortField] = useState<SortField>('cpu');
  const [sortAsc, setSortAsc] = useState(false);

  const filteredHistory = useMemo(() => {
    let result = [...appHistory];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();

      result = result.filter((app) =>
        app.name.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'cpu':
          comparison =
            (b.cpuTimeSeconds ?? -1) -
            (a.cpuTimeSeconds ?? -1);
          break;

        case 'network':
          comparison =
            (b.networkBytes ?? -1) -
            (a.networkBytes ?? -1);
          break;

        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
      }

      return sortAsc ? -comparison : comparison;
    });

    return result;
  }, [appHistory, searchQuery, sortField, sortAsc]);

  const handleSortChange = (field: SortField) => {

    if (sortField === field) {
      setSortAsc((previous) => !previous);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 flex items-center gap-3.5">
          <div>
            <div className="text-[20px] font-mono uppercase">
              Applications Tracked
            </div>
            <div className="text-sm pt-2 font-bold text-white font-hud">
              {appHistory.length} Applications
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 bg-card p-3.5  hud-chamfer-sm">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5 uppercase mr-1">
            <ArrowUpDown size={13} className="text-hud-cyan" />
            Sort By:
          </span>

          {(
            [
              { id: 'cpu', label: 'CPU Time' },
              { id: 'network', label: 'Network Usage' },
              { id: 'name', label: 'App Name' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => handleSortChange(item.id)}
              className={`px-2.5 py-1 text-xs font-mono transition-all border flex items-center gap-1 ${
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

        <div className="text-xs font-mono text-slate-400">
          Tracking{' '}
          <span className="text-white font-bold">
            {filteredHistory.length}
          </span>{' '}
          apps
        </div>
      </div>

      {filteredHistory.length === 0 ? (
        <div className="p-10  bg-card border border-hud-border/70 text-center">
          <History size={30} className="mx-auto mb-3 text-slate-500" />
          <p className="text-sm font-bold text-white">
            No Application History Available
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Application history data will appear when the API returns records.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredHistory.map((app, index) => (
            <div
              key={`${app.name}-${index}`}
              tabIndex={0}
              className="hud-card group p-4  flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-hud-cyan"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white group-hover:text-hud-cyan transition-colors truncate font-sans">
                      {app.name}
                    </h4>
                  </div>
                </div>

                <div className="space-y-3 my-3 text-xs font-mono">

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
                      <Cpu size={11} className="text-hud-cyan" />
                      Accumulated CPU
                    </span>
                    <span className="font-telemetry font-bold text-hud-cyan">
                      {formatDurationHHMMSS(app.cpuTimeSeconds)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
                      <Wifi size={11} className="text-hud-emerald" />
                      Total Network
                    </span>
                    <span className="font-telemetry font-bold text-hud-emerald">
                      {app.network}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
                      <Wifi size={11} className="text-hud-cyan" />
                      Metered Data
                    </span>
                    <span className="font-telemetry text-slate-300">
                      {app.meteredNetwork}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
                      <Layers size={11} />
                      Tile Updates
                    </span>
                    <span className="font-telemetry text-slate-300">
                      {app.tileUpdates}
                    </span>
                  </div>

                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
