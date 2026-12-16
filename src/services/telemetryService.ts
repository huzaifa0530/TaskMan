import {
  ProcessDto,
  ProcessGroupDto,
  SystemPerformanceDto,
  AppHistoryDto,
  StartupAppDto,
  UserSessionDto,
  ServiceDto,
  SimulationMode,
} from '../types';
import { INITIAL_PERFORMANCE } from './mockData';

// const API_BASE_URL = 'http://localhost:8002';
const API_BASE_URL =
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ||
  (window.location.hostname === 'localhost' ? 'http://localhost:5000' : 'http://localhost:5000');
//const API_BASE_URL = 'http://localhost:5000';
// const API_BASE_URL = 'https://localhost:7236';
// const API_BASE_URL = 'http://huzaifadot.pagekite.me';
const POLL_INTERVAL = 1000;

type AnyRecord = Record<string, any>;
interface AppHistoryApiResponse {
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

export interface PerformanceApiResponse {
  cpuUtilization: number;
  gpuUtilization: number;
  memoryUtilization: number;
  diskActiveTimePercent: number;
  networkSendKbps: number;
  networkReceiveKbps: number;
  networkTotalKbps: number;
}



const POWER_RANK: Record<string, number> = {
  'not supported': 0,
  'very low': 1,
  low: 2,
  moderate: 3,
  high: 4,
  'very high': 5,
};

export const powerRank = (value?: string | null): number =>
  POWER_RANK[(value ?? '').toLowerCase()] ?? 0;

export type ProcessSortKey =
  | 'name'
  | 'cpu'
  | 'memory'
  | 'disk'
  | 'network'
  | 'gpu'
  | 'power';

export type SortDirection = 'asc' | 'desc';

const processSortValue = (
  p: ProcessDto,
  key: ProcessSortKey
): number | string => {
  const a = p as any;
  switch (key) {
    case 'name':
      return String(a.processName ?? '').toLowerCase();
    case 'cpu':
      return a.usagePercentage ?? 0;
    case 'memory':
      return a.memoryBytes ?? 0;
    case 'disk':
      return (a.readBytesPerSecond ?? 0) + (a.writeBytesPerSecond ?? 0);
    case 'network':
      return (a.uploadBytesPerSecond ?? 0) + (a.downloadBytesPerSecond ?? 0);
    case 'gpu':
      return a.gpuPercentage ?? 0;
    case 'power':
      return powerRank(a.powerUsageLevel);
  }
};

const groupSortValue = (
  g: ProcessGroupDto,
  key: ProcessSortKey
): number | string => {
  switch (key) {
    case 'name':
      return g.applicationName.toLowerCase();
    case 'cpu':
      return g.cpuPercentage ?? -1;
    case 'memory':
      return g.memoryBytes;
    case 'disk':
      return g.diskTotalMBps ?? -1;
    case 'network':
      return g.networkTotalBytesPerSecond ?? -1;
    case 'gpu':
      return g.gpuPercentage ?? -1;
    case 'power':
      return powerRank(g.powerUsage);
  }
};

const compare = (a: number | string, b: number | string, dir: SortDirection) =>
  (a < b ? -1 : a > b ? 1 : 0) * (dir === 'asc' ? 1 : -1);

/** Sort a flat process list by cpu / memory / disk / network / gpu / power / name. */
export const sortProcesses = (
  list: ProcessDto[],
  key: ProcessSortKey,
  dir: SortDirection = 'desc'
): ProcessDto[] =>
  [...list].sort((a, b) =>
    compare(processSortValue(a, key), processSortValue(b, key), dir)
  );

/** Sort groups (and the children inside each group) by the same key. */
export const sortProcessGroups = (
  list: ProcessGroupDto[],
  key: ProcessSortKey,
  dir: SortDirection = 'desc'
): ProcessGroupDto[] =>
  [...list]
    .sort((a, b) => compare(groupSortValue(a, key), groupSortValue(b, key), dir))
    .map((g) => ({ ...g, processes: sortProcesses(g.processes, key, dir) }));

export interface TelemetrySnapshot {
  processes: ProcessDto[];
  processGroups: ProcessGroupDto[];
  performance: SystemPerformanceDto;
  performanceApi: PerformanceApiResponse;
  appHistory: AppHistoryDto[];
  startupApps: StartupAppDto[];
  users: UserSessionDto[];
  services: ServiceDto[];
  timestamp: number;
}

type Subscriber = (data: TelemetrySnapshot) => void;
type ErrorSubscriber = (error: string | null) => void;

const emptyPerformanceApi: PerformanceApiResponse = {
  cpuUtilization: 0,
  gpuUtilization: 0,
  memoryUtilization: 0,
  diskActiveTimePercent: 0,
  networkSendKbps: 0,
  networkReceiveKbps: 0,
  networkTotalKbps: 0,
};

const numberValue = (value: unknown, fallback = 0): number => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;

  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value.replace(/,/g, ''));
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  return fallback;
};

