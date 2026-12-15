import React from 'react';
import {
  ArrowLeft,
  Keyboard,
} from 'lucide-react';
import { SectionType, SimulationMode } from '../../types';

interface HudHeaderProps {
  currentSection: SectionType;
  onNavigate: (section: SectionType) => void;
  onOpenSettings: () => void;
  onOpenShortcuts: () => void;
}

export const HudHeader: React.FC<HudHeaderProps> = ({
  currentSection,
  onNavigate,
  onOpenShortcuts,
}) => {
  const sectionTitles: Record<SectionType, string> = {
    dashboard: 'MAIN TELEMETRY MATRIX',
    processes: 'ACTIVE PROCESSES',
    performance: 'HARDWARE SUBSYSTEMS',
    'app-history': 'APPLICATION RESOURCE HISTORY',
    'startup-apps': 'BOOT SEQUENCE SERVICES',
    users: 'ACTIVE USER SESSIONS',
    details: 'TECHNICAL PROCESS INSPECTOR',
    services: 'BACKGROUND DAEMONS & SERVICES',
  };

  return (
    <header className="top-0 z-30 w-full bg-[#070B12]/90 backdrop-blur-md border-b border-hud-border/50 px-4 lg:px-8 py-3 transition-colors">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 w-full md:w-auto">
          {currentSection !== 'dashboard' ? (
            <button
              onClick={() => {
                onNavigate('dashboard');
              }}
              className="flex items-center gap-2 px-3 py-1.5 hud-chamfer bg-card hover:bg-elevated text-hud-cyan border border-hud-border/70 text-xs font-semibold uppercase tracking-wider transition-all focus:outline-none focus:ring-2 focus:ring-hud-cyan"
              title="Return to Main Dashboard (Esc)"
              aria-label="Return to Main Dashboard"
            >
              <ArrowLeft size={14} />
            </button>
          ) : (
            ""
          )}

          <div>
            <div className="flex items-center gap-2">
              <h1 style={{fontFamily:"monospace"}} className="font-bold font-hud  text-white uppercase flex items-center gap-1">
                <span className="text-hud-cyan" style={{fontWeight:"bolder",fontSize:"30px"}}>Orion</span>
                <span  style={{fontWeight:"bolder",fontSize:"30px"}}>Blue</span>
              </h1>
              
            </div>
          </div>
        </div>

        {/* Center: Search Field (contextual) */}
        {currentSection !== 'dashboard' && currentSection !== 'performance' && (
          <div className="relative w-full md:w-64 lg:w-80">
          
          </div>
        )}

        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end flex-wrap">
          


          <button
            onClick={() => {
              onOpenShortcuts();
            }}
            className="p-1.5  hover:text-[#00E5FF] transition-colors focus:outline-none focus:ring-1 focus:ring-hud-cyan flex " style={{justifyContent:"center",justifyItems:"baseline",alignItems:"baseline",gap:"10px"}}
            title="Keyboard Shortcuts (?)"
          >
            <Keyboard size={14} /> Shortcuts
          </button>

        </div>
      </div>
    </header>
  );
};
