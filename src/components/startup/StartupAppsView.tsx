
import React, { useState, useEffect } from 'react';
import { ToggleLeft, ToggleRight } from 'lucide-react';
import { StartupAppDto } from '../../types';
import { getStatusStyle } from '../../utils/formatters';
import { telemetryService } from '../../services/telemetryService';

interface StartupAppsViewProps {
  startupApps: StartupAppDto[];
  searchQuery: string;
}

export const StartupAppsView: React.FC<StartupAppsViewProps> = ({
  startupApps,
}) => {
  const [apps, setApps] = useState(startupApps);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    setApps(startupApps);
  }, [startupApps]);

const handleToggle = async (app: StartupAppDto) => {
  if (loadingId) return;

  const enabled = app.status !== 'Enabled';

  setLoadingId(app.id);

  try {
    await telemetryService.toggleStartupApp(app, enabled);
  } catch (error) {
    console.error('Startup toggle failed:', error);
    alert('Failed to update startup app. Check permissions and try again.');
  } finally {
    setLoadingId(null);
  }
};

  const enabledCount = apps.filter(
    (a) => a.status === 'Enabled'
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 hud-chamfer px-6">
        <div>
          <h3 className="text-base font-bold font-hud text-white uppercase">
            BOOT LAUNCH SENTINEL & INITIALIZATION
          </h3>
          <p className="text-xs font-mono text-slate-400">
            <span className="text-hud-emerald font-bold">{enabledCount}</span>
            {' '}apps enabled out of{' '}
            <span className="text-white font-bold">{apps.length}</span>
            {' '}total boot items
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {apps.map((app) => {
          const isEnabled = app.status === 'Enabled';
          const statusStyle = getStatusStyle(app.status);
          const isLoading = loadingId === app.id;

          return (
            <div
              key={app.id}
              className="hud-card group p-4 flex flex-col justify-between transition-all duration-150"
            >
              <div>
                <div className="mb-3">
                  <h4 className="text-sm font-bold text-white truncate font-sans">
                    {app.name}
                  </h4>
                </div>

                <div className="space-y-2 my-3 text-xs font-mono">
                  <div className="p-2.5">
                    <div className="text-[10px] text-slate-400 uppercase mb-1">
                      Launch Command Line
                    </div>
                    <div className="text-slate-300 text-[11px] bg-slate-800 truncate select-all">
                      {app.command || (
                        <span className="italic text-slate-400">
                          Unavailable
                        </span>
                      )}
                    </div>
                  </div>

                  {app.location && (
                    <div className="text-[10px] text-slate-400 truncate px-1">
                      Target: {app.location}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-mono">
                  <span className={`w-2 h-2 rounded-full ${statusStyle.dot}`} />
                  <span className={isEnabled ? 'text-hud-emerald font-semibold' : 'text-slate-400'}>
                    {app.status}
                  </span>
                </span>

              <button
  type="button"
  disabled={loadingId === app.id || app.startupType === 'Store app'}
  onClick={() => handleToggle(app)}
  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono transition-all disabled:opacity-40 ${
    isEnabled
      ? 'text-[#00e5ff]'
      : 'text-slate-300'
  }`}
  aria-label={`Toggle startup status for ${app.name}`}
>
  {isEnabled ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
  <span>
    {loadingId === app.id
      ? 'Updating...'
      : isEnabled ? 'Disable' : 'Enable'}
  </span>
</button> 
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