const metricValue = (value: unknown): number | null => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return null;
  }

  return value;
};

const metricSum = (
  first: number | null,
  second: number | null
): number | null => {
  if (first === null || second === null) return null;

  const total = first + second;

  return Number.isFinite(total) ? total : null;
};
const clone = <T,>(value: T): T =>
  JSON.parse(JSON.stringify(value));

const MB = 1024 * 1024;

class TelemetryService {
  private processes: ProcessDto[] = [];
  private processGroups: ProcessGroupDto[] = [];
  private performance: SystemPerformanceDto = clone(INITIAL_PERFORMANCE);
  private performanceApi: PerformanceApiResponse = { ...emptyPerformanceApi };

  private appHistory: AppHistoryDto[] = [];
  private startupApps: StartupAppDto[] = [];
  private users: UserSessionDto[] = [];
  private services: ServiceDto[] = [];

  private subscribers = new Set<Subscriber>();
  private errorSubscribers = new Set<ErrorSubscriber>();

private timerId: number | null = null;
private pollingGeneration = 0;
  private intervalMs = POLL_INTERVAL;
  private isPaused = false;
  private simulationMode: SimulationMode = 'normal';
  private currentError: string | null = null;
  private isRefreshing = false;
  private hasReceivedData = false;

  constructor() {
    this.startPolling();
  }

  private applyProcessGroups(data: AnyRecord[]): void {
    this.processGroups = data.map((item) => this.mapProcessGroup(item));
    this.processes = this.processGroups.flatMap((g) => g.processes);
  }

  public async refreshProcesses(): Promise<void> {
    const data = await this.get<AnyRecord[]>('/api/Processes/grouped');

    this.applyProcessGroups(data);

    this.notifySubscribers();
  }

  private async post(
    path: string,
    body?: unknown
  ): Promise<void> {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined
          ? { 'Content-Type': 'application/json' }
          : {}),
      },
      ...(body !== undefined
        ? { body: JSON.stringify(body) }
        : {}),
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(
        message || `Request failed: HTTP ${response.status}`
      );
    }
  }

  private mapAppHistory(
    item: AppHistoryApiResponse
  ): AppHistoryDto {
    const networkBytes = numberValue(item.networkBytes);
    const tileUpdateBytes = numberValue(item.tileUpdateBytes);

    return {
      name: item.name,

      cpuTime: item.cpuTime,
      cpuTimeSeconds: numberValue(item.cpuTimeSeconds),

      network: item.network,
      networkBytes,

      meteredNetwork: item.meteredNetwork,
      meteredNetworkBytes: numberValue(item.meteredNetworkBytes),

      tileUpdates: item.tileUpdates,
      tileUpdateBytes,
    };
  }

  public subscribe(callback: Subscriber): () => void {
    this.subscribers.add(callback);
    callback(this.getSnapshot());

    return () => this.subscribers.delete(callback);
  }

  public subscribeError(callback: ErrorSubscriber): () => void {
    this.errorSubscribers.add(callback);
    callback(this.currentError);

    return () => this.errorSubscribers.delete(callback);
  }

  public setInterval(ms: number): void {
    this.intervalMs = Math.max(250, ms);

    if (!this.isPaused) {
      this.stopPolling();
      this.startPolling();
    }
  }

  public getInterval(): number {
    return this.intervalMs;
  }

  public togglePause(): boolean {
    this.isPaused = !this.isPaused;

    if (this.isPaused) {
      this.stopPolling();
    } else {
      this.startPolling();
    }

    return this.isPaused;
  }

  public getIsPaused(): boolean {
    return this.isPaused;
  }

  // Simulation modes are retained for compatibility with the existing UI.
  // Normal mode now uses the real backend.
  public setSimulationMode(mode: SimulationMode): void {
    this.simulationMode = mode;

    if (mode === 'error') {
      this.currentError = 'Telemetry connection disabled by error simulation mode.';
      this.notifyErrorSubscribers();
      return;
    }

    this.currentError = null;
    this.notifyErrorSubscribers();

    if (mode === 'normal') {
      void this.refresh();
    } else {
      this.notifySubscribers();
    }
  }

  public getSimulationMode(): SimulationMode {
    return this.simulationMode;
  }

  public retryConnection(): void {
    this.simulationMode = 'normal';
    this.currentError = null;
    this.notifyErrorSubscribers();
    void this.refresh();
  }


