export function formatBytes(bytes: number | null | undefined, decimals = 1): string {
  if (bytes === null || bytes === undefined || isNaN(bytes)) return 'Unavailable';
  if (bytes === 0) return '0 B';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const safeI = Math.min(i, sizes.length - 1);

  return `${parseFloat((bytes / Math.pow(k, safeI)).toFixed(dm))} ${sizes[safeI]}`;
}

export function formatSpeed(bytesPerSec: number | null | undefined, decimals = 1): string {
  if (bytesPerSec === null || bytesPerSec === undefined || isNaN(bytesPerSec)) return 'Unavailable';
  if (bytesPerSec === 0) return '0 B/s';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
  const i = Math.floor(Math.log(bytesPerSec) / Math.log(k));
  const safeI = Math.min(i, sizes.length - 1);

  return `${parseFloat((bytesPerSec / Math.pow(k, safeI)).toFixed(dm))} ${sizes[safeI]}`;
}

export function formatPercentage(val: number | null | undefined, decimals = 1): string {
  if (val === null || val === undefined || isNaN(val)) return 'Unavailable';
  return `${val.toFixed(decimals)}%`;
}

export function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / (3600 * 24));
  const hours = Math.floor((seconds % (3600 * 24)) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  parts.push(`${minutes}m`);
  parts.push(`${secs.toString().padStart(2, '0')}s`);

  return parts.join(' ');
}

export function formatDurationHHMMSS(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || isNaN(seconds)) return 'Unavailable';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function getUtilizationColor(percentage: number | null | undefined): {
  text: string;
  border: string;
  bg: string;
  glow: string;
} {
  if (percentage === null || percentage === undefined) {
    return {
      text: 'text-hud-muted',
      border: 'border-slate-700',
      bg: 'bg-slate-800/40',
      glow: 'transparent',
    };
  }

  if (percentage >= 80) {
    return {
      text: 'text-hud-crimson',
      border: 'border-hud-crimson/50',
      bg: 'bg-hud-crimson/15',
      glow: 'rgba(239, 68, 68, 0.35)',
    };
  }

  if (percentage >= 50) {
    return {
      text: 'text-hud-amber',
      border: 'border-hud-amber/50',
      bg: 'bg-hud-amber/15',
      glow: 'rgba(245, 158, 11, 0.35)',
    };
  }

  return {
    text: 'text-hud-cyan',
    border: 'border-hud-cyan/50',
    bg: 'bg-hud-cyan/15',  
    glow: 'rgba(0, 229, 255, 0.25)',
  };
}

export function getStatusStyle(status: string | null | undefined): {
  badge: string;
  dot: string;
  label: string;
} {
  if (!status) {
    return {
      badge: 'bg-slate-800/80 text-slate-400 border border-slate-700',
      dot: 'bg-slate-500',
      label: 'Unavailable',
    };
  }

  switch (status.toLowerCase()) {
    case 'running':
    case 'active':
    case 'enabled':
      return {
        badge: 'bg-hud-emerald/10 text-hud-emerald border border-hud-emerald/30',
        dot: 'bg-hud-emerald shadow-[0_0_8px_#10B981]',
        label: status,
      };
    case 'suspended':
    case 'paused':
    case 'warning':
    case 'medium':
      return {
        badge: 'bg-hud-amber/10 text-hud-amber border border-hud-amber/30',
        dot: 'bg-hud-amber shadow-[0_0_8px_#F59E0B]',
        label: status,
      };
    case 'stopped':
    case 'terminated':
    case 'not responding':
    case 'high':
    case 'disabled':
      return {
        badge: 'bg-hud-crimson/10 text-hud-crimson border border-hud-crimson/30',
        dot: 'bg-hud-crimson shadow-[0_0_8px_#EF4444]',
        label: status,
      };
    default:
      return {
        badge: 'bg-hud-cyan/10 text-hud-cyan border border-hud-cyan/30',
        dot: 'bg-hud-cyan shadow-[0_0_8px_#00E5FF]',
        label: status,
      };
  }
}

export function getPowerLevelStyle(level: string | null | undefined): {
  badge: string;
  text: string;
} {
  if (!level) {
    return {
      badge: 'bg-slate-800 text-slate-400 border border-slate-700',
      text: 'text-slate-400',
    };
  }

  switch (level.toLowerCase()) {
    case 'very high':
      return {
        badge: 'bg-hud-crimson/20 text-hud-crimson border border-hud-crimson/40',
        text: 'text-hud-crimson',
      };
    case 'high':
      return {
        badge: 'bg-hud-amber/20 text-hud-amber border border-hud-amber/40',
        text: 'text-hud-amber',
      };
    case 'moderate':
      return {
        badge: 'bg-amber-400/10 text-amber-300 border border-amber-400/30',
        text: 'text-amber-300',
      };
    case 'low':
      return {
        badge: 'bg-sky-500/15 text-sky-400 border border-sky-500/30',
        text: 'text-sky-400',
      };
    case 'very low':
    default:
      return {
        badge: 'bg-hud-emerald/15 text-hud-emerald border border-hud-emerald/30',
        text: 'text-hud-emerald',
      };
  }
}
