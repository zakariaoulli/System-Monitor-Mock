import {
  MonitorData,
  HeartbeatMetrics,
  SpecsMetrics,
  HardwareMetrics,
  ProcessInfo,
  SecurityEvent,
  LogEntry,
  ConnectedDevice,
  HistoricalDataPoint,
} from '../types/monitor-schema'
import { calculateHealthScore, getPerformanceGrade } from './utils'

// Building and room configuration
const BUILDINGS = ['TBT', 'ECS', 'LIB', 'SAF', 'SCI', 'ART', 'ENG', 'MED']
const ROOMS_PER_BUILDING = 7
const STATIONS_PER_ROOM = [15, 18, 20, 22, 25]

// CPU models with release years
const CPU_MODELS = [
  { name: 'Intel Core i3-3220', cores: 2, threads: 4, ghz: 3.3, year: 2012, manufacturer: 'Intel', generation: 3 },
  { name: 'Intel Core i5-4590', cores: 4, threads: 4, ghz: 3.3, year: 2014, manufacturer: 'Intel', generation: 4 },
  { name: 'Intel Core i5-6500', cores: 4, threads: 4, ghz: 3.2, year: 2015, manufacturer: 'Intel', generation: 6 },
  { name: 'Intel Core i5-7500', cores: 4, threads: 4, ghz: 3.4, year: 2017, manufacturer: 'Intel', generation: 7 },
  { name: 'Intel Core i5-8500', cores: 6, threads: 6, ghz: 3.0, year: 2018, manufacturer: 'Intel', generation: 8 },
  { name: 'Intel Core i5-9400', cores: 6, threads: 6, ghz: 2.9, year: 2019, manufacturer: 'Intel', generation: 9 },
  { name: 'Intel Core i5-10400', cores: 6, threads: 12, ghz: 2.9, year: 2020, manufacturer: 'Intel', generation: 10 },
  { name: 'Intel Core i5-11400', cores: 6, threads: 12, ghz: 2.6, year: 2021, manufacturer: 'Intel', generation: 11 },
  { name: 'Intel Core i5-12400', cores: 6, threads: 12, ghz: 2.5, year: 2022, manufacturer: 'Intel', generation: 12 },
  { name: 'Intel Core i5-13400', cores: 10, threads: 16, ghz: 2.5, year: 2023, manufacturer: 'Intel', generation: 13 },
  { name: 'Intel Core i7-12700', cores: 12, threads: 20, ghz: 2.1, year: 2022, manufacturer: 'Intel', generation: 12 },
  { name: 'AMD Ryzen 5 3600', cores: 6, threads: 12, ghz: 3.6, year: 2019, manufacturer: 'AMD', generation: 3 },
  { name: 'AMD Ryzen 5 5600', cores: 6, threads: 12, ghz: 3.5, year: 2021, manufacturer: 'AMD', generation: 5 },
  { name: 'AMD Ryzen 7 5800X', cores: 8, threads: 16, ghz: 3.8, year: 2020, manufacturer: 'AMD', generation: 5 },
]

const OS_VERSIONS = [
  { name: 'Windows 10 Pro', version: '22H2', build: '19045' },
  { name: 'Windows 10 Pro', version: '21H2', build: '19044' },
  { name: 'Windows 11 Pro', version: '22H2', build: '22621' },
  { name: 'Windows 11 Pro', version: '23H2', build: '22631' },
]

const HARDWARE_MODELS = [
  { manufacturer: 'Dell', model: 'OptiPlex 7010' },
  { manufacturer: 'Dell', model: 'OptiPlex 7050' },
  { manufacturer: 'Dell', model: 'OptiPlex 7070' },
  { manufacturer: 'Dell', model: 'OptiPlex 7090' },
  { manufacturer: 'HP', model: 'EliteDesk 800 G3' },
  { manufacturer: 'HP', model: 'EliteDesk 800 G5' },
  { manufacturer: 'HP', model: 'EliteDesk 800 G6' },
  { manufacturer: 'Lenovo', model: 'ThinkCentre M720q' },
  { manufacturer: 'Lenovo', model: 'ThinkCentre M920q' },
]

