import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { HeartbeatMetrics } from '../types/monitor-schema'
import { generateHistoricalData } from '../lib/mock-data'

interface PerformanceTabProps {
  metrics: HeartbeatMetrics
  machineId: string
}

export function PerformanceTab({ metrics, machineId }: PerformanceTabProps) {
  const { resources } = metrics
  const historicalData = generateHistoricalData(24)

  return (
    <div className="space-y-4">
      {/* CPU Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle>CPU Usage Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="cpu" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Memory Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Memory Usage Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="memory" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Network Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Network Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="network" stroke="#f59e0b" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Current Resource Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Current CPU</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{resources.cpu_usage_percent.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Temperature: {resources.cpu_temp_celsius || 'N/A'}°C</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Current Memory</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{resources.memory_usage_percent.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              System memory
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Network Throughput</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{resources.network_throughput_mbps.toFixed(2)} Mbps</div>
            <p className="text-xs text-muted-foreground">Current throughput</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}