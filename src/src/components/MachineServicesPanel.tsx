import React, { useState, useEffect } from 'react'
import { Settings, Play, Square, Search, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'

interface Service {
  name: string
  display_name: string
  status: string
  startup_type: string
  description?: string
  can_stop?: boolean
  can_pause?: boolean
}

interface MachineServicesPanelProps {
  machineId: string
}

export function MachineServicesPanel({ machineId }: MachineServicesPanelProps) {
  const [data, setData] = useState<{
    services: Service[]
    running_count: number
    stopped_count: number
    total_count: number
    timestamp: string | null
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'running' | 'stopped'>('all')

  useEffect(() => {
    loadServicesData()
  }, [machineId, filterStatus])

  const loadServicesData = async () => {
    try {
      setLoading(true)
      const url = filterStatus === 'all' 
        ? `http://localhost:8001/api/machines/${machineId}/services`
        : `http://localhost:8001/api/machines/${machineId}/services?status=${filterStatus}`
      
      const response = await fetch(url)
      const result = await response.json()
      setData(result)
    } catch (error) {
      console.error('Failed to load services data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-indigo-600" />
            Windows Services
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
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
            <Settings className="h-5 w-5 text-indigo-600" />
            Windows Services
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No services data available
          </div>
        </CardContent>
      </Card>
    )
  }

  // Filter services by search query
  const filteredServices = data.services.filter(service =>
    service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.display_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getStatusIcon = (status: string) => {
    const normalizedStatus = status.toLowerCase()
    if (normalizedStatus === 'running') {
      return <CheckCircle className="h-4 w-4 text-green-600" />
    }
    return <Square className="h-4 w-4 text-gray-400" />
  }

  const getStatusColor = (status: string) => {
    const normalizedStatus = status.toLowerCase()
    if (normalizedStatus === 'running') return 'bg-green-100 text-green-800 border-green-300'
    if (normalizedStatus === 'stopped') return 'bg-gray-100 text-gray-800 border-gray-300'
    if (normalizedStatus === 'paused') return 'bg-yellow-100 text-yellow-800 border-yellow-300'
    return 'bg-gray-100 text-gray-800 border-gray-300'
  }

  const getStartupTypeColor = (type: string) => {
    const normalizedType = type.toLowerCase()
    if (normalizedType === 'automatic') return 'bg-blue-100 text-blue-800'
    if (normalizedType === 'manual') return 'bg-purple-100 text-purple-800'
    if (normalizedType === 'disabled') return 'bg-red-100 text-red-800'
    return 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Services</p>
                <p className="text-2xl font-bold">{data.total_count}</p>
              </div>
              <Settings className="h-8 w-8 text-indigo-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Running</p>
                <p className="text-2xl font-bold text-green-600">{data.running_count}</p>
              </div>
              <Play className="h-8 w-8 text-green-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Stopped</p>
                <p className="text-2xl font-bold text-gray-600">{data.stopped_count}</p>
              </div>
              <Square className="h-8 w-8 text-gray-600 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Panel */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-indigo-600" />
              Services List
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={loadServicesData}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search services..."
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterStatus === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('all')}
              >
                All
              </Button>
              <Button
                variant={filterStatus === 'running' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('running')}
                className="gap-2"
              >
                <Play className="h-3 w-3" />
                Running
              </Button>
              <Button
                variant={filterStatus === 'stopped' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('stopped')}
                className="gap-2"
              >
                <Square className="h-3 w-3" />
                Stopped
              </Button>
            </div>
          </div>

          {/* Services List */}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredServices.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No services found
              </div>
            ) : (
              filteredServices.map((service, index) => (
                <div
                  key={index}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getStatusIcon(service.status)}
                        <span className="font-medium">{service.display_name}</span>
                        <Badge className={`text-xs ${getStatusColor(service.status)}`}>
                          {service.status}
                        </Badge>
                        <Badge className={`text-xs ${getStartupTypeColor(service.startup_type)}`}>
                          {service.startup_type}
                        </Badge>
                      </div>
                      
                      <div className="text-sm text-muted-foreground mb-2">
                        Service Name: <code className="bg-gray-100 px-1 py-0.5 rounded">{service.name}</code>
                      </div>
                      
                      {service.description && (
                        <p className="text-sm text-muted-foreground">
                          {service.description}
                        </p>
                      )}

                      <div className="mt-2 flex gap-3 text-xs text-muted-foreground">
                        {service.can_stop && (
                          <span className="flex items-center gap-1">
                            <CheckCircle className="h-3 w-3 text-green-600" />
                            Can Stop
                          </span>
                        )}
                        {service.can_pause && (
                          <span className="flex items-center gap-1">
                            <CheckCircle className="h-3 w-3 text-blue-600" />
                            Can Pause
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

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