const GPU_MODELS = [
  { name: 'Intel UHD Graphics 630', vram: 0, manufacturer: 'Intel' },
  { name: 'Intel UHD Graphics 730', vram: 0, manufacturer: 'Intel' },
  { name: 'NVIDIA GeForce GTX 1650', vram: 4, manufacturer: 'NVIDIA' },
  { name: 'NVIDIA GeForce GTX 1660', vram: 6, manufacturer: 'NVIDIA' },
  { name: 'AMD Radeon RX 6400', vram: 4, manufacturer: 'AMD' },
]

const USER_ACCOUNTS = ['ENGLISH', 'FRENCH']

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomChoice<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]
}

function randomFloat(min: number, max: number, decimals: number = 2): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals))
}

function generateMachineId(building: string, room: string, station: number): string {
  return `${building}${room}-${station.toString().padStart(2, '0')}`
}

function generateHostname(building: string, room: string, station: number): string {
  return `LAB-${building}-${room}-${station.toString().padStart(2, '0')}`
}

function generateLoginLocation(building: string, room: string): string {
  const stationNum = randomInt(1000, 9999)
  return `${stationNum}-${building}${room}`
}

function generateMachineTags(status: 'online' | 'idle' | 'offline' | 'in-use' | 'maintenance', cpuYear: number, building: string): string[] {
  const tags: string[] = [`cpu-${cpuYear}`, `building-${building}`]
  
  // Add status-based tags
  if (status === 'online') {
    tags.push('available')
  } else if (status === 'in-use') {
    tags.push('active', 'occupied')
  } else if (status === 'idle') {
    tags.push('idle')
  } else if (status === 'offline') {
    tags.push('offline', 'unavailable')
  } else if (status === 'maintenance') {
    tags.push('maintenance')
  }
  
  return tags
}

