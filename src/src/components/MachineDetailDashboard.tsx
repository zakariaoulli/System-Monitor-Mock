import { TimelineEvent } from '../types/timeline'
import { MaintenanceScheduleDialog, MaintenanceSchedule } from './MaintenanceScheduleDialog'
import { AddNoteDialog, MachineNote } from './AddNoteDialog'
import { TagManagementDialog } from './TagManagementDialog'
import { AlertDetailsDialog } from './AlertDetailsDialog'
import { useMaintenanceManagement } from '../hooks/useMaintenanceManagement'

interface MachineDetailDashboardProps {
  machine: MonitorData<HeartbeatMetrics>
  onClose: () => void
  recentEvents: TimelineEvent[]
}

export function MachineDetailDashboard({ machine, onClose, recentEvents }: MachineDetailDashboardProps) {
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false)
  const [showMaintenanceDialog, setShowMaintenanceDialog] = useState(false)
  const [showNoteDialog, setShowNoteDialog] = useState(false)
  const [showTagDialog, setShowTagDialog] = useState(false)
  const [showAlertDialog, setShowAlertDialog] = useState(false)
  
  // Maintenance management hook
  const { scheduleMaintenanceWindow, isLoading: isSchedulingMaintenance } = useMaintenanceManagement()

  const { machine: info, metrics, health, timestamp } = machine

  // Helper to format uptime
  const formatUptime = (seconds: number): string => {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`
    } else {
      return `${minutes}m`
    }
  }

  // Generate real-time chart data (last 20 data points simulating trend)
  const chartData = useMemo(() => {
    const now = Date.now()
    return Array.from({ length: 20 }, (_, i) => {
      const timeOffset = (19 - i) * 30000 // 30 seconds apart
      return {
        time: new Date(now - timeOffset).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        cpu: Math.max(0, metrics.resources.cpu_usage_percent + (Math.random() - 0.5) * 10),
        memory: Math.max(0, metrics.resources.memory_usage_percent + (Math.random() - 0.5) * 5),
        disk: metrics.resources.disk_usage_percent + (Math.random() - 0.5) * 2,
      }
    })
  }, [metrics.resources])

  // Generate recommendations based on health issues
  const recommendations = useMemo(() => {
    const recs: Array<{ severity: 'high' | 'medium' | 'low'; message: string }> = []

    // CPU recommendations
    if (metrics.resources.cpu_usage_percent > 85) {
      recs.push({ severity: 'high', message: 'High CPU usage detected. Check running processes.' })
    } else if (metrics.resources.cpu_usage_percent > 70) {
      recs.push({ severity: 'medium', message: 'CPU usage elevated. Monitor for performance issues.' })
    }

    // Memory recommendations
    if (metrics.resources.memory_usage_percent > 90) {
      recs.push({ severity: 'high', message: 'Critical memory usage. Close unnecessary applications.' })
    } else if (metrics.resources.memory_usage_percent > 80) {
      recs.push({ severity: 'medium', message: 'High memory usage. Consider RAM upgrade if persistent.' })
    }

    // Disk recommendations
    if (metrics.resources.disk_usage_percent > 90) {
      recs.push({ severity: 'high', message: 'Disk space critically low. Clean up files immediately.' })
    } else if (metrics.resources.disk_usage_percent > 80) {
      recs.push({ severity: 'medium', message: 'Disk space running low. Schedule cleanup.' })
    }

    // Temperature recommendations
    if (metrics.resources.cpu_temperature_c && metrics.resources.cpu_temperature_c > 80) {
      recs.push({ severity: 'high', message: `CPU temperature high (${metrics.resources.cpu_temperature_c}°C). Check cooling system.` })
    }

    // Status-based recommendations
    if (metrics.status.state === 'offline') {
      recs.push({ severity: 'high', message: 'Machine is offline. Check power and network connection.' })
    }

    // Health-based recommendations
    if (health.status === 'critical') {
      recs.push({ severity: 'high', message: 'Critical health status. Immediate attention required.' })
    } else if (health.status === 'warning') {
      recs.push({ severity: 'medium', message: 'Health warnings detected. Review issues below.' })
    }

    // Default recommendation if everything is good
    if (recs.length === 0) {
      recs.push({ severity: 'low', message: 'All systems operating normally. No action required.' })
    }

    return recs
  }, [metrics, health])

  // Filter recent events for this machine
  const machineEvents = useMemo(() => {
    return recentEvents
      .filter(event => event.machineId === info.machine_id)
      .slice(0, 5)
  }, [recentEvents, info.machine_id])

  const handleCopyMachineId = () => {
    navigator.clipboard.writeText(info.machine_id)
    toast.success('Machine ID copied to clipboard')
  }

  const handleExportReport = () => {
    toast.info('Exporting machine report...', {
      description: 'This will connect to backend export endpoint'
    })
  }

  const handleScheduleMaintenance = () => {
    setShowMaintenanceDialog(true)
  }

  const handleAddNote = () => {
    setShowNoteDialog(true)
  }

  const handleAcknowledgeAlerts = () => {
    setShowAlertDialog(true)
  }

  const handleManageTags = () => {
    setShowTagDialog(true)
  }

  const handleViewSystemDetails = () => {
    toast.info('View System Details', {
      description: 'This will navigate to technical detail page'
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="border-b bg-gradient-to-r from-blue-50 to-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <div>
                <h2 className="text-2xl">{info.machine_id}</h2>
                <p className="text-sm text-muted-foreground">{info.hostname} • {info.location}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={metrics.status.state} />
              <Badge variant="outline" className={`
                ${health.grade === 'A' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                ${health.grade === 'B' ? 'bg-blue-50 text-blue-700 border-blue-200' : ''}
                ${health.grade === 'C' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : ''}
                ${health.grade === 'D' || health.grade === 'F' ? 'bg-red-50 text-red-700 border-red-200' : ''}
              `}>
                Health: {health.score} ({health.grade})
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Charts and Recommendations */}
            <div className="lg:col-span-2 space-y-6">
              {/* Real-Time Monitoring */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-blue-600" />
                    Real-Time Monitoring
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* CPU Chart */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">CPU Usage</span>
                      <span className="text-sm text-muted-foreground">
                        {metrics.resources.cpu_usage_percent.toFixed(1)}%
                      </span>
                    </div>
                    <ResponsiveContainer width="100%" height={120}>
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Area 
                          type="monotone" 
                          dataKey="cpu" 
                          stroke="#3b82f6" 
                          fill="url(#cpuGradient)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Memory Chart */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Memory Usage</span>
                      <span className="text-sm text-muted-foreground">
                        {metrics.resources.memory_usage_percent.toFixed(1)}%
                      </span>
                    </div>
                    <ResponsiveContainer width="100%" height={120}>
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="memoryGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Area 
                          type="monotone" 
                          dataKey="memory" 
                          stroke="#8b5cf6" 
                          fill="url(#memoryGradient)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Disk Usage Bar */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Disk Usage</span>
                      <span className="text-sm text-muted-foreground">
                        {metrics.resources.disk_usage_percent.toFixed(1)}%
                      </span>
                    </div>
                    <Progress 
                      value={metrics.resources.disk_usage_percent} 
                      className="h-3"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-orange-600" />
                    Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recommendations.map((rec, index) => (
                      <div
                        key={index}
                        className={`
                          p-3 rounded-lg border-l-4 flex items-start gap-3
                          ${rec.severity === 'high' ? 'bg-red-50 border-red-500' : ''}
                          ${rec.severity === 'medium' ? 'bg-yellow-50 border-yellow-500' : ''}
                          ${rec.severity === 'low' ? 'bg-green-50 border-green-500' : ''}
                        `}
                      >
                        <div className={`
                          mt-0.5 h-5 w-5 rounded-full flex items-center justify-center
                          ${rec.severity === 'high' ? 'bg-red-100' : ''}
                          ${rec.severity === 'medium' ? 'bg-yellow-100' : ''}
                          ${rec.severity === 'low' ? 'bg-green-100' : ''}
                        `}>
                          {rec.severity === 'low' ? (
                            <Check className="h-3 w-3 text-green-600" />
                          ) : (
                            <span className={`
                              text-xs font-bold
                              ${rec.severity === 'high' ? 'text-red-600' : ''}
                              ${rec.severity === 'medium' ? 'text-yellow-600' : ''}
                            `}>
                              !
                            </span>
                          )}
                        </div>
                        <p className="text-sm flex-1">{rec.message}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Notes & Comments */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-blue-600" />
                      Notes & Comments
                    </CardTitle>
                    <Button size="sm" variant="outline" onClick={handleAddNote}>
                      <FileText className="h-4 w-4 mr-2" />
                      Add Note
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Placeholder notes - will connect to backend */}
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <Badge className="bg-blue-600 text-white">Pinned</Badge>
                        <span className="text-xs text-muted-foreground">2 days ago</span>
                      </div>
                      <p className="text-sm font-medium mb-1">RAM upgrade scheduled</p>
                      <p className="text-sm text-muted-foreground">
                        Scheduled for memory upgrade from 32GB to 64GB on Dec 5th during maintenance window.
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">— John Doe (IT Admin)</p>
                    </div>
                    
                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <Badge variant="outline">Maintenance</Badge>
                        <span className="text-xs text-muted-foreground">1 week ago</span>
                      </div>
                      <p className="text-sm font-medium mb-1">Monthly maintenance completed</p>
                      <p className="text-sm text-muted-foreground">
                        Cleaned dust filters, updated drivers, ran diagnostics. All systems normal.
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">— Jane Smith (Technician)</p>
                    </div>

                    <p className="text-sm text-muted-foreground text-center py-2">
                      Notes system ready for backend connection
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  {machineEvents.length > 0 ? (
                    <div className="space-y-3">
                      {machineEvents.map((event) => (
                        <div key={event.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                          <div className={`
                            mt-1 h-2 w-2 rounded-full
                            ${event.severity === 'success' ? 'bg-green-500' : ''}
                            ${event.severity === 'info' ? 'bg-blue-500' : ''}
                            ${event.severity === 'warning' ? 'bg-yellow-500' : ''}
                            ${event.severity === 'critical' ? 'bg-red-500' : ''}
                          `} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{event.title}</p>
                            <p className="text-sm text-muted-foreground">{event.description}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatDistanceToNow(event.timestamp, { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No recent activity for this machine
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right Column - System Info and Management */}
            <div className="space-y-6">
              {/* System Information */}
              <Card>
                <CardHeader>
                  <CardTitle>System Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Machine ID</p>
                    <p className="text-sm font-medium">{info.machine_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Hostname</p>
                    <p className="text-sm font-medium">{info.hostname}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Location</p>
                    <p className="text-sm font-medium">{info.location}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">IP Address</p>
                    <p className="text-sm font-medium">{metrics.network.ip_address}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Uptime</p>
                    <p className="text-sm font-medium">{formatUptime(metrics.status.uptime_seconds)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Current User</p>
                    <p className="text-sm font-medium">
                      {metrics.user_activity.current_username || 'No user logged in'}
                    </p>
                  </div>
                  {metrics.resources.cpu_temperature_c && (
                    <div>
                      <p className="text-xs text-muted-foreground">CPU Temperature</p>
                      <p className={`text-sm font-medium ${
                        metrics.resources.cpu_temperature_c > 80 ? 'text-red-600' :
                        metrics.resources.cpu_temperature_c > 70 ? 'text-yellow-600' : ''
                      }`}>
                        {metrics.resources.cpu_temperature_c}°C
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-muted-foreground">Last Seen</p>
                    <p className="text-sm font-medium">
                      {formatDistanceToNow(timestamp, { addSuffix: true })}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Management Panel */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wrench className="h-5 w-5 text-purple-600" />
                    Management
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Maintenance Status */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Maintenance Status</span>
                      <Badge variant={isMaintenanceMode ? "default" : "outline"}>
                        {isMaintenanceMode ? 'Active' : 'Not Scheduled'}
                      </Badge>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={handleScheduleMaintenance}
                    >
                      <Wrench className="h-4 w-4 mr-2" />
                      Schedule Maintenance
                    </Button>
                  </div>

                  {/* Notes Summary */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Notes</span>
                      <Badge variant="outline">2 total (1 pinned)</Badge>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={handleAddNote}
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Add New Note
                    </Button>
                  </div>

                  {/* Alerts Summary */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Active Alerts</span>
                      <Badge variant="destructive">{health.issues.length}</Badge>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={handleAcknowledgeAlerts}
                      disabled={health.issues.length === 0}
                    >
                      <Bell className="h-4 w-4 mr-2" />
                      Acknowledge All
                    </Button>
                  </div>

                  {/* Tags */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Tags</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {info.tags && info.tags.length > 0 ? (
                        info.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary">
                            {tag}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">No tags</span>
                      )}
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={handleManageTags}
                    >
                      <Tag className="h-4 w-4 mr-2" />
                      Manage Tags
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t bg-gray-50 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleViewSystemDetails}>
                <ExternalLink className="h-4 w-4 mr-2" />
                View System Details
              </Button>
              <Button variant="outline" onClick={handleExportReport}>
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
              <Button variant="outline" onClick={handleCopyMachineId}>
                <Copy className="h-4 w-4 mr-2" />
                Copy ID
              </Button>
            </div>
            <Button onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>

      {/* Dialogs */}
      {showMaintenanceDialog && (
        <MaintenanceScheduleDialog
          machineId={info.machine_id}
          machineName={info.machine_id}
          onClose={() => setShowMaintenanceDialog(false)}
          onSchedule={async (schedule: MaintenanceSchedule) => {
            try {
              // Convert form data to API format
              const startDateTime = `${schedule.startDate}T${schedule.startTime}:00`
              const endDateTime = `${schedule.endDate}T${schedule.endTime}:00`
              
              await scheduleMaintenanceWindow({
                machine_id: info.machine_id,
                description: schedule.notes || `Scheduled ${schedule.reason} maintenance`,
                scheduled_start: startDateTime,
                scheduled_end: endDateTime,
                technician: 'system@university.edu', // System-initiated maintenance (no auth)
                notify_users: !schedule.suppressAlerts
              })
              
              toast.success('Maintenance scheduled successfully')
              setShowMaintenanceDialog(false)
            } catch (error) {
              // Error is already handled by the hook with toast
            }
          }}
        />
      )}

      {showNoteDialog && (
        <AddNoteDialog
          machineId={info.machine_id}
          onClose={() => setShowNoteDialog(false)}
          onAddNote={(note: MachineNote) => {
            setShowNoteDialog(false)
          }}
        />
      )}

      {showTagDialog && (
        <TagManagementDialog
          machineId={info.machine_id}
          currentTags={info.tags || []}
          onClose={() => setShowTagDialog(false)}
          onUpdateTags={(tags: string[]) => {
            setShowTagDialog(false)
          }}
        />
      )}

      {showAlertDialog && (
        <AlertDetailsDialog
          alert={alertDialogData}
          onClose={() => setShowAlertDialog(false)}
          onAcknowledge={(alertIds: string[]) => {
            setShowAlertDialog(false)
          }}
        />
      )}
    </div>
  )
}