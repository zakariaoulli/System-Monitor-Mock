// Core machine information
export interface MachineInfo {
  machine_id: string;      // e.g., "TBT101-01"
  hostname: string;         // e.g., "LAB-TBT-101-01"
  building: string;         // e.g., "TBT", "ECS", "LIB"
  room: string;            // e.g., "101", "202A"
  location: string;        // Full location string
  tags?: string[];         // Optional tags for categorization
}

// Resource usage metrics
export interface ResourceMetrics {
  cpu_usage_percent: number;      // 0-100
  memory_usage_percent: number;   // 0-100
  disk_usage_percent: number;     // 0-100
  cpu_temp_celsius: number | null;
  network_throughput_mbps: number;
}

// Network metrics
export interface NetworkMetrics {
  throughput_mbps: number;
  upload_mbps: number;
  download_mbps: number;
  latency_ms: number;
  packet_loss_percent: number;
}

// User activity tracking
export interface UserActivity {
  current_username: string | null;  // "ENGLISH" or "FRENCH"
  active_users: number;             // 0 or 1
  login_location: string | null;    // e.g., "4299-TBT333"
  login_time: Date | null;
  is_idle: boolean;
  last_activity: Date | null;
}

// System information
export interface SystemInfo {
  uptime_seconds: number;
  boot_time: Date;
  last_heartbeat: Date;
}

// Status information
export interface StatusInfo {
  state: 'online' | 'idle' | 'offline' | 'in-use' | 'maintenance' | 'error';
  uptime_seconds: number;
  last_boot: Date;
}

// Heartbeat metrics (real-time data)
export interface HeartbeatMetrics {
  status: StatusInfo;
  resources: ResourceMetrics;
  network: NetworkMetrics;
  user_activity: UserActivity;
  system: SystemInfo;
}

// Hardware metrics (periodic updates)
export interface HardwareMetrics {
  cpu: {
    usage_percent: number;
    temperature_celsius: number | null;
    fan_rpm: number | null;
  };
  memory: {
    usage_percent: number;
    used_gb: number;
    available_gb: number;
  };
  disk: {
    usage_percent: number;
    used_gb: number;
    free_gb: number;
    read_mbps: number;
    write_mbps: number;
  };
  gpu: {
    usage_percent: number;
    temperature_celsius: number | null;
    vram_used_gb: number;
  } | null;
}

// CPU specifications
export interface CPUSpec {
  name: string;
  cores: number;
  threads: number;
  base_ghz: number;
  max_ghz?: number;
  manufacturer?: string;
  generation?: number;
  release_year?: number;
}

// Memory specifications
export interface MemorySpec {
  total_gb: number;
  type: string;        // e.g., "DDR4"
  speed_mhz: number;
  slots_used?: number;
  slots_total?: number;
}

// Storage device specification
export interface StorageDevice {
  size_gb: number;
  media_type: 'SSD' | 'HDD' | 'NVMe';
  interface: string;
  model?: string;
}

// GPU specifications
export interface GPUSpec {
  name: string;
  vram_gb: number;
  manufacturer?: string;
}

// Operating system information
export interface OSInfo {
  name: string;        // e.g., "Windows 10 Pro"
  version: string;
  build: string;
  install_date?: Date;
}

// Hardware system information
export interface HardwareSystemInfo {
  manufacturer: string;
  model: string;
  serial_number: string;
  bios_version?: string;
}

// Specifications metrics (static data)
export interface SpecsMetrics {
  static_hardware: {
    cpu: CPUSpec;
    memory: MemorySpec;
    storage: StorageDevice[];
    gpu: GPUSpec;
  };
  static_system: {
    os: OSInfo;
    hardware: HardwareSystemInfo;
  };
}

// Health information
export interface HealthInfo {
  status: 'healthy' | 'warning' | 'critical';
  score: number;                                // 0-100
  issues: string[];
  performance_grade: string;                   // A-F grade
}