export function generateMockMachines(count: number = 300): {
  heartbeats: MonitorData<HeartbeatMetrics>[];
  specs: Map<string, SpecsMetrics>;
  hardware: Map<string, HardwareMetrics>;
} {
  const heartbeats: MonitorData<HeartbeatMetrics>[] = []
  const specs: Map<string, SpecsMetrics> = new Map()
  const hardware: Map<string, HardwareMetrics> = new Map()

  let machinesCreated = 0
  const targetMachines = count

  // Status distribution aligned with backend API:
  // - online: idle machines (no active user, low CPU)
  // - in-use: machines with active users
  // - idle: machines idle but powered on
  // - offline: powered off or disconnected
  // - maintenance: in maintenance window (UI only for now)
  const statusDistribution = [
    ...Array(45).fill('online'),    // 45% online (available, no user)
    ...Array(30).fill('in-use'),    // 30% in-use (active user session)
    ...Array(10).fill('idle'),      // 10% idle
    ...Array(12).fill('offline'),   // 12% offline
    ...Array(3).fill('maintenance'), // 3% maintenance (UI only)
  ]

  for (const building of BUILDINGS) {
    if (machinesCreated >= targetMachines) break

    for (let roomNum = 1; roomNum <= ROOMS_PER_BUILDING; roomNum++) {
      if (machinesCreated >= targetMachines) break

      const room = `${roomNum}${randomInt(0, 100) < 20 ? 'A' : ''}${roomNum === 1 ? '01' : roomNum < 10 ? '0' + roomNum : roomNum}`
      const stations = randomChoice(STATIONS_PER_ROOM)

      for (let station = 1; station <= stations; station++) {
        if (machinesCreated >= targetMachines) break

        const machineId = generateMachineId(building, room, station)
        const hostname = generateHostname(building, room, station)
        const location = `${building} Building - Room ${room}`

        // Select status from distribution
        let status = randomChoice(statusDistribution) as 'online' | 'idle' | 'offline' | 'in-use' | 'maintenance'

        // Generate resource metrics based on status
        let cpuUsage = 0
        let memoryUsage = 0
        let diskUsage = randomInt(20, 85)
        let hasUser = false

        if (status === 'online') {
          // Online = available, no user, moderate activity
          cpuUsage = randomInt(5, 30)
          memoryUsage = randomInt(30, 50)
          hasUser = false
        } else if (status === 'in-use') {
          // In-use = active user session with work
          cpuUsage = randomInt(30, 95)
          memoryUsage = randomInt(50, 85)
          hasUser = true
        } else if (status === 'idle') {
          // Idle = powered on, minimal activity
          cpuUsage = randomInt(2, 15)
          memoryUsage = randomInt(20, 40)
          hasUser = false
        } else if (status === 'offline') {
          cpuUsage = 0
          memoryUsage = 0
          diskUsage = 0
          hasUser = false
        } else if (status === 'maintenance') {
          cpuUsage = randomInt(5, 20)
          memoryUsage = randomInt(15, 30)
          hasUser = false
        }

        const cpuTemp = status !== 'offline' ? randomInt(35, 85) : null

        // User activity
        const currentUsername = hasUser ? randomChoice(USER_ACCOUNTS) : null
        const loginTime = hasUser ? new Date(Date.now() - randomInt(600, 14400) * 1000) : null
        const loginLocation = hasUser ? generateLoginLocation(building, room) : null

        // Generate specs
        const cpuModel = randomChoice(CPU_MODELS)
        const osVersion = randomChoice(OS_VERSIONS)
        const hardwareModel = randomChoice(HARDWARE_MODELS)
        const gpuModel = randomChoice(GPU_MODELS)
        const memorySize = randomChoice([8, 16, 32])
        const storageSize = randomChoice([256, 512, 1024])
        const storageType = randomChoice<'SSD' | 'HDD' | 'NVMe'>(['SSD', 'SSD', 'NVMe', 'HDD'])

        const specsData: SpecsMetrics = {
          static_hardware: {
            cpu: {
              name: cpuModel.name,
              cores: cpuModel.cores,
              threads: cpuModel.threads,
              base_ghz: cpuModel.ghz,
              max_ghz: cpuModel.ghz + 0.5,
              manufacturer: cpuModel.manufacturer,
              generation: cpuModel.generation,
              release_year: cpuModel.year,
            },
            memory: {
              total_gb: memorySize,
              type: 'DDR4',
              speed_mhz: 2666,
              slots_used: memorySize === 8 ? 1 : 2,
              slots_total: 2,
            },
            storage: [
              {
                size_gb: storageSize,
                media_type: storageType,
                interface: storageType === 'NVMe' ? 'M.2 PCIe' : 'SATA',
                model: `${randomChoice(['Samsung', 'WD', 'Crucial', 'Kingston'])} ${storageType}`,
              },
            ],
            gpu: {
              name: gpuModel.name,
              vram_gb: gpuModel.vram,
              manufacturer: gpuModel.manufacturer,
            },
          },
          static_system: {
            os: {
              name: osVersion.name,
              version: osVersion.version,
              build: osVersion.build,
              install_date: new Date(Date.now() - randomInt(30, 730) * 86400000),
            },
            hardware: {
              manufacturer: hardwareModel.manufacturer,
              model: hardwareModel.model,
              serial_number: `SN${randomInt(100000, 999999)}`,
              bios_version: `${randomFloat(1, 3, 1)}.${randomInt(0, 9)}`,
            },
          },
        }

        specs.set(machineId, specsData)

        // Generate hardware metrics
        const hardwareData: HardwareMetrics = {
          cpu: {
            usage_percent: cpuUsage,
            temperature_celsius: cpuTemp,
            fan_rpm: status !== 'offline' ? randomInt(1000, 3000) : null,
          },
          memory: {
            usage_percent: memoryUsage,
            used_gb: (memorySize * memoryUsage) / 100,
            available_gb: memorySize - (memorySize * memoryUsage) / 100,
          },
          disk: {
            usage_percent: diskUsage,
            used_gb: (storageSize * diskUsage) / 100,
            free_gb: storageSize - (storageSize * diskUsage) / 100,
            read_mbps: status === 'online' ? randomInt(50, 500) : 0,
            write_mbps: status === 'online' ? randomInt(20, 200) : 0,
          },
          gpu: gpuModel.vram > 0 ? {
            usage_percent: status === 'online' ? randomInt(10, 60) : 0,
            temperature_celsius: status === 'online' ? randomInt(40, 70) : null,
            vram_used_gb: status === 'online' ? randomFloat(0.5, gpuModel.vram * 0.8) : 0,
          } : null,
        }

        hardware.set(machineId, hardwareData)

        // Calculate health
        const healthCalc = calculateHealthScore({
          cpu_usage_percent: cpuUsage,
          memory_usage_percent: memoryUsage,
          disk_usage_percent: diskUsage,
          cpu_temp_celsius: cpuTemp,
          status: status,
        })

        // Generate heartbeat
        const heartbeat: MonitorData<HeartbeatMetrics> = {
          machine: {
            machine_id: machineId,
            hostname: hostname,
            building: building,
            room: room,
            location: location,
            tags: generateMachineTags(status, cpuModel.year, building),
          },
          metrics: {
            status: {
              state: status,
              uptime_seconds: status !== 'offline' ? randomInt(3600, 604800) : 0,
              last_boot: status !== 'offline' 
                ? new Date(Date.now() - randomInt(3600, 604800) * 1000) 
                : new Date(Date.now() - randomInt(86400, 604800) * 1000),
            },
            resources: {
              cpu_usage_percent: cpuUsage,
              memory_usage_percent: memoryUsage,
              disk_usage_percent: diskUsage,
              cpu_temp_celsius: cpuTemp,
              network_throughput_mbps: status === 'online' ? randomFloat(1, 100) : 0,
            },
            network: {
              throughput_mbps: status === 'online' ? randomFloat(1, 100) : 0,
              upload_mbps: status === 'online' ? randomFloat(0.5, 50) : 0,
              download_mbps: status === 'online' ? randomFloat(1, 95) : 0,
              latency_ms: status === 'online' ? randomInt(1, 50) : 0,
              packet_loss_percent: status === 'online' ? randomFloat(0, 0.5, 2) : 0,
            },
            user_activity: {
              current_username: currentUsername,
              active_users: hasUser ? 1 : 0,
              login_location: loginLocation,
              login_time: loginTime,
              is_idle: status === 'idle',
              last_activity: hasUser ? new Date(Date.now() - randomInt(0, 300) * 1000) : null,
            },
            system: {
              uptime_seconds: status !== 'offline' ? randomInt(3600, 604800) : 0,
              boot_time: status !== 'offline' 
                ? new Date(Date.now() - randomInt(3600, 604800) * 1000) 
                : new Date(Date.now() - randomInt(86400, 604800) * 1000),
              last_heartbeat: new Date(),
            },
          },
          timestamp: new Date(),
          health: {
            status: healthCalc.status,
            score: healthCalc.score,
            issues: healthCalc.issues,
            performance_grade: getPerformanceGrade(healthCalc.score),
          },
        }

        heartbeats.push(heartbeat)
        machinesCreated++
      }
    }
  }

  return { heartbeats, specs, hardware }
}