private startPolling(): void {
  if (typeof window === 'undefined' || this.isPaused) return;

  this.stopPolling();

  const generation = ++this.pollingGeneration;

  const poll = async (): Promise<void> => {
    if (
      generation !== this.pollingGeneration ||
      this.isPaused ||
      this.simulationMode !== 'normal'
    ) {
      return;
    }

    const startedAt = Date.now();

    await this.refresh();

    if (
      generation !== this.pollingGeneration ||
      this.isPaused ||
      this.simulationMode !== 'normal'
    ) {
      return;
    }

    const elapsed = Date.now() - startedAt;
    const delay = Math.max(100, this.intervalMs - elapsed);

    this.timerId = window.setTimeout(() => {
      void poll();
    }, delay);
  };

  void poll();
}

private stopPolling(): void {
  this.pollingGeneration++;

  if (this.timerId !== null && typeof window !== 'undefined') {
    window.clearTimeout(this.timerId);
    this.timerId = null;
  }
}



  private async get<T>(path: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`${path} returned HTTP ${response.status}`);
    }

    return response.json() as Promise<T>;
  }


private async optionalGet<T>(endpoint: string): Promise<T | null> {
  const controller = new AbortController();

  const timeoutId = window.setTimeout(
    () => controller.abort(),
    5000
  );

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(
        `[API] ${endpoint}: ${response.status} ${response.statusText}`
      );
      return null;
    }

    return await response.json() as T;
  } catch (error) {
    console.error(`[API] ${endpoint} failed:`, error);
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}


  private async refresh(): Promise<void> {
    if (
      this.isRefreshing ||
      this.isPaused ||
      this.simulationMode !== 'normal'
    ) {
      return;
    }

    this.isRefreshing = true;

    try {
      const [
        performanceSummary,
        cpu,
        disks,
        gpu,
        memory,
        network,
        processes,
        startupApps,
        services,
        users,
        appHistory,
      ] = await Promise.all([
        // Performance
        this.optionalGet<AnyRecord>('/api/PerformanceHeader'),
        this.optionalGet<AnyRecord>('/api/Performance/cpu'),
        this.optionalGet<AnyRecord[]>('/api/DiskPerformance'),
        this.optionalGet<AnyRecord>('/api/GpuPerformance'),
        this.optionalGet<AnyRecord>('/api/MemoryPerformance'),
        this.optionalGet<AnyRecord>('/api/NetworkPerformance/wifi'),
        this.optionalGet<AnyRecord[]>('/api/Processes/grouped'),
        this.optionalGet<AnyRecord[]>('/api/Startup'),
        this.optionalGet<AnyRecord[]>('/api/Services'),
        this.optionalGet<AnyRecord[]>('/api/UsersPerformance'),
        this.optionalGet<AppHistoryApiResponse[]>(
          '/api/performance/app-history'
        ),
      ]);

      const receivedAnyData = [
        performanceSummary,
        cpu,
        disks,
        gpu,
        memory,
        network,
        processes,
        startupApps,
        services,
        users,
        appHistory,
      ].some((item) => item !== null);

      if (!receivedAnyData) {
        throw new Error(
          `Cannot reach the telemetry API at ${API_BASE_URL}. Check that the backend is running and allows frontend requests.`
        );
      }

      this.updatePerformance({
        summary: performanceSummary,
        cpu,
        disks,
        gpu,
        memory,
        network,
      });

      if (processes !== null) {
        this.applyProcessGroups(processes);
      }

      if (startupApps !== null) {
        this.startupApps = startupApps.map((item, index) =>
          this.mapStartupApp(item, index)
        );
      }

      if (services !== null) {
        this.services = services.map((item) => this.mapService(item));
      }

      if (users !== null) {
        this.users = users.map((item) => this.mapUser(item));
      }

      if (appHistory !== null) {
        this.appHistory = appHistory.map((item) =>
          this.mapAppHistory(item)
        );
      }

this.hasReceivedData = true;

this.currentError = processes === null
  ? 'Process telemetry endpoint failed. Check /api/Processes/grouped.'
  : null;;
      this.notifyErrorSubscribers();
      this.notifySubscribers();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown telemetry error';

      this.currentError = message;
      this.notifyErrorSubscribers();

      // Keep the last successful snapshot visible during temporary failures.
      console.error('[Telemetry] Refresh failed:', error);
    } finally {
      this.isRefreshing = false;
    }
  }

  private updatePerformance(data: {
    summary: AnyRecord | null;
    cpu: AnyRecord | null;
    disks: AnyRecord[] | null;
    gpu: AnyRecord | null;
    memory: AnyRecord | null;
    network: AnyRecord | null;
  }): void {
    const { summary, cpu, disks, gpu, memory, network } = data;
    const disk = disks?.[0] ?? null;

    const cpuUsage = numberValue(
      cpu?.utilization,
      numberValue(summary?.cpuUtilization)
    );

    const gpuUsage = gpu
      ? numberValue(gpu.usage3D) +
        numberValue(gpu.usageCopy) +
        numberValue(gpu.usageVideoDecode) +
        numberValue(gpu.usageVideoProcessing)
      : numberValue(summary?.gpuUtilization);

    const memoryUsage = numberValue(
      memory?.usagePercentage,
      numberValue(summary?.memoryUtilization)
    );

    const diskUsage = numberValue(
      disk?.activeTimePercent,
      numberValue(summary?.diskActiveTimePercent)
    );

    const sendKbps = numberValue(
      network?.sendKbps,
      numberValue(summary?.networkSendKbps)
    );

    const receiveKbps = numberValue(
      network?.receiveKbps,
      numberValue(summary?.networkReceiveKbps)
    );

    this.performanceApi = {
      cpuUtilization: cpuUsage,
      gpuUtilization: gpuUsage,
      memoryUtilization: memoryUsage,
      diskActiveTimePercent: diskUsage,
      networkSendKbps: sendKbps,
      networkReceiveKbps: receiveKbps,
      networkTotalKbps: numberValue(
        summary?.networkTotalKbps,
        sendKbps + receiveKbps
      ),
    };

    // Preserve the nested shape expected by the existing dashboard.
    const next = clone(this.performance) as AnyRecord;

  
if (next.cpu && cpu) {
  next.cpu.utilizationPercentage = cpuUsage;

  next.cpu.history = Array.isArray(cpu.history)
    ? cpu.history.map((point: AnyRecord) => numberValue(point.usage))
    : next.cpu.history;

  next.cpu.processorName = cpu.processorName;

  next.cpu.clockSpeedGHz = numberValue(cpu.speedGHz);
  next.cpu.baseSpeedGHz = numberValue(cpu.baseSpeedGHz);

  next.cpu.sockets = numberValue(cpu.sockets);
  next.cpu.cores = numberValue(cpu.cores);
  next.cpu.logicalProcessors = numberValue(cpu.logicalProcessors);

  next.cpu.virtualization = Boolean(cpu.virtualizationEnabled);

  next.cpu.l1CacheKB = numberValue(cpu.l1CacheKB);
  next.cpu.l2CacheKB = numberValue(cpu.l2CacheKB);
  next.cpu.l3CacheKB = numberValue(cpu.l3CacheKB);

  next.cpu.processesCount = numberValue(cpu.processes);
  next.cpu.threadsCount = numberValue(cpu.threads);
  next.cpu.handlesCount = numberValue(cpu.handles);

  next.cpu.uptimeSeconds = numberValue(cpu.uptimeSeconds);
} else if (next.cpu) {
  next.cpu.utilizationPercentage = cpuUsage;
}


    
if (next.memory && memory) {
  const gbToBytes = (value: unknown) =>
    numberValue(value) * 1024 ** 3;

  next.memory.totalBytes = gbToBytes(memory.totalMemoryGB);
  next.memory.usedBytes = gbToBytes(memory.usedMemoryGB);
  next.memory.availableBytes = gbToBytes(memory.availableMemoryGB);

  next.memory.cachedBytes = gbToBytes(memory.cachedGB);
  next.memory.committedBytes = gbToBytes(memory.committedGB);
  next.memory.commitLimitBytes = gbToBytes(memory.commitLimitGB);

  next.memory.pagedPoolBytes = gbToBytes(memory.pagedPoolGB);
  next.memory.nonPagedPoolBytes = gbToBytes(memory.nonPagedPoolGB);

  next.memory.hardwareReservedBytes = gbToBytes(
    memory.hardwareReservedGB
  );

  next.memory.compressedMemoryGB = numberValue(
    memory.compressedMemoryGB
  );

  next.memory.speedMHz =
    numberValue(memory.configuredSpeedMHz) ||
    numberValue(memory.speedMHz);
next.memory.slotsUsed =
  `${numberValue(memory.slotsUsed)} / ${numberValue(memory.totalSlots)}`;

  next.memory.formFactor = memory.formFactor ?? 'Unknown';

  next.memory.history = Array.isArray(memory.history)
    ? memory.history.map((point: AnyRecord) =>
        numberValue(point.usagePercentage)
      )
    : next.memory.history;
} else if (next.memory) {
  next.memory.usedBytes = 0;
  next.memory.totalBytes = 0;
  next.memory.availableBytes = 0;
}

if (next.disk) {
  if (disk) {
    next.disk.diskName =
      disk.diskName ?? disk.name ?? 'Unknown disk';

    next.disk.modelName =
      disk.diskModel ?? disk.model ?? 'Unknown model';

    next.disk.driveLetters = disk.driveLetters ?? [];

    next.disk.diskType =
      disk.diskType ?? disk.type ?? 'Unknown';

    next.disk.activeTimePercentage = numberValue(
      disk.activeTimePercent
    );

    next.disk.responseTimeMs = numberValue(
      disk.averageResponseTimeMs
    );

    next.disk.capacityBytes =
      numberValue(disk.capacityGB) * 1024 ** 3;

    next.disk.formattedBytes =
      numberValue(
        disk.formattedCapacityGB ?? disk.formattedGB
      ) * 1024 ** 3;

    next.disk.systemDisk = Boolean(disk.isSystemDisk);
    next.disk.pageFile = Boolean(disk.hasPageFile);

    next.disk.readBytesPerSec =
      numberValue(disk.readSpeedKBps) * 1024;

    next.disk.writeBytesPerSec =
      numberValue(disk.writeSpeedKBps) * 1024;

 // ---- FIXED: use the real history arrays from the API ----
next.disk.diskNumber = numberValue(disk.diskNumber);

next.disk.activeTimeHistory = Array.isArray(disk.activeTimeHistory)
  ? disk.activeTimeHistory.map((p: AnyRecord) => numberValue(p.value))
  : [];

next.disk.transferRateHistory = Array.isArray(disk.transferRateHistory)
  ? disk.transferRateHistory.map((p: AnyRecord) => numberValue(p.value))
  : [];

// Legacy aliases for any existing graph components:
// read history = transfer rate (the API combines R+W into one series)
// write history = empty (API doesn't split it in the history)
next.disk.readHistory = next.disk.transferRateHistory;
next.disk.writeHistory = [];
  } else {
  next.disk.diskName = 'Unavailable';
  next.disk.modelName = 'Unavailable';
  next.disk.driveLetters = [];
  next.disk.diskType = 'Unknown';
  next.disk.diskNumber = 0;
  next.disk.activeTimePercentage = 0;
  next.disk.responseTimeMs = 0;
  next.disk.capacityBytes = 0;
  next.disk.formattedBytes = 0;
  next.disk.systemDisk = false;
  next.disk.pageFile = false;
  next.disk.readBytesPerSec = 0;
  next.disk.writeBytesPerSec = 0;
  next.disk.activeTimeHistory = [];      
  next.disk.transferRateHistory = [];    
  next.disk.readHistory = [];
  next.disk.writeHistory = [];
}
}

 if (next.network) {
  if (network) {

    next.network.adapterName   = network.adapterName   ?? 'Unknown adapter';
    next.network.adapterModel  = network.adapterModel  ?? 'Unknown model';
    next.network.ssid          = network.ssid          ?? 'Not connected';
    next.network.connectionType = network.connectionType ?? 'Unknown';


    next.network.ipv4Address = network.iPv4 ?? network.ipv4 ?? 'Unavailable';
    next.network.ipv6Address = network.iPv6 ?? network.ipv6 ?? 'Unavailable';

 
    next.network.signalStrengthPercentage = numberValue(network.signalStrength);


    next.network.uploadBytesPerSec   = sendKbps   * 1024;
    next.network.downloadBytesPerSec = receiveKbps * 1024;

    if (network.linkSpeedGbps !== undefined) {
      next.network.linkSpeedGbps = numberValue(network.linkSpeedGbps);
    }

    next.network.dnsServers = Array.isArray(network.dnsServers)
      ? network.dnsServers.map((d: unknown) => String(d))
      : [];


    const hist = Array.isArray(network.history) ? network.history : [];

    next.network.sendHistory    = hist.map((p: AnyRecord) => numberValue(p.sendKbps));
    next.network.receiveHistory = hist.map((p: AnyRecord) => numberValue(p.receiveKbps));


    (next.network as AnyRecord).historyTimestamps = hist.map((p: AnyRecord) =>
      p.timestamp ? Date.parse(p.timestamp) : Date.now()
    );
  } else {

    next.network.adapterName   = 'Unavailable';
    next.network.adapterModel  = 'Unavailable';
    next.network.ssid          = 'Unavailable';
    next.network.connectionType = 'Unknown';
    next.network.ipv4Address   = 'Unavailable';
    next.network.ipv6Address   = 'Unavailable';
    next.network.signalStrengthPercentage = 0;
    next.network.uploadBytesPerSec   = 0;
    next.network.downloadBytesPerSec = 0;
    next.network.linkSpeedGbps       = 0;
    next.network.dnsServers          = [];
    next.network.sendHistory         = [];
    next.network.receiveHistory      = [];
    (next.network as AnyRecord).historyTimestamps = [];
  }
}
 if (next.gpu && gpu) {
  next.gpu.name = gpu.name ?? 'Unknown GPU';
  next.gpu.utilizationPercentage = gpuUsage;
  next.gpu.history = Array.isArray(gpu.history)
    ? gpu.history.map((point: AnyRecord) =>
        numberValue(point.usage3D) +
        numberValue(point.usageCopy) +
        numberValue(point.usageVideoDecode) +
        numberValue(point.usageVideoProcessing)
      )
    : next.gpu.history;

  next.gpu.dedicatedMemoryTotalBytes = numberValue(gpu.dedicatedMemoryTotal);
  next.gpu.dedicatedMemoryUsedBytes  = numberValue(gpu.dedicatedMemoryUsed);
  next.gpu.sharedMemoryTotalBytes    = numberValue(gpu.sharedMemoryTotal);
  next.gpu.sharedMemoryUsedBytes     = numberValue(gpu.sharedMemoryUsed);

  next.gpu.driverVersion   = gpu.driverVersion   ?? 'Not reported';
  next.gpu.driverDate      = gpu.driverDate      ?? 'Not reported';
  next.gpu.directXVersion  = gpu.directXVersion  ?? 'Not reported';
  next.gpu.physicalLocation = gpu.physicalLocation ?? 'Not reported';
  next.gpu.engineInfo      = gpu.engineInfo      ?? '';


} else if (next.gpu) {
  next.gpu.utilizationPercentage = gpuUsage;
}

    this.performance = next as SystemPerformanceDto;
  }

  /**
   * Maps one child process from /api/Processes/grouped.
   * Note the API's odd casing: "gpU_engine".
   */
