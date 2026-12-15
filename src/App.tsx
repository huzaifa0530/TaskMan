import React, { useState, useEffect, useRef } from 'react';
import { SectionType, ProcessDto, SimulationMode } from './types';
import {
  telemetryService,
  TelemetrySnapshot,
} from './services/telemetryService';
import { HudHeader } from './components/layout/HudHeader';
import { MainDashboard } from './components/dashboard/MainDashboard';
import { ProcessesView } from './components/processes/ProcessesView';
import { PerformanceView } from './components/performance/PerformanceView';
import { AppHistoryView } from './components/history/AppHistoryView';
import { StartupAppsView } from './components/startup/StartupAppsView';
import { UsersView } from './components/users/UsersView';
// import { DetailsView } from './components/details/DetailsView';
import { ServicesView } from './components/services/ServicesView';
import { ProcessDetailDrawer } from './components/processes/ProcessDetailDrawer';
import { ShortcutsOverlay } from './components/common/ShortcutsOverlay';
import { EmptyState, ErrorState } from './components/common/EmptyState';

export const App: React.FC = () => {
  const [currentSection, setCurrentSection] = useState<SectionType>('dashboard');
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProcess, setSelectedProcess] = useState<ProcessDto | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [simulationMode, setSimulationMode] = useState<SimulationMode>('normal');

  // Subscribe to telemetry service
  useEffect(() => {
    const unsubData = telemetryService.subscribe((data) => {
      setTelemetry(data);
    });
    const unsubError = telemetryService.subscribeError((err) => {
      setError(err);
    });

    setSimulationMode(telemetryService.getSimulationMode());

    return () => {
      unsubData();
      unsubError();
    };
  }, []);

  // Global Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;

      if (isInput) return;

      if (e.key === 'Escape') {
        if (selectedProcess) {
          setSelectedProcess(null);
        } else if (isSettingsOpen) {
          setIsSettingsOpen(false);
        } else if (isShortcutsOpen) {
          setIsShortcutsOpen(false);
        } else if (currentSection !== 'dashboard') {
          setCurrentSection('dashboard');
          setSearchQuery('');
        }
      } else if (e.key === '?') {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
      } else if (e.key === '1') {
        setCurrentSection('dashboard');
      } else if (e.key === '2') {
        setCurrentSection('processes');
      } else if (e.key === '3') {
        setCurrentSection('performance');
      } else if (e.key === '4') {
        setCurrentSection('app-history');
      } else if (e.key === '5') {
        setCurrentSection('startup-apps');
      } else if (e.key === '6') {
        setCurrentSection('users');
      } else if (e.key === '7') {
        setCurrentSection('services');
      }
      // else if (e.key === '8') {
      //   setCurrentSection('details');
      // }
       else if (e.key === '/') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSection, selectedProcess, isSettingsOpen, isShortcutsOpen]);



  const handleToggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
  };

  const handleSimulationModeChange = (mode: SimulationMode) => {
    setSimulationMode(mode);
    telemetryService.setSimulationMode(mode);
  };

const handleKillProcess = async (pid: number): Promise<void> => {
    telemetryService.killProcess(pid);
    if (selectedProcess?.processId === pid) {
      setSelectedProcess(null);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-hud-text hud-grid-pattern flex flex-col font-sans selection:bg-hud-cyan/30">
      <HudHeader
        currentSection={currentSection}
        onNavigate={(sec) => {
          setCurrentSection(sec);
          setSearchQuery('');
        }}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8">
        {error ? (
          <ErrorState
            message={error}
            onRetry={() => telemetryService.retryConnection()}
          />
        ) : simulationMode === 'loading' || !telemetry ? (
          /* Loading Skeleton State */
          <div className="space-y-6">
            <div className="h-28 w-full bg-card/60 animate-pulse border border-hud-border/40" />
          </div>
        ) : (
          <>
            {currentSection === 'dashboard' && (
              <MainDashboard
                telemetry={telemetry}
                onNavigate={(sec) => {
                  setCurrentSection(sec);
                  setSearchQuery('');
                }}
              />
            )}

            {currentSection === 'processes' && (
              <>
                {telemetry.processes.length === 0 ? (
                  <EmptyState
                    title="No Processes Found"
                    description="No active process telemetry descriptors were returned by the system daemon."
                    onAction={() => telemetryService.retryConnection()}
                  />
                ) : (
                  <ProcessesView
                    processes={telemetry.processes}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onSelectProcess={(proc) => setSelectedProcess(proc)}
                  />
                )}
              </>
            )}

            {currentSection === 'performance' && (
              <PerformanceView performance={telemetry.performance} />
            )}

            {currentSection === 'app-history' && (
              <>
                {telemetry.appHistory.length === 0 ? (
                  <EmptyState
                    title="No Application History"
                    description="No tracked application CPU or network records exist in the current 30-day window."
                    onAction={() => telemetryService.retryConnection()}
                  />
                ) : (
                  <AppHistoryView
                    appHistory={telemetry.appHistory}
                    searchQuery={searchQuery}
                  />
                )}
              </>
            )}

            {currentSection === 'startup-apps' && (
              <>
                {telemetry.startupApps.length === 0 ? (
                  <EmptyState
                    title="No Startup Items"
                    description="No autorun registry keys or desktop startup configurations detected."
                    onAction={() => telemetryService.retryConnection()}
                  />
                ) : (
                  <StartupAppsView
                    startupApps={telemetry.startupApps}
                    searchQuery={searchQuery}
                  />
                )}
              </>
            )}

            {currentSection === 'users' && (
              <>
                {telemetry.users.length === 0 ? (
                  <EmptyState
                    title="No Active User Sessions"
                    description="No desktop or console login sessions found."
                    onAction={() => telemetryService.retryConnection()}
                  />
                ) : (
                  <UsersView
                    users={telemetry.users}
                    searchQuery={searchQuery}
        />
                )}
              </>
            )}


            {currentSection === 'services' && (
              <>
                {telemetry.services.length === 0 ? (
                  <EmptyState
                    title="No Services Detected"
                    description="No background daemons or services found in current query."
                    onAction={() => telemetryService.retryConnection()}
                  />
                ) : (
                  <ServicesView
                    services={telemetry.services}
                    searchQuery={searchQuery}
                  />
                )}
              </>
            )}
          </>
        )}
      </main>

      <ProcessDetailDrawer
        process={selectedProcess}
        onClose={() => setSelectedProcess(null)}
        onKillProcess={handleKillProcess}
      />

      <ShortcutsOverlay
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      <footer className="w-full border-t border-hud-border/40 bg-[#070B12]/90 py-2.5 px-4 lg:px-8 text-[11  px] font-mono text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span>ORION<span className='text-[#00e5ff]'>BLUE</span></span>
            </span>
            <span>•</span>
            <span>Task Manager</span>
            <span>•</span>
            <span className="text-slate-400">Press [?] for Shortcuts</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>PLATFORM: LINUX / WINDOWS</span>
            <span>UPDATE RATE: {telemetryService.getInterval()}ms</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
