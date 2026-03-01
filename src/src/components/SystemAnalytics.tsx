import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts'
import { MonitorData, HeartbeatMetrics, SpecsMetrics } from '../types/monitor-schema'
import { 
  Activity, 
  Cpu, 
  HardDrive, 
  Users,
  AlertTriangle,
  CheckCircle,
  Server,
  Thermometer,
  Filter,
  Download,
  TrendingUp,
  TrendingDown,
  Minus,
  FileText
} from 'lucide-react'
import { ReportsTab } from './ReportsTab'

interface SystemAnalyticsProps {
  machines: MonitorData<HeartbeatMetrics>[]
  specsMap: Map<string, SpecsMetrics>
  hardwareMap: Map<string, any>
  onFilterByAlert?: (alertType: string) => void
}

const COLORS = {
  primary: '#6366f1',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  purple: '#a855f7',
  cyan: '#06b6d4',
  pink: '#ec4899',
  orange: '#f97316',
  teal: '#14b8a6'
}

export function SystemAnalytics({ machines, specsMap, hardwareMap, onFilterByAlert }: SystemAnalyticsProps) {
  const [selectedBuilding, setSelectedBuilding] = useState<string>('all')

  // Filter machines by building
  const filteredMachines = useMemo(() => {
    if (selectedBuilding === 'all') return machines
    return machines.filter(m => m.machine.building === selectedBuilding)
  }, [machines, selectedBuilding])

  // Overview Statistics
  const overviewStats = useMemo(() => {
    const total = machines.length
    const activeUsers = machines.filter(m => m.metrics.user_activity.current_username).length
    const needsAttention = machines.filter(m => 
      m.health.status === 'warning' || m.health.status === 'critical'
    ).length
    const criticalAlerts = machines.filter(m => m.health.status === 'critical').length
    
    const totalUptime = machines.reduce((sum, m) => sum + m.metrics.system.uptime_seconds, 0)
    const avgUptime = total > 0 ? (totalUptime / total / 86400).toFixed(1) : '0'
    const uptimePercent = total > 0 ? ((machines.filter(m => m.metrics.status.state !== 'offline').length / total) * 100).toFixed(1) : '0'

    return {
      totalSystems: total,
      activeUsers,
      needsAttention,
      criticalAlerts,
      avgUptimeDays: avgUptime,
      uptimePercent
    }
  }, [machines])

  // Resource Usage
  const resourceUsage = useMemo(() => {
    const total = machines.length
    if (total === 0) return { cpu: 0, memory: 0, disk: 0 }

    const cpu = machines.reduce((sum, m) => sum + m.metrics.resources.cpu_usage_percent, 0) / total
    const memory = machines.reduce((sum, m) => sum + m.metrics.resources.memory_usage_percent, 0) / total
    const disk = machines.reduce((sum, m) => sum + m.metrics.resources.disk_usage_percent, 0) / total

    return {
      cpu: Math.round(cpu),
      memory: Math.round(memory),
      disk: Math.round(disk)
    }
  }, [machines])

  // Health Distribution
  const healthDistribution = useMemo(() => {
    const healthy = machines.filter(m => m.health.status === 'healthy').length
    const warning = machines.filter(m => m.health.status === 'warning').length
    const critical = machines.filter(m => m.health.status === 'critical').length
    const offline = machines.filter(m => m.metrics.status.state === 'offline').length
    const total = machines.length

    return [
      { name: 'Healthy', value: healthy, percent: ((healthy / total) * 100).toFixed(1), color: COLORS.success },
      { name: 'Warning', value: warning, percent: ((warning / total) * 100).toFixed(1), color: COLORS.warning },
      { name: 'Critical', value: critical, percent: ((critical / total) * 100).toFixed(1), color: COLORS.danger },
      { name: 'Offline', value: offline, percent: ((offline / total) * 100).toFixed(1), color: '#6b7280' }
    ]
  }, [machines])

  // User Accounts
  const userAccounts = useMemo(() => {
    const french = machines.filter(m => m.metrics.user_activity.current_username === 'FRENCH').length
    const english = machines.filter(m => m.metrics.user_activity.current_username === 'ENGLISH').length
    const total = french + english

    return {
      french,
      english,
      frenchPercent: total > 0 ? ((french / total) * 100).toFixed(0) : '0',
      englishPercent: total > 0 ? ((english / total) * 100).toFixed(0) : '0'
    }
  }, [machines])

  // CPU Model Distribution (Top 8)
  const cpuDistribution = useMemo(() => {
    if (!specsMap || specsMap.size === 0) return []
    
    const cpuCounts = new Map<string, number>()
    Array.from(specsMap.values()).forEach(spec => {
      const cpu = spec.static_hardware.cpu.name
      cpuCounts.set(cpu, (cpuCounts.get(cpu) || 0) + 1)
    })
    
    return Array.from(cpuCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)
  }, [specsMap])

  // RAM Distribution
  const ramDistribution = useMemo(() => {
    if (!specsMap || specsMap.size === 0) return []
    
    const ramCounts = new Map<number, number>()
    Array.from(specsMap.values()).forEach(spec => {
      const ram = spec.static_hardware.memory.total_gb
      ramCounts.set(ram, (ramCounts.get(ram) || 0) + 1)
    })
    
    return Array.from(ramCounts.entries())
      .map(([gb, count]) => ({ 
        name: `${gb}GB`,
        value: count,
        percent: ((count / specsMap.size) * 100).toFixed(1)
      }))
      .sort((a, b) => parseInt(b.name) - parseInt(a.name))
  }, [specsMap])

  // Storage Distribution
  const storageDistribution = useMemo(() => {
    if (!specsMap || specsMap.size === 0) return []
    
    const storageCounts = new Map<string, number>()
    Array.from(specsMap.values()).forEach(spec => {
      const storage = spec.static_hardware.storage[0]
      const key = `${storage.media_type} ${storage.size_gb}GB`
      storageCounts.set(key, (storageCounts.get(key) || 0) + 1)
    })
    
    return Array.from(storageCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
  }, [specsMap])

  // Temperature Distribution
  const temperatureDistribution = useMemo(() => {
    const ranges = [
      { name: 'Cool (< 30°C)', min: 0, max: 30, count: 0, color: COLORS.success },
      { name: 'Normal (30-70°C)', min: 30, max: 70, count: 0, color: COLORS.info },
      { name: 'Warm (70-85°C)', min: 70, max: 85, count: 0, color: COLORS.warning },
      { name: 'Hot (> 85°C)', min: 85, max: 200, count: 0, color: COLORS.danger }
    ]

    machines.forEach(m => {
      const temp = m.metrics.resources.cpu_temp_celsius
      if (temp !== null) {
        ranges.forEach(range => {
          if (temp >= range.min && temp < range.max) {
            range.count++
          }
        })
      }
    })

    const total = ranges.reduce((sum, r) => sum + r.count, 0)
    return ranges.map(r => ({
      ...r,
      percent: total > 0 ? ((r.count / total) * 100).toFixed(1) : '0'
    }))
  }, [machines])

  // OS Distribution
  const osDistribution = useMemo(() => {
    if (!specsMap || specsMap.size === 0) return []
    
    const osCounts = new Map<string, number>()
    Array.from(specsMap.values()).forEach(spec => {
      const os = spec.static_system.os.name
      osCounts.set(os, (osCounts.get(os) || 0) + 1)
    })
    
    return Array.from(osCounts.entries())
      .map(([name, count]) => ({ 
        name,
        count,
        percent: ((count / specsMap.size) * 100).toFixed(1)
      }))
      .sort((a, b) => b.count - a.count)
  }, [specsMap])

  // Alerts & Issues
  const alertsIssues = useMemo(() => {
    const alerts = {
      criticalDiskSpace: machines.filter(m => m.metrics.resources.disk_usage_percent > 95).length,
      diskSpaceWarning: machines.filter(m => m.metrics.resources.disk_usage_percent > 85 && m.metrics.resources.disk_usage_percent <= 95).length,
      criticalMemory: machines.filter(m => m.metrics.resources.memory_usage_percent > 95).length,
      memoryWarning: machines.filter(m => m.metrics.resources.memory_usage_percent > 85 && m.metrics.resources.memory_usage_percent <= 95).length,
      networkIssues: machines.filter(m => m.metrics.network.packet_loss_percent > 5).length,
      idleMachines: machines.filter(m => m.metrics.status.state === 'idle' && m.metrics.user_activity.is_idle).length,
      upgradeRecommended: Array.from(specsMap.values()).filter(spec => {
        const currentYear = 2025
        const cpuYear = spec.static_hardware.cpu.release_year || currentYear
        return (currentYear - cpuYear) > 8
      }).length
    }

    const alertsSummary = [
      { type: 'Critical Disk Space', severity: 'critical', count: alerts.criticalDiskSpace, percent: ((alerts.criticalDiskSpace / machines.length) * 100).toFixed(1), description: 'Disk usage > 95% - Immediate action required' },
      { type: 'Disk Space Warning', severity: 'warning', count: alerts.diskSpaceWarning, percent: ((alerts.diskSpaceWarning / machines.length) * 100).toFixed(1), description: 'Disk usage 85-95% - Monitor closely' },
      { type: 'Critical Memory Usage', severity: 'critical', count: alerts.criticalMemory, percent: ((alerts.criticalMemory / machines.length) * 100).toFixed(1), description: 'Memory usage > 95% - Performance degraded' },
      { type: 'Memory Usage Warning', severity: 'warning', count: alerts.memoryWarning, percent: ((alerts.memoryWarning / machines.length) * 100).toFixed(1), description: 'Memory usage 85-95% - Monitor closely' },
      { type: 'Network Connectivity Issues', severity: 'warning', count: alerts.networkIssues, percent: ((alerts.networkIssues / machines.length) * 100).toFixed(1), description: 'Network connectivity issue detected' },
      { type: 'Idle Machines (Power Optimization)', severity: 'info', count: alerts.idleMachines, percent: ((alerts.idleMachines / machines.length) * 100).toFixed(1), description: 'Potential for power optimization' },
      { type: 'Hardware Upgrade Recommended', severity: 'message', count: alerts.upgradeRecommended, percent: ((alerts.upgradeRecommended / specsMap.size) * 100).toFixed(1), description: 'Aging hardware or performance issues' }
    ]

    return { alerts, alertsSummary }
  }, [machines, specsMap])

  const buildings = useMemo(() => {
    return ['all', ...Array.from(new Set(machines.map(m => m.machine.building))).sort()]
  }, [machines])

  const getResourceStatus = (value: number) => {
    if (value < 70) return { label: 'Normal', color: 'text-green-600' }
    if (value < 85) return { label: 'Elevated', color: 'text-yellow-600' }
    return { label: 'High', color: 'text-red-600' }
  }

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return <TrendingUp className="h-4 w-4 text-green-600" />
    if (current < previous) return <TrendingDown className="h-4 w-4 text-red-600" />
    return <Minus className="h-4 w-4 text-gray-400" />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold flex items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
            System-Wide Advanced Analytics
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {machines.length} machines across all locations
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={selectedBuilding}
              onChange={(e) => setSelectedBuilding(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              {buildings.map(b => (
                <option key={b} value={b}>{b === 'all' ? 'All Buildings' : b}</option>
              ))}
            </select>
          </div>
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="hardware">Hardware</TabsTrigger>
          <TabsTrigger value="alerts">Alerts & Issues</TabsTrigger>
          <TabsTrigger value="reports">
            <FileText className="h-4 w-4 mr-2" />
            Reports
          </TabsTrigger>
        </TabsList>

        {/* OVERVIEW TAB */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Server className="h-8 w-8 text-indigo-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total Systems</p>
                    <p className="text-3xl font-semibold">{overviewStats.totalSystems}</p>
                  </div>
                </div>
                <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600" style={{ width: '93%' }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">27% online (93%)</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Users className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Active Users</p>
                    <p className="text-3xl font-semibold">{overviewStats.activeUsers}</p>
                  </div>
                </div>
                <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-green-600" style={{ width: '55%' }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Across {machines.length} machines</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-8 w-8 text-orange-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Needs Attention</p>
                    <p className="text-3xl font-semibold">{overviewStats.needsAttention}</p>
                  </div>
                </div>
                <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-orange-600" style={{ width: '26%' }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">High resource usage or critical</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Critical Alerts</p>
                    <p className="text-3xl font-semibold">{overviewStats.criticalAlerts}</p>
                  </div>
                </div>
                <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-red-600" style={{ width: '7%' }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Require immediate action</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Activity className="h-8 w-8 text-cyan-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Uptime</p>
                    <p className="text-3xl font-semibold">{overviewStats.uptimePercent}%</p>
                  </div>
                </div>
                <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-600" style={{ width: `${overviewStats.uptimePercent}%` }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Campus-wide availability</p>
              </CardContent>
            </Card>
          </div>

          {/* Resource Usage & Health Distribution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Average Resource Usage */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cpu className="h-5 w-5" />
                  Average Resource Usage
                </CardTitle>
                <p className="text-sm text-muted-foreground">System-wide resource consumption</p>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-around">
                  {/* CPU */}
                  <div className="text-center">
                    <div className="relative inline-flex items-center justify-center">
                      <svg className="w-32 h-32 transform -rotate-90">
                        <circle cx="64" cy="64" r="52" stroke="#e5e7eb" strokeWidth="12" fill="none" />
                        <circle 
                          cx="64" 
                          cy="64" 
                          r="52" 
                          stroke="#1f2937" 
                          strokeWidth="12" 
                          fill="none"
                          strokeDasharray={`${(resourceUsage.cpu / 100) * 326.73} 326.73`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <p className="text-2xl font-semibold">{resourceUsage.cpu}%</p>
                      </div>
                    </div>
                    <p className="font-medium mt-2">CPU</p>
                    <p className={`text-sm ${getResourceStatus(resourceUsage.cpu).color}`}>
                      {getResourceStatus(resourceUsage.cpu).label}
                    </p>
                  </div>

                  {/* Memory */}
                  <div className="text-center">
                    <div className="relative inline-flex items-center justify-center">
                      <svg className="w-32 h-32 transform -rotate-90">
                        <circle cx="64" cy="64" r="52" stroke="#e5e7eb" strokeWidth="12" fill="none" />
                        <circle 
                          cx="64" 
                          cy="64" 
                          r="52" 
                          stroke="#a855f7" 
                          strokeWidth="12" 
                          fill="none"
                          strokeDasharray={`${(resourceUsage.memory / 100) * 326.73} 326.73`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <p className="text-2xl font-semibold">{resourceUsage.memory}%</p>
                      </div>
                    </div>
                    <p className="font-medium mt-2">Memory</p>
                    <p className={`text-sm ${getResourceStatus(resourceUsage.memory).color}`}>
                      {getResourceStatus(resourceUsage.memory).label}
                    </p>
                  </div>

                  {/* Disk */}
                  <div className="text-center">
                    <div className="relative inline-flex items-center justify-center">
                      <svg className="w-32 h-32 transform -rotate-90">
                        <circle cx="64" cy="64" r="52" stroke="#e5e7eb" strokeWidth="12" fill="none" />
                        <circle 
                          cx="64" 
                          cy="64" 
                          r="52" 
                          stroke="#06b6d4" 
                          strokeWidth="12" 
                          fill="none"
                          strokeDasharray={`${(resourceUsage.disk / 100) * 326.73} 326.73`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <p className="text-2xl font-semibold">{resourceUsage.disk}%</p>
                      </div>
                    </div>
                    <p className="font-medium mt-2">Disk</p>
                    <p className={`text-sm ${getResourceStatus(resourceUsage.disk).color}`}>
                      {getResourceStatus(resourceUsage.disk).label}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* System Health Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  System Health Distribution
                </CardTitle>
                <p className="text-sm text-muted-foreground">Click a status to view machines</p>
              </CardHeader>
              <CardContent className="space-y-3">
                {healthDistribution.map(item => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="font-medium">{item.name}</span>
                        <span className="text-muted-foreground">{item.value}</span>
                      </div>
                      <span className="font-medium">{item.percent}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full transition-all duration-300" 
                        style={{ 
                          width: `${item.percent}%`,
                          backgroundColor: item.color
                        }} 
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Active User Accounts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Active User Accounts
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Distribution of ENGLISH and FRENCH lab account usage across active machines
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">FRENCH Account</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{userAccounts.french}</span>
                      <Badge variant="outline">{userAccounts.frenchPercent}%</Badge>
                    </div>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-purple-600 transition-all duration-300" 
                      style={{ width: `${userAccounts.frenchPercent}%` }} 
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    0 machines are currently logged into FRENCH Account
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">ENGLISH Account</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{userAccounts.english}</span>
                      <Badge variant="outline">{userAccounts.englishPercent}%</Badge>
                    </div>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-600 transition-all duration-300" 
                      style={{ width: `${userAccounts.englishPercent}%` }} 
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    0 machines are currently logged into ENGLISH Account
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* HARDWARE TAB */}
        <TabsContent value="hardware" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* CPU Model Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-indigo-600" />
                  CPU Model Distribution
                </CardTitle>
                <p className="text-sm text-muted-foreground">Top 8 CPU models (click bar to filter)</p>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={cpuDistribution} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={150} fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill={COLORS.primary} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* RAM Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-purple-600" />
                  RAM Distribution
                </CardTitle>
                <p className="text-sm text-muted-foreground">Memory configuration (click to filter)</p>
              </CardHeader>
              <CardContent className="flex items-center justify-center">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={ramDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name} (${entry.percent}%)`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {ramDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={Object.values(COLORS)[index % Object.values(COLORS).length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Storage Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HardDrive className="h-5 w-5 text-cyan-600" />
                  Storage Distribution
                </CardTitle>
                <p className="text-sm text-muted-foreground">Capacity ranges (click to filter)</p>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={storageDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" fontSize={12} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill={COLORS.cyan} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Temperature Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Thermometer className="h-5 w-5 text-orange-600" />
                  Temperature Distribution
                </CardTitle>
                <p className="text-sm text-muted-foreground">CPU temperature ranges (click to filter)</p>
              </CardHeader>
              <CardContent className="space-y-3">
                {temperatureDistribution.map(range => (
                  <div key={range.name} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: range.color }} />
                        <span className="font-medium">{range.name}</span>
                        <span className="text-muted-foreground">{range.count}</span>
                      </div>
                      <span className="font-medium">{range.percent}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full transition-all duration-300" 
                        style={{ 
                          width: `${range.percent}%`,
                          backgroundColor: range.color
                        }} 
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Operating System Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                Operating System Distribution
              </CardTitle>
              <p className="text-sm text-muted-foreground">Windows versions across campus (click to filter)</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {osDistribution.map(os => (
                  <div key={os.name} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{os.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">{os.count}</span>
                        <Badge variant="outline">{os.percent}%</Badge>
                      </div>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-600 transition-all duration-300" 
                        style={{ width: `${os.percent}%` }} 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ALERTS & ISSUES TAB */}
        <TabsContent value="alerts" className="space-y-6">
          {/* Alert Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Critical Disk Space */}
            <Card className="border-l-4 border-l-red-600">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <span className="text-sm text-muted-foreground">Critical Disk Space</span>
                </div>
                <p className="text-4xl font-semibold mb-2">{alertsIssues.alerts.criticalDiskSpace}</p>
                <div className="h-1 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-red-600" style={{ width: '10%' }} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Disk usage {'>'} 95% - Immediate action required
                </p>
              </CardContent>
            </Card>

            {/* Disk Space Warning */}
            <Card className="border-l-4 border-l-orange-600">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                  <span className="text-sm text-muted-foreground">Disk Space Warning</span>
                </div>
                <p className="text-4xl font-semibold mb-2">{alertsIssues.alerts.diskSpaceWarning}</p>
                <div className="h-1 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-orange-600" style={{ width: '30%' }} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Disk usage 85-95% - Monitor closely
                </p>
              </CardContent>
            </Card>

            {/* Critical Memory */}
            <Card className="border-l-4 border-l-red-600">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <span className="text-sm text-muted-foreground">Critical Memory</span>
                </div>
                <p className="text-4xl font-semibold mb-2">{alertsIssues.alerts.criticalMemory}</p>
                <div className="h-1 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-red-600" style={{ width: '15%' }} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Memory usage {'>'} 95% - Performance degraded
                </p>
              </CardContent>
            </Card>

            {/* Memory Warning */}
            <Card className="border-l-4 border-l-yellow-600">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  <span className="text-sm text-muted-foreground">Memory Warning</span>
                </div>
                <p className="text-4xl font-semibold mb-2">{alertsIssues.alerts.memoryWarning}</p>
                <div className="h-1 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-yellow-600" style={{ width: '25%' }} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Memory usage 85-95% - Monitor closely
                </p>
              </CardContent>
            </Card>

            {/* Network Issues */}
            <Card className="border-l-4 border-l-orange-600">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                  <span className="text-sm text-muted-foreground">No Internet Access</span>
                </div>
                <p className="text-4xl font-semibold mb-2">{alertsIssues.alerts.networkIssues}</p>
                <div className="h-1 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-orange-600" style={{ width: '40%' }} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Network connectivity issue detected
                </p>
              </CardContent>
            </Card>

            {/* Idle Machines */}
            <Card className="border-l-4 border-l-blue-600">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="h-5 w-5 text-blue-600" />
                  <span className="text-sm text-muted-foreground">Idle Machines</span>
                </div>
                <p className="text-4xl font-semibold mb-2">{alertsIssues.alerts.idleMachines}</p>
                <div className="h-1 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-blue-600" style={{ width: '50%' }} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Potential for power optimization
                </p>
              </CardContent>
            </Card>

            {/* Upgrade Recommended */}
            <Card className="border-l-4 border-l-purple-600">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Cpu className="h-5 w-5 text-purple-600" />
                  <span className="text-sm text-muted-foreground">Upgrade Recommended</span>
                </div>
                <p className="text-4xl font-semibold mb-2">{alertsIssues.alerts.upgradeRecommended}</p>
                <div className="h-1 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-purple-600" style={{ width: '35%' }} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Aging hardware or performance issues
                </p>
              </CardContent>
            </Card>
          </div>

          {/* System Alerts Summary Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                System Alerts Summary
              </CardTitle>
              <p className="text-sm text-muted-foreground">Overview of all system alerts and warnings</p>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Alert Type</th>
                      <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Severity</th>
                      <th className="text-right py-3 px-4 font-medium text-sm text-muted-foreground">Count</th>
                      <th className="text-right py-3 px-4 font-medium text-sm text-muted-foreground">% of Total</th>
                      <th className="text-right py-3 px-4 font-medium text-sm text-muted-foreground">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alertsIssues.alertsSummary.map((alert, index) => (
                      <tr key={index} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium">{alert.type}</td>
                        <td className="py-3 px-4">
                          {alert.severity === 'critical' && (
                            <Badge variant="destructive">Critical</Badge>
                          )}
                          {alert.severity === 'warning' && (
                            <Badge className="bg-orange-600">Warning</Badge>
                          )}
                          {alert.severity === 'info' && (
                            <Badge variant="outline" className="border-blue-500 text-blue-700">Info</Badge>
                          )}
                          {alert.severity === 'message' && (
                            <Badge className="bg-purple-600">Message</Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-medium">{alert.count}</td>
                        <td className="py-3 px-4 text-right">{alert.percent}%</td>
                        <td className="py-3 px-4 text-right">
                          <Button
                            variant="link"
                            size="sm"
                            onClick={() => onFilterByAlert && onFilterByAlert(alert.type)}
                          >
                            View Machines
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* REPORTS TAB */}
        <TabsContent value="reports" className="space-y-6">
          <ReportsTab machines={machines} machineSpecs={specsMap} />
        </TabsContent>
      </Tabs>
    </div>
  )
}