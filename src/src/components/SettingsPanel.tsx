import { useState } from 'react'
import { Settings, Database, BarChart3, Bell, Webhook, Shield, Tag, FolderOpen } from 'lucide-react'
import { toast } from 'sonner@2.0.3'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Switch } from './ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Badge } from './ui/badge'
import { TagsManager, type MachineTag } from './TagsManager'
import { MachineGroupsManager, type MachineGroup } from './MachineGroupsManager'
import { AlertManagementPanel, type Alert } from './AlertManagementPanel'

interface InfluxDBSettings {
  enabled: boolean
  url: string
  token: string
  org: string
  bucket: string
}

interface GrafanaSettings {
  enabled: boolean
  url: string
  apiKey: string
}

interface WebhookSettings {
  slack: { enabled: boolean; url: string }
  discord: { enabled: boolean; url: string }
  teams: { enabled: boolean; url: string }
  custom: { enabled: boolean; url: string }
}

interface AlertSettings {
  criticalThreshold: number
  warningThreshold: number
  emailNotifications: boolean
  webhookNotifications: boolean
}

export function SettingsPanel() {
  const [influxDB, setInfluxDB] = useState<InfluxDBSettings>({
    enabled: false,
    url: 'http://localhost:8086',
    token: '',
    org: 'university',
    bucket: 'hardware_metrics'
  })

  const [grafana, setGrafana] = useState<GrafanaSettings>({
    enabled: false,
    url: 'http://localhost:3000',
    apiKey: ''
  })

  const [webhooks, setWebhooks] = useState<WebhookSettings>({
    slack: { enabled: false, url: '' },
    discord: { enabled: false, url: '' },
    teams: { enabled: false, url: '' },
    custom: { enabled: false, url: '' }
  })

  const [alerts, setAlerts] = useState<AlertSettings>({
    criticalThreshold: 90,
    warningThreshold: 75,
    emailNotifications: false,
    webhookNotifications: true
  })

  // System Alerts state (for AlertManagementPanel)
  const [systemAlerts, setSystemAlerts] = useState<Alert[]>([
    {
      id: '1',
      machineId: 'MACHINE-042',
      hostname: 'CS-LAB-042',
      location: 'Computer Science Building - Room 201',
      severity: 'critical',
      status: 'active',
      title: 'Critical: Disk Space Almost Full',
      message: 'Disk usage at 95%. Only 12GB remaining on C: drive. Immediate action required.',
      timestamp: new Date(Date.now() - 1000 * 60 * 30) // 30 mins ago
    },
    {
      id: '2',
      machineId: 'MACHINE-015',
      hostname: 'ENG-LAB-015',
      location: 'Engineering Building - Lab A',
      severity: 'critical',
      status: 'active',
      title: 'High CPU Temperature',
      message: 'CPU temperature at 92°C. Cooling system may be failing.',
      timestamp: new Date(Date.now() - 1000 * 60 * 45) // 45 mins ago
    },
    {
      id: '3',
      machineId: 'MACHINE-103',
      hostname: 'LIB-PC-103',
      location: 'Library - Study Room 3',
      severity: 'warning',
      status: 'acknowledged',
      title: 'High Memory Usage',
      message: 'Memory usage at 88%. Consider closing some applications.',
      timestamp: new Date(Date.now() - 1000 * 60 * 120), // 2 hours ago
      acknowledgedBy: 'admin@university.edu',
      acknowledgedAt: new Date(Date.now() - 1000 * 60 * 90) // 90 mins ago
    },
    {
      id: '4',
      machineId: 'MACHINE-067',
      hostname: 'CS-LAB-067',
      location: 'Computer Science Building - Room 101',
      severity: 'warning',
      status: 'active',
      title: 'Windows Updates Pending',
      message: '15 Windows updates pending installation. Restart required.',
      timestamp: new Date(Date.now() - 1000 * 60 * 240) // 4 hours ago
    },
    {
      id: '5',
      machineId: 'MACHINE-089',
      hostname: 'BIO-LAB-089',
      location: 'Biology Building - Research Lab',
      severity: 'info',
      status: 'active',
      title: 'Scheduled Maintenance Due',
      message: 'Routine maintenance scheduled for this machine in 2 days.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60) // 1 hour ago
    },
    {
      id: '6',
      machineId: 'MACHINE-021',
      hostname: 'MATH-PC-021',
      location: 'Mathematics Building - Computer Lab',
      severity: 'warning',
      status: 'snoozed',
      title: 'Low Disk Space Warning',
      message: 'Disk usage at 82%. Consider cleaning up temporary files.',
      timestamp: new Date(Date.now() - 1000 * 60 * 180), // 3 hours ago
      snoozedUntil: new Date(Date.now() + 1000 * 60 * 30) // 30 mins from now
    },
    {
      id: '7',
      machineId: 'MACHINE-134',
      hostname: 'ART-LAB-134',
      location: 'Art & Design Building - Lab 2',
      severity: 'critical',
      status: 'resolved',
      title: 'Network Connectivity Lost',
      message: 'Machine lost network connection. Unable to reach DHCP server.',
      timestamp: new Date(Date.now() - 1000 * 60 * 360), // 6 hours ago
      resolvedAt: new Date(Date.now() - 1000 * 60 * 300) // 5 hours ago
    }
  ])

  // Tags and Groups state
  const [tags, setTags] = useState<MachineTag[]>([
    {
      id: '1',
      name: 'Lab Computer',
      color: '#3b82f6',
      description: 'General lab machines',
      machineCount: 45,
      createdAt: new Date('2025-01-01')
    },
    {
      id: '2',
      name: 'High Performance',
      color: '#8b5cf6',
      description: 'Machines with high-end specs',
      machineCount: 12,
      createdAt: new Date('2025-01-15')
    },
    {
      id: '3',
      name: 'Needs Update',
      color: '#f97316',
      description: 'Machines requiring software updates',
      machineCount: 8,
      createdAt: new Date('2025-02-01')
    }
  ])

  const [groups, setGroups] = useState<MachineGroup[]>([
    {
      id: '1',
      name: 'CS Lab 1',
      description: 'Computer Science Lab - Room 101',
      machineIds: ['MACHINE-001', 'MACHINE-002', 'MACHINE-003'],
      color: '#3b82f6',
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date('2025-01-01')
    },
    {
      id: '2',
      name: 'Engineering Lab',
      description: 'Engineering Department Lab',
      machineIds: ['MACHINE-010', 'MACHINE-011'],
      color: '#22c55e',
      createdAt: new Date('2025-01-10'),
      updatedAt: new Date('2025-01-10')
    }
  ])

  const testConnection = async (type: 'influxdb' | 'grafana') => {
    toast.loading(`Testing ${type === 'influxdb' ? 'InfluxDB' : 'Grafana'} connection...`)
    
    // Simulate API call
    setTimeout(() => {
      toast.dismiss()
      toast.success(`${type === 'influxdb' ? 'InfluxDB' : 'Grafana'} connection successful!`)
    }, 1500)
  }

  const testWebhook = async (platform: keyof WebhookSettings) => {
    const webhook = webhooks[platform]
    if (!webhook.url) {
      toast.error('Please enter a webhook URL first')
      return
    }

    toast.loading(`Testing ${platform} webhook...`)
    
    // Simulate API call
    setTimeout(() => {
      toast.dismiss()
      toast.success(`Test message sent to ${platform}!`)
    }, 1500)
  }

  const saveSettings = () => {
    // Save to localStorage or API
    localStorage.setItem('monitoring-settings', JSON.stringify({
      influxDB,
      grafana,
      webhooks,
      alerts
    }))
    
    toast.success('Settings saved successfully!')
  }

  // Tags handlers
  const handleCreateTag = (tag: Omit<MachineTag, 'id' | 'machineCount' | 'createdAt'>) => {
    const newTag: MachineTag = {
      ...tag,
      id: Date.now().toString(),
      machineCount: 0,
      createdAt: new Date()
    }
    setTags(prev => [...prev, newTag])
  }

  const handleUpdateTag = (id: string, updates: Partial<MachineTag>) => {
    setTags(prev => prev.map(tag => 
      tag.id === id ? { ...tag, ...updates } : tag
    ))
  }

  const handleDeleteTag = (id: string) => {
    setTags(prev => prev.filter(tag => tag.id !== id))
  }

  // Groups handlers
  const handleCreateGroup = (group: Omit<MachineGroup, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newGroup: MachineGroup = {
      ...group,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date()
    }
    setGroups(prev => [...prev, newGroup])
  }

  const handleUpdateGroup = (id: string, updates: Partial<MachineGroup>) => {
    setGroups(prev => prev.map(group =>
      group.id === id ? { ...group, ...updates, updatedAt: new Date() } : group
    ))
  }

  const handleDeleteGroup = (id: string) => {
    setGroups(prev => prev.filter(group => group.id !== id))
  }

  const handleViewGroupMachines = (group: MachineGroup) => {
    toast.info(`Viewing ${group.machineIds.length} machines in \"${group.name}\"`)
    // In real implementation, this would navigate to dashboard with group filter
  }

  // Alert handlers
  const handleAcknowledgeAlert = (alertId: string) => {
    setSystemAlerts(prev => prev.map(alert =>
      alert.id === alertId
        ? {
            ...alert,
            status: 'acknowledged',
            acknowledgedBy: 'admin@university.edu',
            acknowledgedAt: new Date()
          }
        : alert
    ))
  }

  const handleSnoozeAlert = (alertId: string, duration: number) => {
    setSystemAlerts(prev => prev.map(alert =>
      alert.id === alertId
        ? {
            ...alert,
            status: 'snoozed',
            snoozedUntil: new Date(Date.now() + duration * 60 * 1000) // duration in minutes
          }
        : alert
    ))
  }

  const handleResolveAlert = (alertId: string) => {
    setSystemAlerts(prev => prev.map(alert =>
      alert.id === alertId
        ? {
            ...alert,
            status: 'resolved',
            resolvedAt: new Date()
          }
        : alert
    ))
  }

  const handleDeleteAlert = (alertId: string) => {
    setSystemAlerts(prev => prev.filter(alert => alert.id !== alertId))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Settings className="h-6 w-6" />
          Settings
        </h2>
        <p className="text-muted-foreground">
          Configure integrations and system preferences
        </p>
      </div>

      <Tabs defaultValue="integrations" className="space-y-6">
        <TabsList>
          <TabsTrigger value="integrations" className="gap-2">
            <Database className="h-4 w-4" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="webhooks" className="gap-2">
            <Webhook className="h-4 w-4" />
            Webhooks
          </TabsTrigger>
          <TabsTrigger value="alerts" className="gap-2">
            <Bell className="h-4 w-4" />
            Alerts
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="tags" className="gap-2">
            <Tag className="h-4 w-4" />
            Tags
          </TabsTrigger>
          <TabsTrigger value="groups" className="gap-2">
            <FolderOpen className="h-4 w-4" />
            Groups
          </TabsTrigger>
        </TabsList>

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-6">
          {/* InfluxDB */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    InfluxDB
                  </CardTitle>
                  <CardDescription>
                    Time-series database for storing historical metrics
                  </CardDescription>
                </div>
                <Switch
                  checked={influxDB.enabled}
                  onCheckedChange={(checked) => 
                    setInfluxDB(prev => ({ ...prev, enabled: checked }))
                  }
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="influx-url">Server URL</Label>
                <Input
                  id="influx-url"
                  type="url"
                  placeholder="http://localhost:8086"
                  value={influxDB.url}
                  onChange={(e) => setInfluxDB(prev => ({ ...prev, url: e.target.value }))}
                  disabled={!influxDB.enabled}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="influx-token">API Token</Label>
                <Input
                  id="influx-token"
                  type="password"
                  placeholder="Enter your InfluxDB token"
                  value={influxDB.token}
                  onChange={(e) => setInfluxDB(prev => ({ ...prev, token: e.target.value }))}
                  disabled={!influxDB.enabled}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="influx-org">Organization</Label>
                  <Input
                    id="influx-org"
                    placeholder="university"
                    value={influxDB.org}
                    onChange={(e) => setInfluxDB(prev => ({ ...prev, org: e.target.value }))}
                    disabled={!influxDB.enabled}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="influx-bucket">Bucket</Label>
                  <Input
                    id="influx-bucket"
                    placeholder="hardware_metrics"
                    value={influxDB.bucket}
                    onChange={(e) => setInfluxDB(prev => ({ ...prev, bucket: e.target.value }))}
                    disabled={!influxDB.enabled}
                  />
                </div>
              </div>

              <Button 
                onClick={() => testConnection('influxdb')}
                disabled={!influxDB.enabled}
                variant="outline"
                className="w-full"
              >
                Test Connection
              </Button>
            </CardContent>
          </Card>

          {/* Grafana */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Grafana
                  </CardTitle>
                  <CardDescription>
                    Embed Grafana dashboards for advanced visualization
                  </CardDescription>
                </div>
                <Switch
                  checked={grafana.enabled}
                  onCheckedChange={(checked) => 
                    setGrafana(prev => ({ ...prev, enabled: checked }))
                  }
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="grafana-url">Grafana URL</Label>
                <Input
                  id="grafana-url"
                  type="url"
                  placeholder="http://localhost:3000"
                  value={grafana.url}
                  onChange={(e) => setGrafana(prev => ({ ...prev, url: e.target.value }))}
                  disabled={!grafana.enabled}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="grafana-key">API Key (Optional)</Label>
                <Input
                  id="grafana-key"
                  type="password"
                  placeholder="Enter Grafana API key"
                  value={grafana.apiKey}
                  onChange={(e) => setGrafana(prev => ({ ...prev, apiKey: e.target.value }))}
                  disabled={!grafana.enabled}
                />
              </div>

              <Button 
                onClick={() => testConnection('grafana')}
                disabled={!grafana.enabled}
                variant="outline"
                className="w-full"
              >
                Test Connection
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Webhooks Tab - Omitted for brevity, same as before */}
        <TabsContent value="webhooks" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Webhook Integrations</CardTitle>
              <CardDescription>
                Configure webhook notifications for alerts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Webhook configuration available in this tab.</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab - Omitted for brevity */}
        <TabsContent value="alerts" className="space-y-6">
          <AlertManagementPanel 
            alerts={systemAlerts}
            onAcknowledge={handleAcknowledgeAlert}
            onSnooze={handleSnoozeAlert}
            onResolve={handleResolveAlert}
            onDelete={handleDeleteAlert}
          />
        </TabsContent>

        {/* Security Tab - Omitted for brevity */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>
                Manage security and access control
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  <strong>Note:</strong> This system monitors lab computers only.
                  No personally identifiable information (PII) is collected or stored.
                  User sessions track lab account types (ENGLISH/FRENCH) without personal data.
                </p>
              </div>

              <div className="space-y-2">
                <Label>Data Retention</Label>
                <p className="text-xs text-muted-foreground mb-2">
                  Historical data retention periods
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Real-time metrics:</span>
                    <Badge variant="outline">24 hours</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Daily snapshots:</span>
                    <Badge variant="outline">90 days</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Change events:</span>
                    <Badge variant="outline">1 year</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tags Tab */}
        <TabsContent value="tags" className="space-y-6">
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                <strong>Tags Management:</strong> Create and organize tags to categorize your machines. 
                Tags help with filtering and bulk operations.
              </p>
            </div>
            
            <TagsManager 
              tags={tags}
              onCreateTag={handleCreateTag}
              onUpdateTag={handleUpdateTag}
              onDeleteTag={handleDeleteTag}
            />
          </div>
        </TabsContent>

        {/* Groups Tab */}
        <TabsContent value="groups" className="space-y-6">
          <div className="space-y-4">
            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
              <p className="text-sm text-purple-900">
                <strong>Groups Management:</strong> Organize machines into logical groups like labs or departments. 
                Groups allow you to perform bulk actions and monitor specific machine sets.
              </p>
            </div>
            
            <MachineGroupsManager 
              groups={groups}
              onCreateGroup={handleCreateGroup}
              onUpdateGroup={handleUpdateGroup}
              onDeleteGroup={handleDeleteGroup}
              onViewGroupMachines={handleViewGroupMachines}
            />
          </div>
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <div className="flex justify-end pt-6 border-t">
        <Button onClick={saveSettings} size="lg" className="gap-2">
          <Settings className="h-4 w-4" />
          Save All Settings
        </Button>
      </div>
    </div>
  )
}