private mapProcess(item: AnyRecord): ProcessDto {
  const memoryBytes = Math.max(0, numberValue(item.memoryUsage));

  const diskRead = metricValue(item.diskReadMBps);
  const diskWrite = metricValue(item.diskWriteMBps);

  const upload = metricValue(item.networkUploadBytesPerSecond);
  const download = metricValue(item.networkDownloadBytesPerSecond);

  const rawEngine =
    item.gpU_engine ?? item.gpu_engine ?? item.gpuEngine ?? null;

  const gpuEngine =
    rawEngine && String(rawEngine).toUpperCase() !== 'N/A'
      ? String(rawEngine)
      : null;

  const cpu = metricValue(item.cpu);
  const gpu = metricValue(item.gpuUsagePercentage);

  const readBytesPerSecond =
    diskRead === null ? null : diskRead * MB;

  const writeBytesPerSecond =
    diskWrite === null ? null : diskWrite * MB;

  const totalBytesPerSecond = metricSum(
    readBytesPerSecond,
    writeBytesPerSecond
  );

  const powerUsage = String(item.power_usage ?? 'N/A');

  return {
    processId: numberValue(item.processId),
    processName: String(item.processName ?? item.name ?? 'Unknown process'),
    status: String(item.status ?? 'Unknown'),
    userName: item.username ?? item.userName ?? null,

    usagePercentage: cpu,

    memoryBytes,
    usageMB: memoryBytes / MB,

    readBytesPerSecond,
    writeBytesPerSecond,
    totalBytesPerSecond,

    downloadBytesPerSecond: download,
    uploadBytesPerSecond: upload,

    gpuPercentage: gpu,
    gpuEngine,
    gpuMemoryBytes: null,

    powerUsageLevel:
      powerUsage.toLowerCase() === 'n/a' ? null : powerUsage as any,

    powerUsageTrend:
      item.power_usage_trend ?? null,

    executablePath: item.executablePath ?? null,
    startTime: item.startTime ?? null,
    sessionId: item.sessionId == null
      ? null
      : numberValue(item.sessionId),

    memorySharePercentage: null,
    architecture: null,
    threadsCount: null,
    handlesCount: null,
    commandLine: null,
    parentProcessId: item.parentProcessId ?? null,
    cpuTimeSeconds: null,
    priority: 'Normal',
    processIcon: null,
  } as unknown as ProcessDto;
}

