import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from './ui/select'
import { Checkbox } from './ui/checkbox'
import { Label } from './ui/label'
import { Input } from './ui/input'
import { MonitorData, HeartbeatMetrics, SpecsMetrics } from '../types/monitor-schema'
import { 
  FileText, 
  Download, 
  Calendar, 
  Filter,
  Clock,
  FileDown,
  FilePlus,
  CheckCircle,
  AlertCircle,
  BarChart3,
  PieChart,
  Activity,
  Cpu,
  HardDrive,
  Users,
  Building,
  Settings
} from 'lucide-react'
import { toast } from 'sonner@2.0.3'

interface ReportsTabProps {
  machines: MonitorData<HeartbeatMetrics>[]
  machineSpecs: Map<string, SpecsMetrics>
}

interface ReportTemplate {
  id: string
  name: string
  description: string
  icon: any
  metrics: string[]
  schedule?: 'daily' | 'weekly' | 'monthly'
}

interface CustomReportConfig {
  name: string
  dateRange: 'today' | '7days' | '30days' | 'custom'
  metrics: string[]
  includeCharts: boolean
  groupBy: 'none' | 'building' | 'status' | 'health'
  format: 'pdf' | 'csv' | 'excel'
}

const REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: 'daily-summary',
    name: 'Daily Summary Report',
    description: 'Overview of system health, alerts, and resource usage for the past 24 hours',
    icon: Calendar,
    metrics: ['status', 'health', 'alerts', 'resources', 'users'],
    schedule: 'daily'
  },
  {
    id: 'weekly-performance',
    name: 'Weekly Performance Report',
    description: 'Detailed performance metrics and trends over the past 7 days',
    icon: BarChart3,
    metrics: ['cpu', 'memory', 'disk', 'network', 'temperature', 'trends'],
    schedule: 'weekly'
  },
  {
    id: 'monthly-infrastructure',
    name: 'Monthly Infrastructure Report',
    description: 'Comprehensive infrastructure analysis including hardware status and utilization',
    icon: Building,
    metrics: ['all'],
    schedule: 'monthly'
  },
  {
    id: 'custom',
    name: 'Custom Report',
    description: 'Build a custom report with your choice of metrics and filters',
    icon: Settings,
    metrics: []
  }
]

const AVAILABLE_METRICS = [
  { id: 'status', label: 'Machine Status', icon: Activity },
  { id: 'health', label: 'Health Scores', icon: CheckCircle },
  { id: 'cpu', label: 'CPU Usage', icon: Cpu },
  { id: 'memory', label: 'Memory Usage', icon: Activity },
  { id: 'disk', label: 'Disk Usage', icon: HardDrive },
  { id: 'network', label: 'Network Stats', icon: Activity },
  { id: 'temperature', label: 'Temperature', icon: Activity },
  { id: 'users', label: 'User Sessions', icon: Users },
  { id: 'alerts', label: 'Alerts & Issues', icon: AlertCircle },
  { id: 'hardware', label: 'Hardware Info', icon: Cpu }
]

