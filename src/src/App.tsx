import { useState, useEffect, useMemo, lazy, Suspense } from 'react'
import type { MonitorData, HeartbeatMetrics, SpecsMetrics, HardwareMetrics } from './types/monitor-schema'
import type { FilterState, AdvancedFilterState, SavedFilter, TimelineEvent } from './types/monitor-schema'

// Component imports
import { NavigationBar } from './components/NavigationBar'
import { OverviewStats } from './components/OverviewStats'
import { FilterControlsImproved } from './components/FilterControlsImproved'
import { AdvancedFiltersImproved } from './components/AdvancedFiltersImproved'
import { SavedFiltersManager } from './components/SavedFiltersManager'
import { FilterSidebar } from './components/FilterSidebar'
import { BulkActionsToolbar } from './components/BulkActionsToolbar'
import { MachineCard } from './components/MachineCard'
import { MachineCardSkeleton } from './components/MachineCardSkeleton'
import { MachineDetailFullScreen } from './components/MachineDetailFullScreen'
import { EmptyState } from './components/EmptyState'
import { Pagination } from './components/Pagination'
import { MaintenanceModeDialog } from './components/MaintenanceModeDialog'
import { Badge } from './components/ui/badge'
import { Button } from './components/ui/button'
import { Server } from 'lucide-react'

import { generateMockMachines } from './lib/mock-data'
import { generateTimelineEvents, generateHistoricalEvents } from './lib/timeline-utils'
import { useDebounce } from './hooks/useDebounce'
import { usePagination } from './hooks/use-pagination'
import { toast } from 'sonner@2.0.3'
import { getFleetAnalytics } from './services/api'

// Lazy load heavy components for better initial load performance
const SystemAnalytics = lazy(() => import('./components/SystemAnalytics').then(m => ({ default: m.SystemAnalytics })))
const TimelineView = lazy(() => import('./components/TimelineView').then(m => ({ default: m.TimelineView })))
const SettingsPanel = lazy(() => import('./components/SettingsPanel').then(m => ({ default: m.SettingsPanel })))