export function generateProcesses(machineId: string, status: string): ProcessInfo[] {
  if (status === 'offline') return []

  const processes: ProcessInfo[] = [
    { name: 'System', pid: 4, cpu_percent: randomFloat(0, 2), memory_mb: randomInt(50, 150), user: 'SYSTEM' },
    { name: 'explorer.exe', pid: randomInt(1000, 9999), cpu_percent: randomFloat(0, 5), memory_mb: randomInt(100, 300), user: 'ENGLISH' },
    { name: 'svchost.exe', pid: randomInt(1000, 9999), cpu_percent: randomFloat(0, 3), memory_mb: randomInt(50, 200), user: 'SYSTEM' },
  ]

  if (status === 'online') {
    processes.push(
      { name: 'chrome.exe', pid: randomInt(1000, 9999), cpu_percent: randomFloat(5, 30), memory_mb: randomInt(500, 2000), user: 'ENGLISH' },
      { name: 'code.exe', pid: randomInt(1000, 9999), cpu_percent: randomFloat(10, 25), memory_mb: randomInt(300, 1000), user: 'ENGLISH' },
      { name: 'python.exe', pid: randomInt(1000, 9999), cpu_percent: randomFloat(15, 40), memory_mb: randomInt(200, 800), user: 'ENGLISH' },
    )
  }

  return processes.sort((a, b) => b.cpu_percent - a.cpu_percent).slice(0, 10)
}