private mapProcessGroup(group: AnyRecord): ProcessGroupDto {
  const processes: ProcessDto[] = (
    Array.isArray(group.processes) ? group.processes : []
  ).map((p: AnyRecord) => this.mapProcess(p));

  const read = metricValue(group.totalDiskReadMBps);
  const write = metricValue(group.totalDiskWriteMBps);

  const upload = metricValue(
    group.totalNetworkUploadBytesPerSecond
  );

  const download = metricValue(
    group.totalNetworkDownloadBytesPerSecond
  );

  const powerUsage = processes.reduce<string | null>((best, process) => {
    const level = process.powerUsageLevel as string | null;

    if (!level) return best;

    return !best || powerRank(level) > powerRank(best)
      ? level
      : best;
  }, null);

  return {
    applicationName: String(group.applicationName ?? 'Unknown'),
    executablePath: group.executablePath ?? null,
    processCount: numberValue(group.processCount, processes.length),
    memoryBytes: Math.max(0, numberValue(group.totalMemoryUsage)),
    cpuPercentage: metricValue(group.totalCpu),
    diskReadMBps: read,
    diskWriteMBps: write,
    diskTotalMBps: metricSum(read, write),
    networkUploadBytesPerSecond: upload,
    networkDownloadBytesPerSecond: download,
    networkTotalBytesPerSecond: metricSum(upload, download),
    gpuPercentage: metricValue(group.totalGpuUsagePercentage),
    powerUsage: powerUsage ?? 'N/A',
groupKey: String(group.groupKey ?? ''),
category: String(group.category ?? 'Background') as ProcessGroupDto['category'],
processId: numberValue(group.processId),
windowCount: numberValue(group.windowCount),
hasVisibleWindow: Boolean(group.hasVisibleWindow),
groupType: String(group.groupType ?? 'Application'),
serviceNames: Array.isArray(group.serviceNames) ? group.serviceNames : [],
serviceDisplayNames: Array.isArray(group.serviceDisplayNames)
  ? group.serviceDisplayNames
  : [],
    processes,
  };
}
  private mapStartupApp(item: AnyRecord, index: number): StartupAppDto {
    return {
      ...item,
      id: String(item.id ?? item.name ?? index),
      name: String(item.name ?? 'Unknown startup app'),
      publisher: item.publisher ?? null,
      status: item.status ?? 'Unknown',
      startupImpact: item.startupImpact ?? null,
      startupType: item.startupType ?? null,
      command: item.command ?? null,
      location: item.location ?? null,
    } as unknown as StartupAppDto;
  }