type ViewType = 'dashboard' | 'analytics' | 'timeline' | 'settings'

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard')
  const [machines, setMachines] = useState<MonitorData<HeartbeatMetrics>[]>([])
  const [specsMap, setSpecsMap] = useState<Map<string, SpecsMetrics>>(new Map())
  const [hardwareMap, setHardwareMap] = useState<Map<string, HardwareMetrics>>(new Map())
  const [selectedMachine, setSelectedMachine] = useState<string | null>(null)
  const [selectedMachines, setSelectedMachines] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true)

  // Filter states
  const [basicFilters, setBasicFilters] = useState<FilterState>({
    building: 'all',
    room: 'all',
    status: 'all',
    healthStatus: 'all',
    cpuAge: 'all',
    tag: 'all',
    group: 'all',
    user: 'all',
    search: ''
  })

  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilterState>({
    cpuUsageMin: 0,
    cpuUsageMax: 100,
    memoryUsageMin: 0,
    memoryUsageMax: 100,
    diskUsageMin: 0,
    diskUsageMax: 100,
    healthScoreMin: 0,
    cpuCoresMin: 0,
    ramGbMin: 0,
    storageGbMin: 0,
    cpuModel: 'all',
    osVersion: 'all',
    storageType: 'all',
    hardwareModel: 'all',
    // Recent Activity Filters
    lastHeartbeatWithinMin: 0,
    lastBootWithinHours: 0
  })

  const [activePreset, setActivePreset] = useState<string | null>(null)
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([])

  // Timeline events state
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([])
  const [previousMachines, setPreviousMachines] = useState<MonitorData<HeartbeatMetrics>[] | null>(null)

  // Bulk action dialogs
  const [showMaintenanceDialog, setShowMaintenanceDialog] = useState(false)

  // Initialize mock data
  useEffect(() => {
    const loadMachines = async () => {
      setIsLoading(true)
      try {
        // PERFORMANCE: Reduced to 100 machines for better Figma performance
        // Change back to 300 for production or when running outside Figma
        const mockData = generateMockMachines(100)
        setMachines(mockData.heartbeats)
        setSpecsMap(mockData.specs)
        setHardwareMap(mockData.hardware)
        
        // Generate initial historical events for timeline
        const historicalEvents = generateHistoricalEvents(mockData.heartbeats, 24)
        setTimelineEvents(historicalEvents)
        
        setIsLoading(false)
        setLastUpdated(new Date())
      } catch (error) {
        console.error('Failed to load machines:', error)
        toast.error('Failed to load machines')
        setIsLoading(false)
      }
    }

    loadMachines()
  }, [])

  // Track machine state changes and generate timeline events
  useEffect(() => {
    if (machines.length === 0) return

    // PERFORMANCE: Disabled automatic timeline generation to reduce overhead
    // In production, this should be handled by backend events
    
    // Generate new events based on machine state changes
    // const newEvents = generateTimelineEvents(machines, previousMachines)
    
    // if (newEvents.length > 0) {
    //   // Add new events to the timeline (keep last 500 events)
    //   setTimelineEvents(prev => {
    //     const combined = [...newEvents, ...prev]
    //     const sorted = combined.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    //     return sorted.slice(0, 500) // Keep only the most recent 500 events
    //   })
    // }

    // Update previous machines state for next comparison
    setPreviousMachines(machines)
  }, [machines])

  // Auto refresh
  useEffect(() => {
    if (!autoRefreshEnabled) return

    const interval = setInterval(async () => {
      try {
        // Only update metrics, not regenerate all machines
        setMachines(prev => prev.map(machine => ({
          ...machine,
          metrics: {
            ...machine.metrics,
            resources: {
              ...machine.metrics.resources,
              cpu_usage_percent: Math.max(0, Math.min(100, machine.metrics.resources.cpu_usage_percent + (Math.random() - 0.5) * 10)),
              memory_usage_percent: Math.max(0, Math.min(100, machine.metrics.resources.memory_usage_percent + (Math.random() - 0.5) * 5)),
              disk_usage_percent: Math.max(0, Math.min(100, machine.metrics.resources.disk_usage_percent + (Math.random() - 0.5) * 2)),
            }
          },
          timestamp: new Date()
        })))
        setLastUpdated(new Date())
      } catch (error) {
        console.error('Failed to refresh machines:', error)
        toast.error('Failed to refresh machines')
      }
    }, 30000) // Refresh every 30 seconds

    return () => clearInterval(interval)
  }, [autoRefreshEnabled])

  // Manual refresh
  const handleRefresh = async () => {
    setIsLoading(true)
    try {
      const mockData = generateMockMachines(300)
      setMachines(mockData.heartbeats)
      setSpecsMap(mockData.specs)
      setHardwareMap(mockData.hardware)
      setIsLoading(false)
      setLastUpdated(new Date())
      toast.success('Data refreshed successfully')
    } catch (error) {
      console.error('Failed to refresh machines:', error)
      toast.error('Failed to refresh machines')
      setIsLoading(false)
    }
  }

  // Extract unique values for filter options
  const filterOptions = useMemo(() => {
    const buildings = Array.from(new Set(machines.map(m => m.machine.building))).sort()
    const rooms = Array.from(new Set(
      machines
        .filter(m => basicFilters.building === 'all' || m.machine.building === basicFilters.building)
        .map(m => m.machine.room)
    )).sort()
    
    const tags = Array.from(new Set(machines.flatMap(m => m.machine.tags || []))).sort()
    const groups: string[] = [] // Would come from backend
    const users = Array.from(new Set(
      machines
        .map(m => m.metrics.user_activity.current_username)
        .filter(Boolean)
    )).sort() as string[]

    return { buildings, rooms, tags, groups, users }
  }, [machines, basicFilters.building])

  // Quick Filter Presets
  const handleApplyPreset = (presetId: string) => {
    setActivePreset(activePreset === presetId ? null : presetId)
  }

  const handleClearPreset = () => {
    setActivePreset(null)
  }

  // Clear all filters
  const handleClearAllFilters = () => {
    setBasicFilters({
      building: 'all',
      room: 'all',
      status: 'all',
      healthStatus: 'all',
      cpuAge: 'all',
      tag: 'all',
      group: 'all',
      user: 'all',
      search: ''
    })
    setAdvancedFilters({
      cpuUsageMin: 0,
      cpuUsageMax: 100,
      memoryUsageMin: 0,
      memoryUsageMax: 100,
      diskUsageMin: 0,
      diskUsageMax: 100,
      healthScoreMin: 0,
      cpuCoresMin: 0,
      ramGbMin: 0,
      storageGbMin: 0,
      cpuModel: 'all',
      osVersion: 'all',
      storageType: 'all',
      hardwareModel: 'all',
      // Recent Activity Filters
      lastHeartbeatWithinMin: 0,
      lastBootWithinHours: 0
    })
    setActivePreset(null)
  }

  // Count active filters
  const activeFiltersCount = useMemo(() => {
    let count = 0
    
    // Basic filters
    if (basicFilters.search) count++
    if (basicFilters.building !== 'all') count++
    if (basicFilters.room !== 'all') count++
    if (basicFilters.status !== 'all') count++
    if (basicFilters.healthStatus !== 'all') count++
    if (basicFilters.cpuAge !== 'all') count++
    if (basicFilters.tag !== 'all') count++
    if (basicFilters.group !== 'all') count++
    if (basicFilters.user !== 'all') count++
    
    // Advanced filters
    if (advancedFilters.cpuUsageMin > 0 || advancedFilters.cpuUsageMax < 100) count++
    if (advancedFilters.memoryUsageMin > 0 || advancedFilters.memoryUsageMax < 100) count++
    if (advancedFilters.diskUsageMin > 0 || advancedFilters.diskUsageMax < 100) count++
    if (advancedFilters.healthScoreMin > 0) count++
    if (advancedFilters.cpuCoresMin > 0) count++
    if (advancedFilters.ramGbMin > 0) count++
    if (advancedFilters.storageGbMin > 0) count++
    if (advancedFilters.cpuModel !== 'all') count++
    if (advancedFilters.osVersion !== 'all') count++
    if (advancedFilters.storageType !== 'all') count++
    if (advancedFilters.hardwareModel !== 'all') count++
    // Recent Activity Filters
    if (advancedFilters.lastHeartbeatWithinMin > 0) count++
    if (advancedFilters.lastBootWithinHours > 0) count++
    
    return count
  }, [basicFilters, advancedFilters])

  // Filter and sort machines
  const filteredMachines = useMemo(() => {
    let filtered = machines

    // Quick preset filters
    if (activePreset === 'high-cpu') {
      filtered = filtered.filter(m => m.metrics.resources.cpu_usage_percent > 80)
    } else if (activePreset === 'high-memory') {
      filtered = filtered.filter(m => m.metrics.resources.memory_usage_percent > 80)
    } else if (activePreset === 'high-disk') {
      filtered = filtered.filter(m => m.metrics.resources.disk_usage_percent > 80)
    } else if (activePreset === 'with-users') {
      filtered = filtered.filter(m => m.metrics.user_activity.current_username !== null)
    } else if (activePreset === 'idle') {
      filtered = filtered.filter(m => m.metrics.status.state === 'idle')
    } else if (activePreset === 'issues') {
      filtered = filtered.filter(m => m.health.status === 'warning' || m.health.status === 'critical')
    }

    // Search filter
    if (basicFilters.search) {
      const searchLower = basicFilters.search.toLowerCase()
      filtered = filtered.filter(m => 
        m.machine.hostname.toLowerCase().includes(searchLower) ||
        m.machine.machine_id.toLowerCase().includes(searchLower) ||
        m.machine.location.toLowerCase().includes(searchLower)
      )
    }

    // Building filter
    if (basicFilters.building !== 'all') {
      filtered = filtered.filter(m => m.machine.building === basicFilters.building)
    }

    // Room filter
    if (basicFilters.room !== 'all') {
      filtered = filtered.filter(m => m.machine.room === basicFilters.room)
    }

    // Status filter
    if (basicFilters.status !== 'all') {
      filtered = filtered.filter(m => m.metrics.status.state === basicFilters.status)
    }

    // Health Status filter
    if (basicFilters.healthStatus !== 'all') {
      filtered = filtered.filter(m => m.health.status === basicFilters.healthStatus)
    }

    // Tag filter
    if (basicFilters.tag !== 'all') {
      filtered = filtered.filter(m => m.machine.tags?.includes(basicFilters.tag))
    }

    // User filter
    if (basicFilters.user !== 'all') {
      filtered = filtered.filter(m => m.metrics.user_activity.current_username === basicFilters.user)
    }

    // Advanced filters - CPU usage
    filtered = filtered.filter(m =>
      m.metrics.resources.cpu_usage_percent >= advancedFilters.cpuUsageMin &&
      m.metrics.resources.cpu_usage_percent <= advancedFilters.cpuUsageMax
    )

    // Memory usage
    filtered = filtered.filter(m =>
      m.metrics.resources.memory_usage_percent >= advancedFilters.memoryUsageMin &&
      m.metrics.resources.memory_usage_percent <= advancedFilters.memoryUsageMax
    )

    // Disk usage
    filtered = filtered.filter(m =>
      m.metrics.resources.disk_usage_percent >= advancedFilters.diskUsageMin &&
      m.metrics.resources.disk_usage_percent <= advancedFilters.diskUsageMax
    )

    // Health score
    if (advancedFilters.healthScoreMin > 0) {
      filtered = filtered.filter(m => m.health.score >= advancedFilters.healthScoreMin)
    }

    // CPU cores
    if (advancedFilters.cpuCoresMin > 0) {
      filtered = filtered.filter(m => {
        const specs = specsMap.get(m.machine.machine_id)
        return specs && specs.static_hardware.cpu.cores >= advancedFilters.cpuCoresMin
      })
    }

    // RAM
    if (advancedFilters.ramGbMin > 0) {
      filtered = filtered.filter(m => {
        const specs = specsMap.get(m.machine.machine_id)
        return specs && specs.static_hardware.memory.total_gb >= advancedFilters.ramGbMin
      })
    }

    // CPU Model
    if (advancedFilters.cpuModel !== 'all') {
      filtered = filtered.filter(m => {
        const specs = specsMap.get(m.machine.machine_id)
        return specs && specs.static_hardware.cpu.name === advancedFilters.cpuModel
      })
    }

    // OS Version
    if (advancedFilters.osVersion !== 'all') {
      filtered = filtered.filter(m => {
        const specs = specsMap.get(m.machine.machine_id)
        return specs && specs.static_system.os.version === advancedFilters.osVersion
      })
    }

    // Storage Type
    if (advancedFilters.storageType !== 'all') {
      filtered = filtered.filter(m => {
        const specs = specsMap.get(m.machine.machine_id)
        return specs && specs.static_hardware.storage.some(s => s.media_type === advancedFilters.storageType)
      })
    }

    // Hardware Model (check full "manufacturer model" string)
    if (advancedFilters.hardwareModel !== 'all') {
      filtered = filtered.filter(m => {
        const specs = specsMap.get(m.machine.machine_id)
        if (!specs) return false
        const manufacturer = specs.static_system.hardware.manufacturer
        const model = specs.static_system.hardware.model
        const fullModel = manufacturer && model ? `${manufacturer} ${model}` : null
        return fullModel === advancedFilters.hardwareModel
      })
    }

    // Recent Activity Filters
    const now = new Date()

    // Last Heartbeat Within (Minutes)
    if (advancedFilters.lastHeartbeatWithinMin > 0) {
      filtered = filtered.filter(m => {
        const lastHeartbeat = new Date(m.metrics.system.last_heartbeat)
        const minutesAgo = (now.getTime() - lastHeartbeat.getTime()) / (1000 * 60)
        return minutesAgo <= advancedFilters.lastHeartbeatWithinMin
      })
    }

    // Last Boot Within (Hours)
    if (advancedFilters.lastBootWithinHours > 0) {
      filtered = filtered.filter(m => {
        const bootTime = new Date(m.metrics.system.boot_time)
        const hoursAgo = (now.getTime() - bootTime.getTime()) / (1000 * 60 * 60)
        return hoursAgo <= advancedFilters.lastBootWithinHours
      })
    }

    return filtered
  }, [machines, specsMap, basicFilters, advancedFilters, activePreset])

  // Critical alerts count
  const criticalAlertsCount = useMemo(() => {
    return machines.filter(m => m.health.status === 'critical').length
  }, [machines])

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['Machine ID', 'Hostname', 'Status', 'Building', 'Room', 'CPU %', 'Memory %', 'Disk %', 'Active User']
    const rows = filteredMachines.map(m => [
      m.machine.machine_id,
      m.machine.hostname,
      m.metrics.status.state,
      m.machine.building,
      m.machine.room,
      m.metrics.resources.cpu_usage_percent,
      m.metrics.resources.memory_usage_percent,
      m.metrics.resources.disk_usage_percent,
      m.metrics.user_activity.current_username || 'None'
    ])

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `machines-export-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  // Machine selection
  const handleSelectMachine = (machineId: string) => {
    const newSelection = new Set(selectedMachines)
    if (newSelection.has(machineId)) {
      newSelection.delete(machineId)
    } else {
      newSelection.add(machineId)
    }
    setSelectedMachines(newSelection)
  }

  const handleSelectAll = () => {
    if (selectedMachines.size === filteredMachines.length) {
      setSelectedMachines(new Set())
    } else {
      setSelectedMachines(new Set(filteredMachines.map(m => m.machine.machine_id)))
    }
  }

  const handleClearSelection = () => {
    setSelectedMachines(new Set())
  }

  // Individual bulk action handlers
  const handleExportSelected = () => {
    const selectedData = machines.filter(m => selectedMachines.has(m.machine.machine_id))
    
    const headers = ['Machine ID', 'Hostname', 'Status', 'Building', 'Room', 'CPU %', 'Memory %', 'Disk %', 'Active User']
    const rows = selectedData.map(m => [
      m.machine.machine_id,
      m.machine.hostname,
      m.metrics.status.state,
      m.machine.building,
      m.machine.room,
      m.metrics.resources.cpu_usage_percent,
      m.metrics.resources.memory_usage_percent,
      m.metrics.resources.disk_usage_percent,
      m.metrics.user_activity.current_username || 'None'
    ])

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `selected-machines-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    
    toast.success(`Exported ${selectedMachines.size} machines to CSV`)
  }

  const handleTagSelected = () => {
    toast.info('Bulk tag assignment coming soon', {
      description: `Will add tags to ${selectedMachines.size} selected machines`
    })
    // In real implementation, this would open a dialog to select tags
  }

  const handleGroupSelected = () => {
    toast.info('Bulk group assignment coming soon', {
      description: `Will add ${selectedMachines.size} machines to a group`
    })
    // In real implementation, this would open a dialog to select/create group
  }

  const handleMaintenanceMode = () => {
    setShowMaintenanceDialog(true)
  }

  const handleConfirmMaintenance = (config: any) => {
    toast.success(`Maintenance mode ${config.enabled ? 'enabled' : 'disabled'}`, {
      description: `Applied to ${selectedMachines.size} machines`
    })
    setShowMaintenanceDialog(false)
    setSelectedMachines(new Set())
  }

  // Bulk actions (old handler - deprecated)
  const handleBulkAction = (action: string) => {
    console.log(`Performing bulk action: ${action} on ${selectedMachines.size} machines`)
    toast.success(`${action} action queued for ${selectedMachines.size} machines`)
    // In a real app, this would call the backend API
    setSelectedMachines(new Set())
  }

  // Saved filters
  const handleSaveFilter = (name: string) => {
    const newFilter: SavedFilter = {
      id: `filter-${Date.now()}`,
      name,
      description: `${activeFiltersCount} active filters`,
      basicFilters,
      advancedFilters,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    setSavedFilters([...savedFilters, newFilter])
    toast.success(`Filter "${name}" saved`)
  }

  const handleLoadFilter = (filter: SavedFilter) => {
    setBasicFilters(filter.basicFilters)
    setAdvancedFilters(filter.advancedFilters)
    toast.success(`Filter "${filter.name}" loaded`)
  }

  const handleDeleteFilter = (filterId: string) => {
    setSavedFilters(savedFilters.filter(f => f.id !== filterId))
    toast.success('Filter deleted')
  }

  // Pagination
  const pagination = usePagination(filteredMachines, 50)
  
  // Reset pagination when filters change
  useEffect(() => {
    pagination.reset()
  }, [filteredMachines.length])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Maintenance Mode Dialog */}
      <MaintenanceModeDialog 
        open={showMaintenanceDialog}
        onOpenChange={setShowMaintenanceDialog}
        machineIds={Array.from(selectedMachines)}
        onConfirm={handleConfirmMaintenance}
      />

      {/* Machine Detail Full Screen - Overlay when a machine is selected */}
      {selectedMachine && (() => {
        const machine = machines.find(m => m.machine.machine_id === selectedMachine)
        
        if (!machine) return null
        
        return (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <MachineDetailFullScreen
              machine={machine}
              specs={specsMap.get(machine.machine.machine_id)}
              hardware={hardwareMap.get(machine.machine.machine_id)}
              onBack={() => setSelectedMachine(null)}
              recentEvents={timelineEvents}
            />
          </div>
        )
      })()}

      {/* Main Dashboard - Keep mounted, hide when machine detail is showing */}
      <div className={selectedMachine ? 'hidden' : 'block'}>
        {/* Navigation */}
        <NavigationBar
          currentView={currentView}
          onViewChange={setCurrentView}
          onRefresh={handleRefresh}
          onExportCSV={handleExportCSV}
          autoRefreshEnabled={autoRefreshEnabled}
          onToggleAutoRefresh={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
          lastUpdated={lastUpdated}
          criticalAlertsCount={criticalAlertsCount}
          isRefreshing={isLoading}  // ADD THIS
        />

        {/* Main Content */}
        <main className="max-w-[1800px] mx-auto px-6 py-4">
          {currentView === 'dashboard' && (
            <>
              {/* Overview Stats */}
              <OverviewStats 
                machines={machines}
                onFilterChange={(filter) => {
                  // Handle different filter types from OverviewStats cards
                  if (filter.type === 'health') {
                    // Filter by health status (healthy, warning, critical)
                    setBasicFilters(prev => ({
                      ...prev,
                      healthStatus: filter.value
                    }));
                    
                    if (filter.value === 'healthy') {
                      toast.success('Showing healthy machines');
                    } else if (filter.value === 'warning') {
                      toast.success('Showing machines with warnings');
                    } else if (filter.value === 'critical') {
                      toast.success('Showing critical machines');
                    }
                  } else if (filter.type === 'status') {
                    // Filter by machine status (online, idle, in-use, active users, etc.)
                    if (filter.value === 'in-use') {
                      setBasicFilters(prev => ({
                        ...prev,
                        status: 'in-use'
                      }));
                      toast.success('Showing machines with active users');
                    } else {
                      setBasicFilters(prev => ({
                        ...prev,
                        status: filter.value === 'all' ? 'all' : filter.value
                      }));
                    }
                  } else if (filter.type === 'resource') {
                    // Filter by resource usage (CPU, Memory, Disk - show high usage machines)
                    if (filter.value === 'cpu') {
                      setAdvancedFilters(prev => ({
                        ...prev,
                        cpuUsageMin: 50,
                        cpuUsageMax: 100
                      }));
                      toast.success('Showing machines with CPU usage ≥ 50%');
                    } else if (filter.value === 'memory') {
                      setAdvancedFilters(prev => ({
                        ...prev,
                        memoryUsageMin: 50,
                        memoryUsageMax: 100
                      }));
                      toast.success('Showing machines with memory usage ≥ 50%');
                    } else if (filter.value === 'disk') {
                      setAdvancedFilters(prev => ({
                        ...prev,
                        diskUsageMin: 50,
                        diskUsageMax: 100
                      }));
                      toast.success('Showing machines with disk usage ≥ 50%');
                    }
                  }
                  
                  // Scroll to machine list
                  setTimeout(() => {
                    document.getElementById('machine-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }, 100);
                }}
              />

              {/* Filter Controls */}
              <div className="mt-4 space-y-2.5">
                {/* Basic Filters */}
                <FilterControlsImproved
                  filters={basicFilters}
                  onFiltersChange={setBasicFilters}
                  buildings={filterOptions.buildings}
                  rooms={filterOptions.rooms}
                  tags={filterOptions.tags}
                  groups={filterOptions.groups}
                  users={filterOptions.users}
                />

                {/* Advanced Filters */}
                <AdvancedFiltersImproved
                  filters={advancedFilters}
                  onFiltersChange={setAdvancedFilters}
                  machineSpecs={specsMap}
                  machines={machines}
                  machineHardware={hardwareMap}
                />

                {/* Saved Filters */}
                <SavedFiltersManager
                  savedFilters={savedFilters}
                  onSaveFilter={handleSaveFilter}
                  onLoadFilter={handleLoadFilter}
                  onDeleteFilter={handleDeleteFilter}
                  activeFiltersCount={activeFiltersCount}
                />
              </div>

              {/* Filters and Grid */}
              <div className="mt-4 flex gap-4">
                {/* Filter Sidebar - Quick Presets */}
                <FilterSidebar
                  machines={machines}
                  activePreset={activePreset}
                  onApplyPreset={handleApplyPreset}
                  onClearAllFilters={handleClearAllFilters}
                  activeFiltersCount={activeFiltersCount}
                />

                {/* Machine Grid */}
                <div className="flex-1 min-w-0" id="machine-list">
                  {/* Results Counter Banner */}
                  {!isLoading && (
                    <div className="mb-3 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <Server className="h-5 w-5 text-indigo-600" />
                            <span className="text-lg font-semibold text-gray-900">
                              Showing {filteredMachines.length} of {machines.length} machines
                            </span>
                          </div>
                          {filteredMachines.length !== machines.length && (
                            <div className="flex items-center gap-2">
                              <div className="h-1 w-1 rounded-full bg-gray-400" />
                              <span className="text-sm text-gray-600">
                                {((filteredMachines.length / machines.length) * 100).toFixed(0)}% of total
                              </span>
                            </div>
                          )}
                        </div>
                        {activeFiltersCount > 0 && (
                          <div className="flex items-center gap-2">
                            <Badge className="bg-indigo-600 text-white hover:bg-indigo-700">
                              {activeFiltersCount} {activeFiltersCount === 1 ? 'filter' : 'filters'} active
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={handleClearAllFilters}
                              className="text-indigo-700 hover:text-indigo-900 hover:bg-indigo-100"
                            >
                              Clear All
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Bulk Actions Toolbar */}
                  {selectedMachines.size > 0 && (
                    <BulkActionsToolbar
                      selectedCount={selectedMachines.size}
                      onClearSelection={handleClearSelection}
                      onExportSelected={handleExportSelected}
                      onTagSelected={handleTagSelected}
                      onGroupSelected={handleGroupSelected}
                      onMaintenanceMode={handleMaintenanceMode}
                    />
                  )}

                  {/* Machine Cards Grid */}
                  {isLoading ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <MachineCardSkeleton key={i} />
                      ))}
                    </div>
                  ) : pagination.paginatedData.length === 0 ? (
                    <EmptyState
                      title="No machines found"
                      description="Try adjusting your filters or search query"
                      onReset={handleClearAllFilters}
                    />
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3">
                      {pagination.paginatedData.map(machine => (
                        <MachineCard
                          key={machine.machine.machine_id}
                          machine={machine}
                          selected={selectedMachines.has(machine.machine.machine_id)}
                          onSelect={() => handleSelectMachine(machine.machine.machine_id)}
                          onClick={() => setSelectedMachine(machine.machine.machine_id)}
                        />
                      ))}
                    </div>
                  )}

                  {/* Pagination */}
                  {pagination.totalPages > 1 && (
                    <Pagination
                      currentPage={pagination.currentPage}
                      totalPages={pagination.totalPages}
                      onPageChange={pagination.handlePageChange}
                      startIndex={pagination.startIndex}
                      endIndex={pagination.endIndex}
                      totalItems={pagination.totalItems}
                    />
                  )}
                </div>
              </div>
            </>
          )}

          {currentView === 'analytics' && (
            <Suspense fallback={<div>Loading...</div>}>
              <SystemAnalytics
                machines={machines}
                specsMap={specsMap}
                hardwareMap={hardwareMap}
              />
            </Suspense>
          )}

          {currentView === 'timeline' && (
            <Suspense fallback={<div>Loading...</div>}>
              <TimelineView events={timelineEvents} />
            </Suspense>
          )}

          {currentView === 'settings' && (
            <Suspense fallback={<div>Loading...</div>}>
              <SettingsPanel />
            </Suspense>
          )}
        </main>
      </div>
    </div>
  )
}

export default App