// Extended process info for detailed view
export function generateProcessesExtended(machineId: string, status: string): Array<{
  pid: number
  name: string
  cpu_percent: number
  memory_mb: number
  memory_percent: number
  status: 'running' | 'sleeping' | 'idle' | 'stopped'
  user: string
  priority: number
  threads: number
  uptime_seconds: number
}> {
  if (status === 'offline') return []

  const statusOptions: Array<'running' | 'sleeping' | 'idle' | 'stopped'> = ['running', 'sleeping', 'idle']
  const processes = [
    { name: 'System', pid: 4, cpu: randomFloat(0, 2), memory: randomInt(50, 150), user: 'SYSTEM', priority: 0, threads: randomInt(100, 300) },
    { name: 'explorer.exe', pid: randomInt(1000, 9999), cpu: randomFloat(0, 5), memory: randomInt(100, 300), user: 'ENGLISH', priority: 8, threads: randomInt(20, 50) },
    { name: 'svchost.exe', pid: randomInt(1000, 9999), cpu: randomFloat(0, 3), memory: randomInt(50, 200), user: 'SYSTEM', priority: 8, threads: randomInt(10, 30) },
    { name: 'dwm.exe', pid: randomInt(1000, 9999), cpu: randomFloat(0, 8), memory: randomInt(80, 250), user: 'SYSTEM', priority: 13, threads: randomInt(15, 25) },
    { name: 'RuntimeBroker.exe', pid: randomInt(1000, 9999), cpu: randomFloat(0, 4), memory: randomInt(30, 100), user: 'ENGLISH', priority: 8, threads: randomInt(5, 15) },
    { name: 'SearchIndexer.exe', pid: randomInt(1000, 9999), cpu: randomFloat(0, 10), memory: randomInt(40, 150), user: 'SYSTEM', priority: 8, threads: randomInt(10, 20) },
  ]

  if (status === 'online') {
    processes.push(
      { name: 'chrome.exe', pid: randomInt(1000, 9999), cpu: randomFloat(5, 30), memory: randomInt(500, 2000), user: 'ENGLISH', priority: 8, threads: randomInt(30, 80) },
      { name: 'code.exe', pid: randomInt(1000, 9999), cpu: randomFloat(10, 25), memory: randomInt(300, 1000), user: 'ENGLISH', priority: 8, threads: randomInt(25, 60) },
      { name: 'python.exe', pid: randomInt(1000, 9999), cpu: randomFloat(15, 40), memory: randomInt(200, 800), user: 'ENGLISH', priority: 8, threads: randomInt(1, 8) },
      { name: 'node.exe', pid: randomInt(1000, 9999), cpu: randomFloat(8, 22), memory: randomInt(150, 600), user: 'ENGLISH', priority: 8, threads: randomInt(10, 25) },
      { name: 'Teams.exe', pid: randomInt(1000, 9999), cpu: randomFloat(3, 15), memory: randomInt(200, 700), user: 'ENGLISH', priority: 8, threads: randomInt(20, 45) },
      { name: 'Slack.exe', pid: randomInt(1000, 9999), cpu: randomFloat(2, 12), memory: randomInt(180, 550), user: 'ENGLISH', priority: 8, threads: randomInt(15, 35) },
      { name: 'OneDrive.exe', pid: randomInt(1000, 9999), cpu: randomFloat(0, 8), memory: randomInt(50, 200), user: 'ENGLISH', priority: 8, threads: randomInt(8, 18) },
      { name: 'Spotify.exe', pid: randomInt(1000, 9999), cpu: randomFloat(1, 10), memory: randomInt(100, 400), user: 'ENGLISH', priority: 8, threads: randomInt(12, 28) },
    )
  }

  const totalMemory = 16384 // 16 GB in MB

  return processes.map(p => ({
    pid: p.pid,
    name: p.name,
    cpu_percent: p.cpu,
    memory_mb: p.memory,
    memory_percent: (p.memory / totalMemory) * 100,
    status: randomChoice(statusOptions),
    user: p.user,
    priority: p.priority,
    threads: p.threads,
    uptime_seconds: randomInt(60, 86400), // 1 minute to 1 day
  })).sort((a, b) => b.cpu_percent - a.cpu_percent)
}

