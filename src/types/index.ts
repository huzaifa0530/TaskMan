/**
 * Core Data Contracts for A.R.C. / JARVIS System Monitor
 * Strictly typed with nullable telemetry metrics to guarantee UI resilience
 */

export type ProcessStatus = 'Running' | 'Suspended' | 'Not Responding' | 'Terminated';
export type ProcessPriority = 'Realtime' | 'High' | 'Above Normal' | 'Normal' | 'Below Normal' | 'Low';
export type ProcessArchitecture = '64-bit' | '32-bit';
export type PowerUsageLevel = 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High';
export type PowerUsageTrend = 'Increasing' | 'Decreasing' | 'Stable';

export interface ProcessDto {
  processId: number;
  parentProcessId: number | null;
  processName: string;
  processIcon: string | null;
  executablePath: string | null;
  userName: string | null;
  status: ProcessStatus | null;
  startTime: string | null;
  priority: ProcessPriority | null;
  architecture: ProcessArchitecture | null;
  
  // CPU Telemetry
  usagePercentage: number | null; // Overall CPU % (0 - 100)
  cpuTimeSeconds: number | null;

  // Memory Telemetry
  memoryBytes: number | null;
  usageMB: number | null;
  memorySharePercentage: number | null; // Relative to total system RAM

  // Disk I/O Speeds
  readBytesPerSecond: number | null;
  writeBytesPerSecond: number | null;
  totalBytesPerSecond: number | null;

  // Network Throughput
  downloadBytesPerSecond: number | null;
  uploadBytesPerSecond: number | null;

  // GPU Telemetry
  gpuPercentage: number | null;
  gpuEngine: string | null; // e.g. "3D", "Video Decode", "Copy"
  gpuMemoryBytes: number | null;

  // Power & Resource Impact
  powerUsageLevel: PowerUsageLevel | null;
  powerUsageTrend: PowerUsageTrend | null;

  // Advanced Technical Metrics
  threadsCount: number | null;
  handlesCount: number | null;
  commandLine: string | null;
}
export interface ProcessGroupDto {
  groupKey: string;
  category: 'Apps' | 'Background' | 'Windows';
  processId: number;
  applicationName: string;
  executablePath: string | null;
  groupType: string;
  processCount: number;
  windowCount: number;
  hasVisibleWindow: boolean;
  memoryBytes: number;
  cpuPercentage: number | null;
  diskReadMBps: number | null;
  diskWriteMBps: number | null;
  diskTotalMBps: number | null;
  networkUploadBytesPerSecond: number | null;
  networkDownloadBytesPerSecond: number | null;
  networkTotalBytesPerSecond: number | null;
  gpuPercentage: number | null;
  powerUsage: string;
  serviceNames: string[];
  serviceDisplayNames: string[];
  processes: ProcessDto[];
}
export interface MetricDataPoint {
  timestamp: number;
  value: number;
}


export interface CpuTelemetry {
  utilizationPercentage: number;
  clockSpeedGHz: number;
  baseSpeedGHz: number;
  sockets: number;
  cores: number;
  logicalProcessors: number;
  virtualization: boolean;
  l1CacheKB: number;
  l2CacheKB: number;
  l3CacheKB: number;
  uptimeSeconds: number;
  processesCount: number;
  threadsCount: number;
  handlesCount: number;
  history: number[];
}

export interface MemoryTelemetry {
  totalBytes: number;
  usedBytes: number;
  availableBytes: number;
  cachedBytes: number;
  committedBytes: number;
  commitLimitBytes: number;
  pagedPoolBytes: number;
  nonPagedPoolBytes: number;
  speedMHz: number;
  slotsUsed: string;
  compressedMemoryGB: number;
  formFactor: string;
  hardwareReservedBytes: number;
  history: number[];
}
export interface DiskTelemetry {
  diskNumber: number;              // ✅ NEW — from API
  diskName: string;
  modelName: string;
  driveLetters: string[];
  diskType: string;

  activeTimePercentage: number;
  responseTimeMs: number;

  capacityBytes: number;
  formattedBytes: number;

