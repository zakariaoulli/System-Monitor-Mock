import {
  MonitorData,
  HeartbeatMetrics,
} from "../types/monitor-schema";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Server,
  Users,
  Calendar,
  Filter,
  Cpu,
  HardDrive,
} from "lucide-react";
import { CountUp } from "./ui/count-up";
import { useState, useMemo, useEffect } from "react";
import {
  HEALTH_COLORS,
  INFO_COLORS,
  HEALTH_COLORS as HC
} from "../lib/constants";

type ViewMode = 'all' | 'healthy' | 'warning' | 'critical' | 'active'
type TimeWindow = 'now' | 'today' | 'week' | 'month'

interface OverviewStatsProps {
  machines: MonitorData<HeartbeatMetrics>[];
  onFilterChange?: (filter: { type: 'health' | 'status' | 'resource', value: string }) => void;
}

export function OverviewStats({
  machines,
  onFilterChange
}: OverviewStatsProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('all')
  const [timeWindow, setTimeWindow] = useState<TimeWindow>('now')
  const [historicalAverages, setHistoricalAverages] = useState<any>(null)
  const [isLoadingHistorical, setIsLoadingHistorical] = useState(false)

  // Filter machines based on view mode - REAL-TIME
  const filteredMachines = useMemo(() => {
    switch (viewMode) {
      case 'healthy':
        return machines.filter(m => m.health?.status === 'healthy')
      case 'warning':
        return machines.filter(m => m.health?.status === 'warning')
      case 'critical':
        return machines.filter(m => m.health?.status === 'critical')
      case 'active':
        return machines.filter(m => m.metrics?.user_activity?.current_username)
      case 'all':
      default:
        return machines
    }
  }, [machines, viewMode])

  // Fetch historical averages when time window changes
  useEffect(() => {
    if (timeWindow === 'now') {
      setHistoricalAverages(null)
      return
    }

    setIsLoadingHistorical(true)

    // Mock data generation (replace with real API call)
    setTimeout(() => {
      const currentAvgCpu = filteredMachines.reduce((sum, m) => sum + m.metrics.resources.cpu_usage_percent, 0) / filteredMachines.length
      const currentAvgMemory = filteredMachines.reduce((sum, m) => sum + m.metrics.resources.memory_usage_percent, 0) / filteredMachines.length
      const currentAvgDisk = filteredMachines.reduce((sum, m) => sum + m.metrics.resources.disk_usage_percent, 0) / filteredMachines.length

      // Simulate historical averages being lower than current
      const variation = timeWindow === 'today' ? 0.95 : timeWindow === 'week' ? 0.88 : 0.82
      
      setHistoricalAverages({
        cpu_average: currentAvgCpu * variation,
        memory_average: currentAvgMemory * variation,
        disk_average: currentAvgDisk * variation
      })
      setIsLoadingHistorical(false)
    }, 400)

    // Real API call would be:
    // const period = timeWindow === 'today' ? 'daily' : timeWindow === 'week' ? 'weekly' : 'monthly'
    // fetch(`/api/v1/analytics/fleet/averages?period=${period}`)
    //   .then(res => res.json())
    //   .then(data => {
    //     setHistoricalAverages(data)
    //     setIsLoadingHistorical(false)
    //   })
  }, [timeWindow, filteredMachines])

  // Calculate real-time stats from filtered machines
  const totalMachines = filteredMachines.length;
  const healthyMachines = filteredMachines.filter((m) => m.health?.status === "healthy").length;
  const warningMachines = filteredMachines.filter((m) => m.health?.status === "warning").length;
  const criticalMachines = filteredMachines.filter((m) => m.health?.status === "critical").length;

  const avgHealth = totalMachines > 0
    ? filteredMachines.reduce((sum, m) => sum + (m.health?.score || 0), 0) / totalMachines
    : 0;

  const machinesWithUsers = filteredMachines.filter((m) => m.metrics?.user_activity?.current_username).length;

  // Use historical averages for CPU/Memory/Disk when available
  const avgCpuUsage = historicalAverages 
    ? historicalAverages.cpu_average
    : totalMachines > 0
      ? filteredMachines.reduce((sum, m) => sum + (m.metrics?.resources?.cpu_usage_percent || 0), 0) / totalMachines
      : 0;

  const avgMemoryUsage = historicalAverages
    ? historicalAverages.memory_average
    : totalMachines > 0
      ? filteredMachines.reduce((sum, m) => sum + (m.metrics?.resources?.memory_usage_percent || 0), 0) / totalMachines
      : 0;

  const avgDiskUsage = historicalAverages
    ? historicalAverages.disk_average
    : totalMachines > 0
      ? filteredMachines.reduce((sum, m) => sum + (m.metrics?.resources?.disk_usage_percent || 0), 0) / totalMachines
      : 0;

  const stats = [
    {
      title: "Total Machines",
      value: totalMachines,
      icon: Server,
      iconColor: "text-gray-600",
      bgColor: "bg-gray-100",
      trend: null,
    },
    {
      title: "Healthy",
      value: healthyMachines,
      percentage:
        totalMachines > 0
          ? ((healthyMachines / totalMachines) * 100).toFixed(
              1,
            ) + "%"
          : "0%",
      icon: CheckCircle2,
      iconColor: "text-green-600",
      bgColor: "bg-green-100",
      valueColor: "text-green-600",
    },
    {
      title: "Warning",
      value: warningMachines,
      percentage:
        totalMachines > 0
          ? ((warningMachines / totalMachines) * 100).toFixed(
              1,
            ) + "%"
          : "0%",
      icon: AlertCircle,
      iconColor: "text-yellow-600",
      bgColor: "bg-yellow-100",
      valueColor: "text-yellow-600",
    },
    {
      title: "Critical",
      value: criticalMachines,
      percentage:
        totalMachines > 0
          ? ((criticalMachines / totalMachines) * 100).toFixed(
              1,
            ) + "%"
          : "0%",
      icon: AlertCircle,
      iconColor: "text-red-600",
      bgColor: "bg-red-100",
      valueColor: "text-red-600",
    },
    {
      title: "Avg Health Score",
      value: avgHealth.toFixed(0),
      subValue: "/ 100",
      icon: Activity,
      iconColor: "text-blue-600",
      bgColor: "bg-blue-100",
      valueColor: "text-blue-600",
    },
    {
      title: "Active Users",
      value: machinesWithUsers,
      percentage:
        totalMachines > 0
          ? ((machinesWithUsers / totalMachines) * 100).toFixed(
              1,
            ) + "%"
          : "0%",
      icon: Users,
      iconColor: "text-indigo-600",
      bgColor: "bg-indigo-100",
      valueColor: "text-indigo-600",
    },
    {
      title: "Avg CPU Usage",
      value: avgCpuUsage.toFixed(0),
      subValue: "%",
      icon: Cpu,
      iconColor: "text-gray-600",
      bgColor: "bg-gray-100",
      valueColor: "text-gray-600",
    },
    {
      title: "Avg Memory Usage",
      value: avgMemoryUsage.toFixed(0),
      subValue: "%",
      icon: HardDrive,
      iconColor: "text-gray-600",
      bgColor: "bg-gray-100",
      valueColor: "text-gray-600",
    },
    {
      title: "Avg Disk Usage",
      value: avgDiskUsage.toFixed(0),
      subValue: "%",
      icon: HardDrive,
      iconColor: "text-gray-600",
      bgColor: "bg-gray-100",
      valueColor: "text-gray-600",
    },
  ];

  const viewModeLabels = {
    all: 'All Machines',
    healthy: 'Healthy Machines',
    warning: 'Warning Machines',
    critical: 'Critical Machines',
    active: 'Active Machines'
  }

  const timeWindowLabels = {
    now: 'Current Snapshot',
    today: 'Today Average',
    week: 'Weekly Average',
    month: 'Monthly Average'
  }

  return (
    <div className="space-y-4 mb-6">
      {/* View Mode Selector */}
      <div className="flex items-center justify-between bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-500" />
          <span className="font-medium text-gray-700">Fleet Overview:</span>
          <span className="text-sm text-gray-500">{viewModeLabels[viewMode]}</span>
        </div>
        
        <div className="flex gap-2">
          {(['all', 'healthy', 'warning', 'critical', 'active'] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => {
                setViewMode(mode);
                if (onFilterChange) {
                  onFilterChange({ type: 'status', value: mode });
                }
              }}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                viewMode === mode
                  ? 'bg-indigo-600 text-white shadow-md scale-105'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {mode === 'all' ? 'All' : mode === 'healthy' ? 'Healthy' : mode === 'warning' ? 'Warning' : mode === 'critical' ? 'Critical' : 'Active'}
            </button>
          ))}
        </div>
      </div>

      {/* Time Window Selector for Resource Averages */}
      <div className="flex items-center justify-between bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg border border-purple-200 shadow-sm">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-purple-600" />
          <span className="font-medium text-gray-700">Resource Averages:</span>
          <span className="text-sm text-gray-600">{timeWindowLabels[timeWindow]}</span>
          {timeWindow !== 'now' && (
            <span className="text-xs text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full font-medium">
              Historical Data
            </span>
          )}
          {isLoadingHistorical && (
            <span className="text-xs text-gray-500 animate-pulse">Loading...</span>
          )}
        </div>
        
        <div className="flex gap-2">
          {(['now', 'today', 'week', 'month'] as TimeWindow[]).map((window) => (
            <button
              key={window}
              onClick={() => setTimeWindow(window)}
              disabled={isLoadingHistorical}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                timeWindow === window
                  ? 'bg-purple-600 text-white shadow-md scale-105'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              } ${isLoadingHistorical ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {window === 'now' ? 'Now' : window === 'today' ? 'Today' : window === 'week' ? 'Week' : 'Month'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 2xl:grid-cols-9 gap-4 transition-opacity duration-300 ${isLoadingHistorical ? 'opacity-50' : 'opacity-100'}`}>
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const staggerClass = `stagger-${(index % 6) + 1}`;
          
          // Determine click handler based on stat type
          const handleCardClick = () => {
            if (!onFilterChange) return;
            
            // Fleet overview filters (Healthy, Warning, Critical are HEALTH STATUS)
            if (stat.title === "Healthy") {
              setViewMode('healthy');
              onFilterChange({ type: 'health', value: 'healthy' });
            } else if (stat.title === "Warning") {
              setViewMode('warning');
              onFilterChange({ type: 'health', value: 'warning' });
            } else if (stat.title === "Critical") {
              setViewMode('critical');
              onFilterChange({ type: 'health', value: 'critical' });
            } else if (stat.title === "Active Users") {
              setViewMode('active');
              onFilterChange({ type: 'status', value: 'in-use' });
            }
            // Resource averages filters (CPU, Memory, Disk)
            else if (stat.title === "Avg CPU Usage") {
              onFilterChange({ type: 'resource', value: 'cpu' });
            } else if (stat.title === "Avg Memory Usage") {
              onFilterChange({ type: 'resource', value: 'memory' });
            } else if (stat.title === "Avg Disk Usage") {
              onFilterChange({ type: 'resource', value: 'disk' });
            }
          };
          
          // Determine if card is clickable
          const isClickable = stat.title !== "Total Machines" && stat.title !== "Avg Health Score";
          
          return (
            <Card
              key={index}
              onClick={isClickable ? handleCardClick : undefined}
              className={`transition-all duration-300 animate-card-entrance ${staggerClass} border-t-4 ${
                stat.title === "Healthy"
                  ? "border-t-green-500"
                  : stat.title === "Warning"
                    ? "border-t-yellow-500"
                    : stat.title === "Critical"
                      ? "border-t-red-500"
                      : stat.title === "Avg Health Score"
                        ? "border-t-blue-500"
                        : stat.title === "Active Users"
                          ? "border-t-indigo-500"
                          : "border-t-gray-300"
              } ${isClickable ? 'cursor-pointer hover:shadow-lg hover:scale-105 hover:border-t-8' : ''}`}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div
                  className={`h-10 w-10 rounded-lg ${stat.bgColor} flex items-center justify-center shadow-sm`}
                >
                  <Icon className={`h-5 w-5 ${stat.iconColor}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <div
                    className={`text-4xl font-bold ${stat.valueColor || ""}`}
                  >
                    {typeof stat.value === "string" ? (
                      <CountUp
                        end={parseFloat(stat.value)}
                        decimals={0}
                      />
                    ) : (
                      <CountUp end={stat.value} decimals={0} />
                    )}
                  </div>
                  {stat.subValue && (
                    <span className="text-lg text-muted-foreground font-medium">
                      {stat.subValue}
                    </span>
                  )}
                </div>
                {stat.percentage && (
                  <div className="flex items-center gap-1 mt-2">
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          stat.title === "Healthy"
                            ? "bg-green-500"
                            : stat.title === "Warning"
                              ? "bg-yellow-500"
                              : stat.title === "Critical"
                                ? "bg-red-500"
                                : "bg-indigo-500"
                        } transition-all duration-500`}
                        style={{ width: stat.percentage }}
                      />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground min-w-[3rem] text-right">
                      {stat.percentage}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}