export function generateSecurityEvents(machineId: string, count: number = 10): SecurityEvent[] {
  const events: SecurityEvent[] = []
  const types: SecurityEvent['type'][] = ['login', 'logout', 'failed_login', 'security_update', 'firewall_alert']

  for (let i = 0; i < count; i++) {
    const type = randomChoice(types)
    const timestamp = new Date(Date.now() - randomInt(0, 604800) * 1000)
    
    let severity: SecurityEvent['severity'] = 'info'
    let description = ''

    switch (type) {
      case 'login':
        severity = 'info'
        description = `User ${randomChoice(USER_ACCOUNTS)} logged in successfully`
        break
      case 'logout':
        severity = 'info'
        description = `User ${randomChoice(USER_ACCOUNTS)} logged out`
        break
      case 'failed_login':
        severity = 'warning'
        description = `Failed login attempt for user ${randomChoice(USER_ACCOUNTS)}`
        break
      case 'security_update':
        severity = 'info'
        description = `Security update KB${randomInt(1000000, 9999999)} installed`
        break
      case 'firewall_alert':
        severity = randomChoice<SecurityEvent['severity']>(['warning', 'critical'])
        description = `Firewall blocked connection attempt from ${randomInt(1, 255)}.${randomInt(1, 255)}.${randomInt(1, 255)}.${randomInt(1, 255)}`
        break
    }

    events.push({
      timestamp,
      type,
      severity,
      description,
      user: type === 'login' || type === 'logout' ? randomChoice(USER_ACCOUNTS) : undefined,
    })
  }

  return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

export function generateLogs(machineId: string, count: number = 20): LogEntry[] {
  const logs: LogEntry[] = []
  const sources = ['System', 'Application', 'Security', 'Kernel', 'Driver']
  const messages = [
    'Service started successfully',
    'System boot completed',
    'Network adapter initialized',
    'Disk check completed - no errors found',
    'Windows Update service started',
    'Background task completed',
    'Cache cleared successfully',
  ]

  for (let i = 0; i < count; i++) {
    logs.push({
      timestamp: new Date(Date.now() - randomInt(0, 604800) * 1000),
      level: randomChoice<LogEntry['level']>(['info', 'info', 'info', 'warning', 'error']),
      source: randomChoice(sources),
      message: randomChoice(messages),
    })
  }

  return logs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

export function generateConnectedDevices(machineId: string): ConnectedDevice[] {
  return [
    { type: 'monitor', name: 'Dell P2419H 24"', connection: 'DisplayPort', status: 'connected' },
    { type: 'keyboard', name: 'Generic USB Keyboard', connection: 'USB', status: 'connected' },
    { type: 'mouse', name: 'Generic USB Mouse', connection: 'USB', status: 'connected' },
    ...(Math.random() < 0.3 ? [{ type: 'usb' as const, name: 'USB Flash Drive', connection: 'USB 3.0', status: 'connected' as const }] : []),
  ]
}

export function generateHistoricalData(hours: number = 24): HistoricalDataPoint[] {
  const data: HistoricalDataPoint[] = []
  const now = Date.now()
  const interval = 5 * 60 * 1000 // 5 minutes

  for (let i = hours * 12; i >= 0; i--) {
    data.push({
      timestamp: new Date(now - i * interval),
      cpu: randomInt(20, 80),
      memory: randomInt(30, 70),
      disk: randomInt(40, 60),
      network: randomFloat(1, 50),
      temperature: randomInt(45, 75),
    })
  }

  return data
}

export function generateSoftware(machineId: string): Array<{
  name: string
  version: string
  publisher: string
  install_date: Date
  size_mb: number
  category: 'productivity' | 'development' | 'system' | 'security' | 'utility' | 'other'
  license_type: 'free' | 'commercial' | 'education' | 'trial' | 'unknown'
  license_expiry?: Date
  auto_update: boolean
  last_updated?: Date
}> {
  const softwareList = [
    // Productivity
    { name: 'Microsoft Office 365', version: '16.0.16827', publisher: 'Microsoft', category: 'productivity' as const, license: 'education' as const, size: 3500, autoUpdate: true },
    { name: 'Adobe Acrobat Reader DC', version: '23.006.20380', publisher: 'Adobe Inc.', category: 'productivity' as const, license: 'free' as const, size: 350, autoUpdate: true },
    { name: 'Google Chrome', version: '119.0.6045.199', publisher: 'Google LLC', category: 'productivity' as const, license: 'free' as const, size: 220, autoUpdate: true },
    { name: 'Mozilla Firefox', version: '120.0.1', publisher: 'Mozilla Foundation', category: 'productivity' as const, license: 'free' as const, size: 180, autoUpdate: true },
    { name: 'Zoom', version: '5.16.10.25883', publisher: 'Zoom Video Communications', category: 'productivity' as const, license: 'free' as const, size: 150, autoUpdate: true },
    { name: 'Microsoft Teams', version: '1.6.00.33566', publisher: 'Microsoft', category: 'productivity' as const, license: 'education' as const, size: 420, autoUpdate: true },
    
    // Development
    { name: 'Visual Studio Code', version: '1.84.2', publisher: 'Microsoft', category: 'development' as const, license: 'free' as const, size: 280, autoUpdate: true },
    { name: 'Git', version: '2.42.0', publisher: 'Git Community', category: 'development' as const, license: 'free' as const, size: 45, autoUpdate: false },
    { name: 'Node.js', version: '20.9.0', publisher: 'OpenJS Foundation', category: 'development' as const, license: 'free' as const, size: 85, autoUpdate: false },
    { name: 'Python 3.11', version: '3.11.6', publisher: 'Python Software Foundation', category: 'development' as const, license: 'free' as const, size: 120, autoUpdate: false },
    { name: 'IntelliJ IDEA', version: '2023.2.5', publisher: 'JetBrains', category: 'development' as const, license: 'commercial' as const, size: 1800, autoUpdate: true },
    { name: 'Docker Desktop', version: '4.25.2', publisher: 'Docker Inc.', category: 'development' as const, license: 'free' as const, size: 650, autoUpdate: true },
    
    // System
    { name: 'Windows Update', version: '10.0.19041', publisher: 'Microsoft', category: 'system' as const, license: 'commercial' as const, size: 8500, autoUpdate: true },
    { name: '7-Zip', version: '23.01', publisher: 'Igor Pavlov', category: 'utility' as const, license: 'free' as const, size: 2, autoUpdate: false },
    { name: 'VLC Media Player', version: '3.0.19', publisher: 'VideoLAN', category: 'utility' as const, license: 'free' as const, size: 80, autoUpdate: false },
    
    // Security
    { name: 'Windows Defender', version: '4.18.23110.1', publisher: 'Microsoft', category: 'security' as const, license: 'commercial' as const, size: 450, autoUpdate: true },
    { name: 'Malwarebytes', version: '4.6.5.280', publisher: 'Malwarebytes Inc.', category: 'security' as const, license: 'trial' as const, size: 95, autoUpdate: true },
    
    // Specialized
    { name: 'MATLAB R2023b', version: '23.2.0.2409890', publisher: 'MathWorks', category: 'development' as const, license: 'education' as const, size: 18500, autoUpdate: false },
    { name: 'AutoCAD 2024', version: '24.0.0', publisher: 'Autodesk', category: 'development' as const, license: 'education' as const, size: 12300, autoUpdate: false },
    { name: 'SolidWorks 2023', version: '31.0.0', publisher: 'Dassault Systèmes', category: 'development' as const, license: 'education' as const, size: 15600, autoUpdate: false },
  ]

  // Randomly select 12-20 software packages for this machine
  const count = randomInt(12, 20)
  const shuffled = [...softwareList].sort(() => Math.random() - 0.5)
  const selected = shuffled.slice(0, count)

  return selected.map(sw => {
    const installDate = new Date()
    installDate.setDate(installDate.getDate() - randomInt(30, 730)) // Installed 1 month to 2 years ago

    let licenseExpiry: Date | undefined
    if (sw.license === 'trial') {
      licenseExpiry = new Date()
      licenseExpiry.setDate(licenseExpiry.getDate() + randomInt(-10, 30))
    } else if (sw.license === 'education' || sw.license === 'commercial') {
      licenseExpiry = new Date()
      licenseExpiry.setFullYear(licenseExpiry.getFullYear() + 1)
      licenseExpiry.setDate(licenseExpiry.getDate() + randomInt(-60, 60))
    }

    const lastUpdated = sw.autoUpdate ? new Date() : undefined
    if (lastUpdated) {
      lastUpdated.setDate(lastUpdated.getDate() - randomInt(1, 30))
    }

    return {
      name: sw.name,
      version: sw.version,
      publisher: sw.publisher,
      install_date: installDate,
      size_mb: sw.size + randomInt(-20, 20),
      category: sw.category,
      license_type: sw.license,
      license_expiry: licenseExpiry,
      auto_update: sw.autoUpdate,
      last_updated: lastUpdated,
    }
  })
}