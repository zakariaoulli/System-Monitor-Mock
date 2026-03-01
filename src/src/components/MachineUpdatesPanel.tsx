import React, { useState, useEffect } from 'react'
import { Download, Clock, CheckCircle, AlertTriangle, RefreshCw, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'

interface Update {
  title: string
  kb_number?: string
  severity?: string
  size_mb?: number
  description?: string
  install_date?: string
}

interface UpdateHistory {
  title: string
  kb_number?: string
  install_date: string
  result: string
}

interface MachineUpdatesPanelProps {
  machineId: string
}

export function MachineUpdatesPanel({ machineId }: MachineUpdatesPanelProps) {
  const [data, setData] = useState<{
    pending_updates: Update[]
    update_history: UpdateHistory[]
    pending_count: number
    last_update_check: string | null
    last_update_install: string | null
    reboot_required: boolean
    timestamp: string | null
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending')

  useEffect(() => {
    loadUpdatesData()
  }, [machineId])

  const loadUpdatesData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`http://localhost:8001/api/machines/${machineId}/updates`)
      const result = await response.json()
      setData(result)
    } catch (error) {
      console.error('Failed to load updates data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-blue-600" />
            Windows Updates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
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
            <Download className="h-5 w-5 text-blue-600" />
            Windows Updates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No update data available
          </div>
        </CardContent>
      </Card>
    )
  }

  const getSeverityColor = (severity?: string) => {
    if (!severity) return 'bg-gray-100 text-gray-800'
    const normalized = severity.toLowerCase()
    if (normalized === 'critical') return 'bg-red-100 text-red-800 border-red-300'
    if (normalized === 'important') return 'bg-orange-100 text-orange-800 border-orange-300'
    if (normalized === 'moderate') return 'bg-yellow-100 text-yellow-800 border-yellow-300'
    if (normalized === 'low') return 'bg-blue-100 text-blue-800 border-blue-300'
    return 'bg-gray-100 text-gray-800'
  }

  const getResultColor = (result: string) => {
    const normalized = result.toLowerCase()
    if (normalized.includes('success') || normalized.includes('installed')) {
      return 'bg-green-100 text-green-800'
    }
    if (normalized.includes('fail') || normalized.includes('error')) {
      return 'bg-red-100 text-red-800'
    }
    return 'bg-gray-100 text-gray-800'
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never'
    try {
      return new Date(dateString).toLocaleString()
    } catch {
      return 'Unknown'
    }
  }

  return (
    <div className="space-y-4">
      {/* Status Banner */}
      {data.reboot_required && (
        <Card className="border-orange-300 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <div>
                <p className="font-medium text-orange-900">Reboot Required</p>
                <p className="text-sm text-orange-700">
                  A system restart is needed to complete updates
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Updates</p>
                <p className={`text-2xl font-bold ${
                  data.pending_count > 0 ? 'text-orange-600' : 'text-green-600'
                }`}>
                  {data.pending_count}
                </p>
              </div>
              <Download className={`h-8 w-8 opacity-50 ${
                data.pending_count > 0 ? 'text-orange-600' : 'text-green-600'
              }`} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Last Check</p>
                <p className="text-sm font-medium">
                  {data.last_update_check 
                    ? new Date(data.last_update_check).toLocaleDateString()
                    : 'Never'}
                </p>
              </div>
              <Clock className="h-8 w-8 text-blue-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Last Install</p>
                <p className="text-sm font-medium">
                  {data.last_update_install 
                    ? new Date(data.last_update_install).toLocaleDateString()
                    : 'Never'}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Panel */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5 text-blue-600" />
              Windows Updates
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={loadUpdatesData}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Tabs */}
          <div className="flex gap-2 mb-4 border-b">
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 transition-colors ${
                activeTab === 'pending'
                  ? 'border-b-2 border-orange-600 text-orange-600 font-medium'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Pending Updates ({data.pending_count})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 transition-colors ${
                activeTab === 'history'
                  ? 'border-b-2 border-green-600 text-green-600 font-medium'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Update History ({data.update_history.length})
            </button>
          </div>

          {/* Pending Updates */}
          {activeTab === 'pending' && (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {data.pending_updates.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-3" />
                  <p className="text-muted-foreground">System is up to date!</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    No pending updates available
                  </p>
                </div>
              ) : (
                data.pending_updates.map((update, index) => (
                  <div
                    key={index}
                    className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Download className="h-4 w-4 text-orange-600" />
                          <span className="font-medium">{update.title}</span>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mb-2">
                          {update.kb_number && (
                            <Badge variant="outline" className="text-xs">
                              {update.kb_number}
                            </Badge>
                          )}
                          {update.severity && (
                            <Badge className={`text-xs ${getSeverityColor(update.severity)}`}>
                              {update.severity}
                            </Badge>
                          )}
                          {update.size_mb && (
                            <Badge variant="outline" className="text-xs">
                              {update.size_mb.toFixed(1)} MB
                            </Badge>
                          )}
                        </div>
                        
                        {update.description && (
                          <p className="text-sm text-muted-foreground">
                            {update.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Update History */}
          {activeTab === 'history' && (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {data.update_history.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No update history available
                </div>
              ) : (
                data.update_history.map((update, index) => (
                  <div
                    key={index}
                    className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span className="font-medium text-sm">{update.title}</span>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 items-center text-xs text-muted-foreground">
                          {update.kb_number && (
                            <code className="bg-gray-100 px-1.5 py-0.5 rounded">
                              {update.kb_number}
                            </code>
                          )}
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(update.install_date)}
                          </span>
                          <Badge className={`text-xs ${getResultColor(update.result)}`}>
                            {update.result}
                          </Badge>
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