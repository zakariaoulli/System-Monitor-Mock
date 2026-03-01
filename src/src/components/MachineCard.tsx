import { MonitorData, HeartbeatMetrics } from '../types/monitor-schema'
import { Card, CardContent } from './ui/card'
import { Badge } from './ui/badge'
import { Checkbox } from './ui/checkbox'
import { User, Clock, AlertTriangle, Copy, ArrowUp, ArrowDown } from 'lucide-react'
import { formatDuration, formatNetworkSpeed } from '../lib/utils'
import { HealthBadge } from './ui/health-badge'
import { ResourceProgressBarWithSparkline } from './ResourceProgressBarWithSparkline'
import { MachineContextMenu } from './MachineContextMenu'
import { toast } from 'sonner@2.0.3'
import { useState, memo } from 'react'
import { 
  getStatusDescription, 
  getHealthGradeDescription,
  handleKeyboardClick,
  KEYBOARD_SHORTCUTS
} from '../lib/accessibility'
import { 
  getStatusBadgeClasses, 
  getStatusDotClasses, 
  getStatusText,
  INFO_COLORS 
} from '../lib/constants'

interface MachineCardProps {
  machine: MonitorData<HeartbeatMetrics>
  onClick: () => void
  selected?: boolean
  onSelect?: (selected: boolean) => void
  inMaintenanceMode?: boolean
}

