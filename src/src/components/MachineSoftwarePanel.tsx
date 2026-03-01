import React, { useState, useEffect } from 'react'
import { Package, Activity, Search, TrendingUp, TrendingDown, Cpu, MemoryStick, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'

interface Application {
  name: string
  version: string
  publisher: string
  install_date?: string
  install_location?: string
  size_mb?: number
}

interface Process {
  name: string
  pid: number
  cpu_percent: number
  memory_percent: number
  memory_mb: number
  status: string
  username?: string
}

interface MachineSoftwarePanelProps {
  machineId: string
}

export function MachineSoftwarePanel({ machineId }: MachineSoftwarePanelProps) {
  const [data, setData] = useState<{
    installed_applications: Application[]
    running_processes: Process[]
    total_applications: number
    total_processes: number
    timestamp: string | null
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'applications' | 'processes'>('applications')
  const [sortBy, setSortBy] = useState<'name' | 'cpu' | 'memory'>('name')

  useEffect(() => {
    loadSoftwareData()
  }, [machineId])

  const loadSoftwareData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`http://localhost:8001/api/machines/${machineId}/software`)
      const result = await response.json()
      setData(result)
    } catch (error) {
      console.error('Failed to load software data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-purple-600" />
            Software & Processes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-purple-600" />
            Software & Processes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No software data available
          </div>
        </CardContent>
      </Card>
    )
  }

  // Filter and sort applications
  const filteredApplications = data.installed_applications.filter(app =>
    app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.publisher?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Filter and sort processes
  const filteredProcesses = data.running_processes
    .filter(proc =>
      proc.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'cpu') return b.cpu_percent - a.cpu_percent
      if (sortBy === 'memory') return b.memory_percent - a.memory_percent
      return a.name.localeCompare(b.name)
    })

  // Top resource consumers
  const topCpuProcesses = [...data.running_processes]
    .sort((a, b) => b.cpu_percent - a.cpu_percent)
    .slice(0, 3)
  
  const topMemoryProcesses = [...data.running_processes]
    .sort((a, b) => b.memory_percent - a.memory_percent)
    .slice(0, 3)

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Applications</p>
                <p className="text-2xl font-bold">{data.total_applications}</p>
              </div>
              <Package className="h-8 w-8 text-purple-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Processes</p>
                <p className="text-2xl font-bold">{data.total_processes}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Top CPU</p>
                <p className="text-2xl font-bold">
                  {topCpuProcesses[0]?.cpu_percent.toFixed(1)}%
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {topCpuProcesses[0]?.name}
                </p>
              </div>
              <Cpu className="h-8 w-8 text-orange-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Top Memory</p>
                <p className="text-2xl font-bold">
                  {topMemoryProcesses[0]?.memory_percent.toFixed(1)}%
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {topMemoryProcesses[0]?.name}
                </p>
              </div>
              <MemoryStick className="h-8 w-8 text-green-600 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-purple-600" />
            Software & Processes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Tabs */}
          <div className="flex gap-2 mb-4 border-b">
            <button
              onClick={() => setActiveTab('applications')}
              className={`px-4 py-2 transition-colors ${
                activeTab === 'applications'
                  ? 'border-b-2 border-purple-600 text-purple-600 font-medium'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Installed Applications ({data.total_applications})
            </button>
            <button
              onClick={() => setActiveTab('processes')}
              className={`px-4 py-2 transition-colors ${
                activeTab === 'processes'
                  ? 'border-b-2 border-blue-600 text-blue-600 font-medium'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Running Processes ({data.total_processes})
            </button>
          </div>

          {/* Search */}
          <div className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${activeTab}...`}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            {activeTab === 'processes' && (
              <div className="flex gap-2">
                <Button
                  variant={sortBy === 'name' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortBy('name')}
                >
                  Name
                </Button>
                <Button
                  variant={sortBy === 'cpu' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortBy('cpu')}
                >
                  CPU
                </Button>
                <Button
                  variant={sortBy === 'memory' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortBy('memory')}
                >
                  Memory
                </Button>
              </div>
            )}
          </div>

          {/* Applications List */}
          {activeTab === 'applications' && (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredApplications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No applications found
                </div>
              ) : (
                filteredApplications.map((app, index) => (
                  <div
                    key={index}
                    className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-purple-600" />
                          <span className="font-medium">{app.name}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap gap-3 text-sm text-muted-foreground">
                          {app.version && (
                            <span>Version: {app.version}</span>
                          )}
                          {app.publisher && (
                            <span>Publisher: {app.publisher}</span>
                          )}
                          {app.install_date && (
                            <span>Installed: {new Date(app.install_date).toLocaleDateString()}</span>
                          )}
                          {app.size_mb && (
                            <span>Size: {app.size_mb.toFixed(0)} MB</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Processes List */}
          {activeTab === 'processes' && (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredProcesses.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No processes found
                </div>
              ) : (
                filteredProcesses.map((proc, index) => (
                  <div
                    key={index}
                    className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Activity className="h-4 w-4 text-blue-600" />
                          <span className="font-medium">{proc.name}</span>
                          <Badge variant="outline" className="text-xs">
                            PID: {proc.pid}
                          </Badge>
                          {proc.status && (
                            <Badge
                              variant={proc.status === 'running' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {proc.status}
                            </Badge>
                          )}
                        </div>
                        <div className="mt-2 flex gap-4">
                          <div className="flex items-center gap-2">
                            <Cpu className={`h-4 w-4 ${
                              proc.cpu_percent > 50 ? 'text-red-600' :
                              proc.cpu_percent > 20 ? 'text-orange-600' :
                              'text-green-600'
                            }`} />
                            <span className="text-sm">
                              CPU: {proc.cpu_percent.toFixed(1)}%
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MemoryStick className={`h-4 w-4 ${
                              proc.memory_percent > 50 ? 'text-red-600' :
                              proc.memory_percent > 20 ? 'text-orange-600' :
                              'text-green-600'
                            }`} />
                            <span className="text-sm">
                              Memory: {proc.memory_percent.toFixed(1)}% ({proc.memory_mb.toFixed(0)} MB)
                            </span>
                          </div>
                          {proc.username && (
                            <span className="text-sm text-muted-foreground">
                              User: {proc.username}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Last Updated */}
          {data.timestamp && (
            <div className="mt-4 text-xs text-muted-foreground text-center">
              Last updated: {new Date(data.timestamp).toLocaleString()}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}