export function ReportsTab({ machines, machineSpecs }: ReportsTabProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)
  const [showCustomBuilder, setShowCustomBuilder] = useState(false)
  const [customConfig, setCustomConfig] = useState<CustomReportConfig>({
    name: 'Custom Report',
    dateRange: '7days',
    metrics: ['status', 'health', 'resources'],
    includeCharts: true,
    groupBy: 'building',
    format: 'pdf'
  })

  // Calculate report statistics
  const reportStats = useMemo(() => {
    const onlineMachines = machines.filter(m => m.metrics.status.state !== 'offline').length
    const healthyMachines = machines.filter(m => m.health.status === 'healthy').length
    const criticalMachines = machines.filter(m => m.health.status === 'critical').length
    const avgCpu = machines.reduce((sum, m) => sum + m.metrics.resources.cpu_usage_percent, 0) / machines.length
    const avgMemory = machines.reduce((sum, m) => sum + m.metrics.resources.memory_usage_percent, 0) / machines.length
    const machinesWithUsers = machines.filter(m => m.metrics.user_activity.current_username).length

    return {
      total: machines.length,
      online: onlineMachines,
      healthy: healthyMachines,
      critical: criticalMachines,
      avgCpu: avgCpu.toFixed(1),
      avgMemory: avgMemory.toFixed(1),
      activeUsers: machinesWithUsers
    }
  }, [machines])

  const handleGenerateReport = (templateId: string) => {
    const template = REPORT_TEMPLATES.find(t => t.id === templateId)
    if (!template) return

    toast.success(`Generating ${template.name}...`, {
      description: 'Your report will be ready in a moment'
    })

    // Simulate report generation
    setTimeout(() => {
      toast.success('Report Generated!', {
        description: `${template.name} is ready for download`,
        action: {
          label: 'Download',
          onClick: () => handleDownloadReport(templateId, 'pdf')
        }
      })
    }, 2000)
  }

  const handleDownloadReport = (reportId: string, format: string) => {
    if (format === 'csv') {
      // Generate CSV data
      const csvData = generateCSVReport(machines, reportStats)
      const blob = new Blob([csvData], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${reportId}-${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success('CSV report downloaded!')
    } else {
      // Simulate PDF/Excel download
      toast.success(`${format.toUpperCase()} report downloaded!`, {
        description: 'Report saved to your downloads folder'
      })
    }
  }

  const handleCustomReportGenerate = () => {
    toast.success('Generating custom report...', {
      description: `Creating ${customConfig.format.toUpperCase()} report with ${customConfig.metrics.length} metrics`
    })

    setTimeout(() => {
      handleDownloadReport(customConfig.name.toLowerCase().replace(/\s/g, '-'), customConfig.format)
    }, 2000)
  }

  const toggleMetric = (metricId: string) => {
    setCustomConfig(prev => ({
      ...prev,
      metrics: prev.metrics.includes(metricId)
        ? prev.metrics.filter(m => m !== metricId)
        : [...prev.metrics, metricId]
    }))
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-indigo-600" />
                Reports & Exports
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Generate comprehensive reports for your infrastructure monitoring
              </p>
            </div>
            <Button 
              onClick={() => setShowCustomBuilder(!showCustomBuilder)}
              className="gap-2"
            >
              <FilePlus className="h-4 w-4" />
              Custom Report
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{reportStats.total}</div>
              <div className="text-xs text-muted-foreground mt-1">Total Machines</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-700">{reportStats.online}</div>
              <div className="text-xs text-muted-foreground mt-1">Online</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-700">{reportStats.healthy}</div>
              <div className="text-xs text-muted-foreground mt-1">Healthy</div>
            </div>
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-700">{reportStats.critical}</div>
              <div className="text-xs text-muted-foreground mt-1">Critical</div>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-700">{reportStats.avgCpu}%</div>
              <div className="text-xs text-muted-foreground mt-1">Avg CPU</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-700">{reportStats.avgMemory}%</div>
              <div className="text-xs text-muted-foreground mt-1">Avg Memory</div>
            </div>
            <div className="text-center p-3 bg-indigo-50 rounded-lg">
              <div className="text-2xl font-bold text-indigo-700">{reportStats.activeUsers}</div>
              <div className="text-xs text-muted-foreground mt-1">Active Users</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Custom Report Builder */}
      {showCustomBuilder && (
        <Card className="border-2 border-indigo-200 animate-slide-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-indigo-600" />
              Custom Report Builder
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Report Name */}
            <div className="space-y-2">
              <Label htmlFor="report-name">Report Name</Label>
              <Input
                id="report-name"
                value={customConfig.name}
                onChange={(e) => setCustomConfig(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter report name"
              />
            </div>

            {/* Date Range */}
            <div className="space-y-2">
              <Label>Date Range</Label>
              <Select 
                value={customConfig.dateRange} 
                onValueChange={(value: any) => setCustomConfig(prev => ({ ...prev, dateRange: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="7days">Last 7 Days</SelectItem>
                  <SelectItem value="30days">Last 30 Days</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Metrics Selection */}
            <div className="space-y-3">
              <Label>Include Metrics</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {AVAILABLE_METRICS.map(metric => {
                  const Icon = metric.icon
                  const isSelected = customConfig.metrics.includes(metric.id)
                  return (
                    <div
                      key={metric.id}
                      onClick={() => toggleMetric(metric.id)}
                      className={`
                        flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all
                        ${isSelected 
                          ? 'border-indigo-500 bg-indigo-50' 
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                        }
                      `}
                    >
                      <Checkbox checked={isSelected} />
                      <Icon className={`h-4 w-4 ${isSelected ? 'text-indigo-600' : 'text-gray-400'}`} />
                      <span className={`text-sm ${isSelected ? 'font-medium' : ''}`}>
                        {metric.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Group By</Label>
                <Select 
                  value={customConfig.groupBy} 
                  onValueChange={(value: any) => setCustomConfig(prev => ({ ...prev, groupBy: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Grouping</SelectItem>
                    <SelectItem value="building">Building</SelectItem>
                    <SelectItem value="status">Status</SelectItem>
                    <SelectItem value="health">Health Grade</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Export Format</Label>
                <Select 
                  value={customConfig.format} 
                  onValueChange={(value: any) => setCustomConfig(prev => ({ ...prev, format: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF Document</SelectItem>
                    <SelectItem value="csv">CSV Spreadsheet</SelectItem>
                    <SelectItem value="excel">Excel Workbook</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <div className="flex items-center gap-2">
                  <Checkbox 
                    id="include-charts"
                    checked={customConfig.includeCharts}
                    onCheckedChange={(checked: boolean) => 
                      setCustomConfig(prev => ({ ...prev, includeCharts: checked }))
                    }
                  />
                  <Label htmlFor="include-charts" className="cursor-pointer">
                    Include Charts
                  </Label>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={() => setShowCustomBuilder(false)}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleCustomReportGenerate}
                disabled={customConfig.metrics.length === 0}
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Generate Report
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Report Templates */}
      <div>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-gray-600" />
          Report Templates
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {REPORT_TEMPLATES.map(template => {
            const Icon = template.icon
            return (
              <Card 
                key={template.id}
                className={`
                  hover:shadow-md transition-all cursor-pointer
                  ${selectedTemplate === template.id ? 'ring-2 ring-indigo-500 border-indigo-200' : ''}
                `}
                onClick={() => setSelectedTemplate(template.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="h-10 w-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                      <Icon className="h-5 w-5 text-indigo-600" />
                    </div>
                    {template.schedule && (
                      <Badge variant="outline" className="text-xs">
                        <Clock className="h-3 w-3 mr-1" />
                        {template.schedule}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-base mt-3">{template.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    {template.description}
                  </p>
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="flex-1 gap-2"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (template.id === 'custom') {
                          setShowCustomBuilder(true)
                        } else {
                          handleGenerateReport(template.id)
                        }
                      }}
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      Generate
                    </Button>
                    {template.id !== 'custom' && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="gap-1"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDownloadReport(template.id, 'csv')
                        }}
                      >
                        CSV
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Quick Export Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Download className="h-5 w-5 text-gray-600" />
            Quick Export
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button 
              variant="outline" 
              size="sm"
              className="gap-2"
              onClick={() => handleDownloadReport('all-machines', 'csv')}
            >
              <FileDown className="h-4 w-4" />
              Export All Machines (CSV)
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="gap-2"
              onClick={() => {
                const criticalMachines = machines.filter(m => m.health.status === 'critical')
                if (criticalMachines.length === 0) {
                  toast.info('No critical machines found')
                  return
                }
                handleDownloadReport('critical-machines', 'csv')
              }}
            >
              <AlertCircle className="h-4 w-4 text-red-600" />
              Critical Machines Only
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="gap-2"
              onClick={() => handleDownloadReport('health-summary', 'csv')}
            >
              <CheckCircle className="h-4 w-4 text-green-600" />
              Health Summary
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="gap-2"
              onClick={() => handleDownloadReport('resource-usage', 'csv')}
            >
              <Activity className="h-4 w-4 text-blue-600" />
              Resource Usage Report
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Helper function to generate CSV report
function generateCSVReport(machines: MonitorData<HeartbeatMetrics>[], stats: any): string {
  const headers = [
    'Machine ID',
    'Hostname',
    'Building',
    'Room',
    'Status',
    'Health Score',
    'Health Grade',
    'CPU %',
    'Memory %',
    'Disk %',
    'Network (Mbps)',
    'Temperature (°C)',
    'Current User',
    'Uptime (hours)'
  ]

  const rows = machines.map(m => [
    m.machine.machine_id,
    m.machine.hostname,
    m.machine.building,
    m.machine.room,
    m.metrics.status.state,
    m.health.score,
    m.health.performance_grade || 'N/A',
    m.metrics.resources.cpu_usage_percent.toFixed(1),
    m.metrics.resources.memory_usage_percent.toFixed(1),
    m.metrics.resources.disk_usage_percent.toFixed(1),
    m.metrics.network.throughput_mbps.toFixed(1),
    m.metrics.resources.cpu_temp_celsius?.toFixed(1) || 'N/A',
    m.metrics.user_activity.current_username || 'None',
    (m.metrics.system.uptime_seconds / 3600).toFixed(1)
  ])

  const csv = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n')

  return csv
}