// Memoized component to prevent unnecessary re-renders
// Only re-renders when machine data, selected state, or callbacks change
export const MachineCard = memo(function MachineCard({ 
  machine, 
  onClick, 
  selected = false, 
  onSelect,
  inMaintenanceMode = false 
}: MachineCardProps) {
  const { machine: info, metrics, health } = machine
  const [isHovered, setIsHovered] = useState(false)

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation()
  }

  const handleCheckboxChange = (checked: boolean) => {
    onSelect?.(checked)
  }

  const handleCopyMachineId = (e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard.writeText(info.machine_id).then(() => {
      toast.success(`Copied ${info.machine_id}`)
    }).catch(() => {
      toast.error('Failed to copy')
    })
  }

  // Determine status
  const getStatus = () => {
    if (metrics?.status?.state === 'offline') return 'offline'
    if (health?.status === 'critical') return 'critical'
    if (health?.status === 'warning') return 'warning'
    return 'online'
  }

  const status = getStatus()
  const statusText = getStatusText(status)
  
  // ARIA label for screen readers
  const ariaLabel = `Machine ${info.machine_id}, ${statusText}, ${info.building} Room ${info.room}, CPU ${(metrics?.resources?.cpu_usage_percent || 0).toFixed(0)}%, RAM ${(metrics?.resources?.memory_usage_percent || 0).toFixed(0)}%, Disk ${(metrics?.resources?.disk_usage_percent || 0).toFixed(0)}%${metrics?.user_activity?.current_username ? `, User: ${metrics.user_activity.current_username}` : ', No active user'}${health?.performance_grade ? `, Health grade ${health.performance_grade}` : ''}`

  // Keyboard navigation handler
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === KEYBOARD_SHORTCUTS.ENTER || e.key === KEYBOARD_SHORTCUTS.SPACE) {
      e.preventDefault()
      onClick()
    }
    // Allow selection with 's' key when focused
    if (e.key === 's' || e.key === 'S') {
      e.preventDefault()
      onSelect?.(!selected)
    }
  }

  return (
    <MachineContextMenu machine={machine} onViewDetails={onClick}>
      <Card 
        className={`
          machine-card cursor-pointer group relative
          ${selected ? 'machine-card-selected' : ''}
          animate-fade-in
          w-full
        `}
        onClick={onClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        tabIndex={0}
        role="button"
        aria-label={ariaLabel}
        aria-pressed={selected}
        aria-describedby={`machine-${info.machine_id}-status`}
      >
        {/* Selection Checkbox - Shows on hover or when selected */}
        {onSelect && (
          <div 
            className={`
              absolute top-2 left-2 z-10 transition-opacity duration-200
              ${isHovered || selected ? 'opacity-100' : 'opacity-0'}
            `}
            onClick={handleCheckboxClick}
          >
            <Checkbox 
              checked={selected}
              onCheckedChange={handleCheckboxChange}
              className="bg-white shadow-sm border-2"
            />
          </div>
        )}

        {/* Copy Button - Shows on hover */}
        {isHovered && (
          <button
            className="absolute top-2 right-2 z-10 p-1.5 rounded-md bg-white shadow-md border border-gray-200 hover:bg-gray-50 transition-colors animate-fade-in"
            onClick={handleCopyMachineId}
            title="Copy Machine ID"
          >
            <Copy className="h-3.5 w-3.5 text-gray-600" />
          </button>
        )}
        
        <CardContent className="p-3 space-y-2.5">
          {/* === HEADER: STATUS DOT + MACHINE ID + STATUS BADGE + HEALTH GRADE === */}
          <div className="flex items-start justify-between gap-3">
            <div className={`flex-1 min-w-0 ${onSelect ? 'ml-7' : ''}`}>
              <div className="flex items-center gap-2 mb-1">
                {/* Status Dot with Pulse */}
                <div className={getStatusDotClasses(status)} />
                
                {/* Machine ID */}
                <h3 className="font-semibold text-sm group-hover:text-primary transition-smooth truncate">
                  {info.machine_id}
                </h3>
              </div>
              
              {/* Hostname */}
              <p className="text-xs text-muted-foreground font-mono truncate">
                {info.hostname}
              </p>
            </div>

            {/* Status Badge + Health Grade */}
            <div className="flex flex-col gap-1.5 items-end flex-shrink-0">
              <Badge 
                id={`machine-${info.machine_id}-status`}
                className={`\n                  ${getStatusBadgeClasses(status)}\n                  text-xs px-2 py-0.5 rounded-md border\n                  transition-smooth font-medium\n                  ${(status === 'critical') ? 'animate-critical-pulse' : ''}\n                `}
                aria-label={getStatusDescription(status)}
              >
                {statusText}
              </Badge>
              
              {health.performance_grade && (
                <HealthBadge 
                  grade={health.performance_grade} 
                  score={health.score}
                  variant="compact"
                  size="sm"
                />
              )}
            </div>
          </div>

          {/* === LOCATION === */}
          <div className="text-xs text-muted-foreground border-b border-gray-100 pb-2.5">
            <span className="font-medium">{info.building}</span>
            {' • '}
            <span>Room {info.room}</span>
          </div>

          {/* === RESOURCE METRICS === */}
          <div className="space-y-2.5">
            {/* CPU Usage */}
            <ResourceProgressBarWithSparkline
              label="CPU"
              value={metrics?.resources?.cpu_usage_percent || 0}
              type="cpu"
              showPercentage
              showSparkline
              height="md"
            />

            {/* Memory Usage */}
            <ResourceProgressBarWithSparkline
              label="RAM"
              value={metrics?.resources?.memory_usage_percent || 0}
              type="memory"
              showPercentage
              showSparkline
              height="md"
            />

            {/* Disk Usage */}
            <ResourceProgressBarWithSparkline
              label="Disk"
              value={metrics?.resources?.disk_usage_percent || 0}
              type="disk"
              showPercentage
              showSparkline
              height="md"
            />
          </div>

          {/* === NETWORK STATS === */}
          {metrics?.network && ((metrics.network.upload_mbps || 0) > 0 || (metrics.network.download_mbps || 0) > 0) && (
            <div className="flex items-center justify-between text-xs px-2 py-1.5 bg-blue-50/50 rounded-md border border-blue-100">
              <div className="flex items-center gap-1.5 text-blue-700">
                <ArrowUp className="h-3.5 w-3.5" />
                <span className="font-medium">{formatNetworkSpeed(metrics.network.upload_mbps || 0)}</span>
              </div>
              <div className="h-3 w-px bg-blue-200" />
              <div className="flex items-center gap-1.5 text-blue-700">
                <ArrowDown className="h-3.5 w-3.5" />
                <span className="font-medium">{formatNetworkSpeed(metrics.network.download_mbps || 0)}</span>
              </div>
            </div>
          )}

          {/* === USER SESSION & UPTIME === */}
          <div className="pt-2.5 border-t border-gray-100 space-y-1.5">
            {metrics?.user_activity?.current_username ? (
              <div className="flex items-center gap-2 text-xs">
                <User className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                <div className="flex-1 min-w-0 flex items-center gap-1.5">
                  <span className="font-semibold text-gray-900 truncate">
                    {metrics.user_activity.current_username}
                  </span>
                  {metrics.user_activity.login_location && (
                    <>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-muted-foreground truncate">
                        {metrics.user_activity.login_location}
                      </span>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <User className="h-3.5 w-3.5 flex-shrink-0" />
                <span>No active user</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5 flex-shrink-0" />
              <span>
                {metrics?.status?.state === 'active' ? 'Active' : 
                 metrics?.status?.state === 'idle' ? 'Idle' : 
                 'Offline'} {formatDuration(metrics?.system?.uptime_seconds || 0)}
              </span>
            </div>
          </div>

          {/* === WARNINGS (IF ANY) === */}
          {(health?.issues?.length || 0) > 0 && (
            <div className="pt-2.5 border-t border-gray-100">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-3.5 w-3.5 text-orange-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-muted-foreground truncate-2-lines leading-relaxed">
                  {health.issues[0]}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </MachineContextMenu>
  )
})