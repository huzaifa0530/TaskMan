import React, { useState } from 'react';
import {
  Cpu,
  Terminal,
  Server,
  Database,
  Globe,
  Radio,
  Volume2,
  Shield,
  Layers,
  Code2,
  Box,
} from 'lucide-react';

interface ProcessIconProps {
  name: string;
  iconUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ProcessIcon: React.FC<ProcessIconProps> = ({
  name,
  iconUrl,
  size = 'md',
  className = '',
}) => {
  const [imageError, setImageError] = useState(false);

  const sizeClasses = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  const iconSizes = {
    sm: 14,
    md: 18,
    lg: 24,
  };

  const getFallbackIcon = () => {
    const lower = name.toLowerCase();
    const isize = iconSizes[size];

    if (lower.includes('chrome') || lower.includes('firefox') || lower.includes('browser') || lower.includes('edge')) {
      return <Globe size={isize} className="text-hud-cyan" />;
    }
    if (lower.includes('bash') || lower.includes('sh') || lower.includes('cmd') || lower.includes('terminal') || lower.includes('powershell')) {
      return <Terminal size={isize} className="text-hud-emerald" />;
    }
    if (lower.includes('code') || lower.includes('dev') || lower.includes('rust') || lower.includes('node') || lower.includes('python')) {
      return <Code2 size={isize} className="text-sky-400" />;
    }
    if (lower.includes('audio') || lower.includes('sound') || lower.includes('pulse') || lower.includes('pipewire')) {
      return <Volume2 size={isize} className="text-hud-amber" />;
    }
    if (lower.includes('sql') || lower.includes('db') || lower.includes('postgres') || lower.includes('mongo') || lower.includes('redis')) {
      return <Database size={isize} className="text-violet-400" />;
    }
    if (lower.includes('docker') || lower.includes('container') || lower.includes('podman') || lower.includes('kube')) {
      return <Box size={isize} className="text-cyan-400" />;
    }
    if (lower.includes('security') || lower.includes('sentinel') || lower.includes('firewall') || lower.includes('auth')) {
      return <Shield size={isize} className="text-hud-emerald" />;
    }
    if (lower.includes('net') || lower.includes('wifi') || lower.includes('eth') || lower.includes('resolve')) {
      return <Radio size={isize} className="text-hud-sky" />;
    }
    if (lower.includes('system') || lower.includes('daemon') || lower.includes('init') || lower.includes('kernel')) {
      return <Server size={isize} className="text-slate-300" />;
    }

    return <Layers size={isize} className="text-hud-cyan" />;
  };

  return (
    <div
      className={`relative flex items-center justify-center rounded-lg bg-[#121C2D] border border-hud-border/70 flex-shrink-0 ${sizeClasses[size]} ${className}`}
    >
      {iconUrl && !imageError ? (
        <img
          src={iconUrl}
          alt={name}
          className="w-3/4 h-3/4 object-contain"
          onError={() => setImageError(true)}
        />
      ) : (
        getFallbackIcon()
      )}
    </div>
  );
};
