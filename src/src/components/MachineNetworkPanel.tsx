import React, { useState, useEffect } from 'react'
import { Wifi, Globe, TrendingUp, TrendingDown, Activity, RefreshCw, CheckCircle, XCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'

interface NetworkInterface {
  name: string
  description?: string
  ip_address?: string
  mac_address?: string
  status: string
  speed_mbps?: number
  is_primary?: boolean
}

interface MachineNetworkPanelProps {
  machineId: string
}

export function MachineNetworkPanel({ machineId }: MachineNetworkPanelProps) {
  const [data, setData] = useState<{
    network_interfaces: NetworkInterface[]
    current_usage: {
      upload_mbps: number
      download_mbps: number
      total_mbps: number
    }
    bytes_sent: number
    bytes_received: number
    internet_accessible: boolean
    primary_ip?: string
    primary_mac?: string
    timestamp: string | null
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadNetworkData()
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadNetworkData, 30000)
    return () => clearInterval(interval)
  }, [machineId])

  const loadNetworkData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`http://localhost:8001/api/machines/${machineId}/network`)
      const result = await response.json()
      setData(result)
    } catch (error) {
      console.error('Failed to load network data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wifi className="h-5 w-5 text-cyan-600" />
            Network Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600"></div>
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
            <Wifi className="h-5 w-5 text-cyan-600" />
            Network Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No network data available
          </div>
        </CardContent>
      </Card>
    )
  }

  const getStatusColor = (status: string) => {
    const normalized = status.toLowerCase()
    if (normalized === 'up' || normalized === 'active' || normalized === 'connected') {
      return 'bg-green-100 text-green-800 border-green-300'
    }
    if (normalized === 'down' || normalized === 'inactive' || normalized === 'disconnected') {
      return 'bg-red-100 text-red-800 border-red-300'
    }
    return 'bg-gray-100 text-gray-800 border-gray-300'
  }

  return (
    <div className="space-y-4">
      {/* Internet Status Banner */}
      <Card className={data.internet_accessible ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'}>
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            {data.internet_accessible ? (
              <>
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium text-green-900">Internet Connected</p>
                  <p className="text-sm text-green-700">Machine has internet access</p>
                </div>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-red-600" />
                <div>
                  <p className="font-medium text-red-900">No Internet Access</p>
                  <p className="text-sm text-red-700">Machine cannot reach the internet</p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Current Usage Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Usage</p>
                <p className="text-2xl font-bold">{data.current_usage.total_mbps.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">Mbps</p>
              </div>
              <Activity className="h-8 w-8 text-cyan-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Upload</p>
                <p className="text-2xl font-bold text-blue-600">
                  {data.current_usage.upload_mbps.toFixed(1)}
                </p>
                <p className="text-xs text-muted-foreground">Mbps</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Download</p>
                <p className="text-2xl font-bold text-green-600">
                  {data.current_usage.download_mbps.toFixed(1)}
                </p>
                <p className="text-xs text-muted-foreground">Mbps</p>
              </div>
              <TrendingDown className="h-8 w-8 text-green-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Interfaces</p>
                <p className="text-2xl font-bold">{data.network_interfaces.length}</p>
              </div>
              <Wifi className="h-8 w-8 text-purple-600 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Transfer Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Sent</p>
                <p className="text-xl font-bold">{formatBytes(data.bytes_sent)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Received</p>
                <p className="text-xl font-bold">{formatBytes(data.bytes_received)}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-green-600 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Network Interfaces */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Wifi className="h-5 w-5 text-cyan-600" />
              Network Interfaces
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={loadNetworkData}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.network_interfaces.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No network interfaces found
              </div>
            ) : (
              data.network_interfaces.map((iface, index) => (
                <div
                  key={index}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Wifi className="h-5 w-5 text-cyan-600" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{iface.name}</span>
                          {iface.is_primary && (
                            <Badge className="text-xs bg-cyan-100 text-cyan-800">
                              Primary
                            </Badge>
                          )}
                          <Badge className={`text-xs ${getStatusColor(iface.status)}`}>
                            {iface.status}
                          </Badge>
                        </div>
                        {iface.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {iface.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    {iface.ip_address && (
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-blue-600" />
                        <div>
                          <p className="text-xs text-muted-foreground">IP Address</p>
                          <p className="text-sm font-mono">{iface.ip_address}</p>
                        </div>
                      </div>
                    )}

                    {iface.mac_address && (
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-purple-600" />
                        <div>
                          <p className="text-xs text-muted-foreground">MAC Address</p>
                          <p className="text-sm font-mono">{iface.mac_address}</p>
                        </div>
                      </div>
                    )}

                    {iface.speed_mbps && (
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <div>
                          <p className="text-xs text-muted-foreground">Speed</p>
                          <p className="text-sm">{iface.speed_mbps} Mbps</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Primary Connection Info */}
          {(data.primary_ip || data.primary_mac) && (
            <div className="mt-4 p-3 bg-cyan-50 border border-cyan-200 rounded-lg">
              <p className="text-sm font-medium text-cyan-900 mb-2">Primary Connection</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                {data.primary_ip && (
                  <div>
                    <span className="text-cyan-700">IP: </span>
                    <code className="bg-white px-2 py-1 rounded">{data.primary_ip}</code>
                  </div>
                )}
                {data.primary_mac && (
                  <div>
                    <span className="text-cyan-700">MAC: </span>
                    <code className="bg-white px-2 py-1 rounded">{data.primary_mac}</code>
                  </div>
                )}
              </div>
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