private mapService(item: AnyRecord): ServiceDto {
  return {
    ...item,
    serviceName: String(item.serviceName ?? item.name ?? 'Unknown service'),
    displayName: String(
      item.displayName ?? item.name ?? 'Unknown service'   // ✅ fallback to name
    ),
    processId: item.processId ?? item.pid ?? null,
    description: item.description ?? null,
    status: item.status ?? 'Unknown',
    group: item.group ?? null,
    startupType: item.startupType ?? null,
    pid: item.pid != null ? String(item.pid) : '',
    logOnAs: item.logOnAs ?? null,
    dependencies: Array.isArray(item.dependencies) ? item.dependencies : [],
    executablePath: item.executablePath ?? null,
  } as unknown as ServiceDto;
}
  private mapUser(item: AnyRecord): UserSessionDto {
    return {
      ...item,
      username: String(item.username ?? item.userName ?? 'Unknown user'),
      sessionId: numberValue(item.sessionId),
      sessionStatus: item.sessionStatus ?? 'Unknown',
      processCount: numberValue(item.processCount),
      cpu: numberValue(item.cpu),
      memoryUsageBytes: numberValue(item.memoryUsageBytes),
      memoryUsageMB: numberValue(item.memoryUsageMB),
      diskReadMBps: numberValue(item.diskReadMBps),
      diskWriteMBps: numberValue(item.diskWriteMBps),
      diskTotalMBps: numberValue(item.diskTotalMBps),
      networkUploadBytesPerSecond: numberValue(
        item.networkUploadBytesPerSecond
      ),
      networkDownloadBytesPerSecond: numberValue(
        item.networkDownloadBytesPerSecond
      ),
      networkMbps: numberValue(item.networkMbps),
      gpuUsagePercentage: numberValue(item.gpuUsagePercentage),
      gpuEngines: item.gpuEngines ?? [],
      processes: item.processes ?? [],
    } as unknown as UserSessionDto;
  }

  public getSnapshot(): TelemetrySnapshot {
    return {
      processes: [...this.processes],
      processGroups: [...this.processGroups],
      performance: clone(this.performance),
      performanceApi: { ...this.performanceApi },
      appHistory: [...this.appHistory],
      startupApps: [...this.startupApps],
      users: [...this.users],
      services: [...this.services],
      timestamp: Date.now(),
    };
  }

  private notifySubscribers(): void {
    const snapshot = this.getSnapshot();
    this.subscribers.forEach((callback) => callback(snapshot));
  }

  private notifyErrorSubscribers(): void {
    this.errorSubscribers.forEach((callback) =>
      callback(this.currentError)
    );
  }

  public async killProcess(pid: number): Promise<void> {
    await this.post(`/api/processes/${pid}/end`);

    await this.refreshProcesses();
  }

  public async startService(serviceName: string): Promise<void> {
    await this.post(`/api/Services/${encodeURIComponent(serviceName)}/start`);
    await this.refresh();
  }

  public async stopService(serviceName: string): Promise<void> {
    await this.post(`/api/Services/${encodeURIComponent(serviceName)}/stop`);
    await this.refresh();
  }

  public async restartService(serviceName: string): Promise<void> {
    await this.post(`/api/Services/${encodeURIComponent(serviceName)}/restart`);
    await this.refresh();
  }

  public async toggleStartupApp(
    app: StartupAppDto,
    enabled: boolean
  ): Promise<void> {
    await this.post('/api/startup/state', {
      id: app.id,
      startupType: app.startupType,
      location: app.location,
      enabled,
    });

    await this.refresh();
  }
}

export const telemetryService = new TelemetryService();