  systemDisk: boolean;
  pageFile: boolean;

  readBytesPerSec: number;
  writeBytesPerSec: number;

  // Disk "Active time %" history (one value per sample, 0-100)
  activeTimeHistory: number[];     // ✅ NEW — real API field

  // Disk "Transfer rate KB/s" history (combined R+W, one value per sample)
  transferRateHistory: number[];   // ✅ NEW — real API field

  // Legacy aliases (kept so existing chart components don't break)
  readHistory: number[];
  writeHistory: number[];
}

export interface NetworkTelemetry {
  downloadBytesPerSec: number;
  uploadBytesPerSec: number;
  adapterName: string;
  adapterModel: string;
  ssid: string;
  connectionType: string;
  ipv4Address: string;
  ipv6Address: string;
  linkSpeedGbps: number;
  signalStrengthPercentage?: number;
  dnsServers: string[];
  sendHistory: number[];
  receiveHistory: number[];

  historyTimestamps?: number[];
}
export interface GpuTelemetry {
  utilizationPercentage: number;
  dedicatedMemoryTotalBytes: number;
  dedicatedMemoryUsedBytes: number;
  sharedMemoryTotalBytes: number;
  sharedMemoryUsedBytes: number;
  temperatureC: number;
  engineInfo: string;
  driverVersion: string;
  driverDate: string;
  directXVersion: string;
  physicalLocation: string;
  history: number[];
}

export interface SystemPerformanceDto {
  cpu: CpuTelemetry;
  memory: MemoryTelemetry;
  disk: DiskTelemetry;
  network: NetworkTelemetry;
  gpu: GpuTelemetry;
}


export interface AppHistoryDto {
  name: string;
  cpuTime: string;
  cpuTimeSeconds: number;

  network: string;
  networkBytes: number;

  meteredNetwork: string;
  meteredNetworkBytes: number;

  tileUpdates: string;
  tileUpdateBytes: number;
}

export type StartupImpact = 'High' | 'Medium' | 'Low' | 'Not measured';

export interface StartupAppDto {
  id: string;
  name: string;
  publisher: string | null;
  status: 'Enabled' | 'Disabled';
  startupImpact: StartupImpact | null;
  startupType: string;
  command: string;
  location: string;
}

export interface UserSessionDto {
  username: string;
  sessionId: number;
  sessionStatus: string;
  processCount: number;
  cpu: number;
  memoryUsageBytes: number;
  memoryUsageMB: number;
  diskReadMBps: number;
  diskWriteMBps: number;
  diskTotalMBps: number;
  networkUploadBytesPerSecond: number;
  networkDownloadBytesPerSecond: number;
  networkMbps: number;
  gpuUsagePercentage: number;
  gpuEngines: string[];
    processes: ProcessDto[]; 
}

export type ServiceStatus = 'Running' | 'Stopped' | 'Paused' | 'Starting' | 'Stopping';
export type ServiceStartupType = 'Automatic' | 'Manual' | 'Disabled' | 'Automatic (Delayed)';

export interface ServiceDto {
  serviceName: string;
  pid: string;
  displayName: string;
  description: string | null;
  status: ServiceStatus;
  startupType: ServiceStartupType | null;
  logOnAs: string | null;
  processId: number | null;
  dependencies: string[];
  executablePath: string | null;
  group: string | null;        // ✅ ADD THIS
}
export type SectionType = 
  | 'dashboard'
  | 'processes'
  | 'performance'
  | 'app-history'
  | 'startup-apps'
  | 'users'
  | 'details'
  | 'services';

export type PerformanceResource = 'cpu' | 'memory' | 'disk' | 'network' | 'gpu';

export type SimulationMode = 'normal' | 'loading' | 'empty' | 'unavailable_metrics' | 'error';

export interface GlobalShortcutConfig {
  keyCombo: string;
  enabled: boolean;
  status: 'registered' | 'conflict' | 'permission_required' | 'reserved_warning';
  errorMessage?: string;
  platform: 'windows' | 'linux';
  linuxDisplayServer: 'x11' | 'wayland';
}