// Main machine data wrapper
export interface MonitorData<T> {
  machine: MachineInfo;
  metrics: T;
  timestamp: Date;
  health: HealthInfo;
}

// Process information
export interface ProcessInfo {
  name: string;
  pid: number;
  cpu_percent: number;
  memory_mb: number;
  user: string;
}

// Security event
export interface SecurityEvent {
  timestamp: Date;
  type: 'login' | 'logout' | 'failed_login' | 'security_update' | 'firewall_alert';
  severity: 'info' | 'warning' | 'critical';
  description: string;
  user?: string;
}

// System log entry
export interface LogEntry {
  timestamp: Date;
  level: 'info' | 'warning' | 'error';
  source: string;
  message: string;
}

// Connected device
export interface ConnectedDevice {
  type: 'keyboard' | 'mouse' | 'monitor' | 'printer' | 'usb' | 'other';
  name: string;
  connection: string;
  status: 'connected' | 'disconnected';
}

// Historical data point for charts
export interface HistoricalDataPoint {
  timestamp: Date;
  cpu: number;
  memory: number;
  disk: number;
  network: number;
  temperature?: number;
}

// Alert definition
export interface Alert {
  id: string;
  machine_id: string;
  timestamp: Date;
  severity: 'critical' | 'warning' | 'info';
  type: string;
  message: string;
  acknowledged: boolean;
  snoozed_until?: Date;
}

// Tag definition
export interface Tag {
  id: string;
  name: string;
  color: string;
  description?: string;
}

// Group definition
export interface Group {
  id: string;
  name: string;
  description?: string;
  machine_ids: string[];
}

// Maintenance window
export interface MaintenanceWindow {
  machine_id: string;
  start_time: Date;
  end_time: Date;
  reason: string;
  notes?: string;
  scheduled_by?: string;
}

// Filter state
export interface FilterState {
  building: string;
  room: string;
  status: string; // Machine status: online, idle, in-use, offline, maintenance
  healthStatus: string; // Health status: healthy, warning, critical
  cpuAge: string;
  tag: string;
  group: string;
  user: string;
  search: string;
}

// Advanced filter state
export interface AdvancedFilterState {
  cpuUsageMin: number;
  cpuUsageMax: number;
  memoryUsageMin: number;
  memoryUsageMax: number;
  diskUsageMin: number;
  diskUsageMax: number;
  healthScoreMin: number;
  cpuCoresMin: number;
  ramGbMin: number;
  storageGbMin: number;
  cpuModel: string;
  osVersion: string;
  storageType: string;
  hardwareModel: string;
  // Recent Activity Filters (moved to Status Filters section)
  lastHeartbeatWithinMin: number; // Show machines with heartbeat within X minutes (0 = disabled)
  lastBootWithinHours: number; // Show machines booted within X hours (0 = disabled)
}

// Saved filter preset
export interface SavedFilter {
  id: string;
  name: string;
  description?: string;
  basicFilters: FilterState;
  advancedFilters: AdvancedFilterState;
  createdAt: Date;
  updatedAt: Date;
}

// Webhook configuration
export interface WebhookConfig {
  enabled: boolean;
  url: string;
  platform: 'slack' | 'discord' | 'teams' | 'custom';
  events: string[];
}

// InfluxDB configuration
export interface InfluxDBConfig {
  enabled: boolean;
  url: string;
  token: string;
  org: string;
  bucket: string;
}

// Grafana configuration
export interface GrafanaConfig {
  enabled: boolean;
  url: string;
  dashboards: {
    fleet_overview: string;
    machine_detail: string;
    resource_trends: string;
    alert_history: string;
    user_activity: string;
  };
}

// Timeline event
export interface TimelineEvent {
  id: string;
  timestamp: Date;
  type: 'status_change' | 'user_login' | 'user_logout' | 'hardware_event' | 'maintenance' | 'alert' | 'system_event';
  severity: 'info' | 'warning' | 'critical' | 'success';
  machineId: string;
  hostname: string;
  location: string;
  title: string;
  description: string;
  metadata?: Record<string, any>;
}