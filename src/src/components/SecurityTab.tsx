import { MonitorData, HeartbeatMetrics } from '../types/monitor-schema'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { ScrollArea } from './ui/scroll-area'
import { 
  Shield,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Lock,
  Unlock,
  Wifi,
  Globe,
  Network,
  Key,
  Clock,
  User,
  Monitor,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  ArrowRight,
  Copy,
  ExternalLink
} from 'lucide-react'
import { formatRelativeTime } from '../lib/utils'
import { toast } from 'sonner'

interface SecurityTabProps {
  machineId: string
  hostname: string
  metrics: HeartbeatMetrics
}

interface SecurityStatus {
  name: string
  status: 'enabled' | 'disabled' | 'warning' | 'unknown'
  lastUpdated?: Date
  details?: string
}

interface LoginEvent {
  id: string
  username: string
  loginType: 'Local' | 'Remote' | 'Domain'
  timestamp: Date
  ipAddress: string
  status: 'success' | 'failed'
  location?: string
}

interface NetworkConnection {
  id: string
  process: string
  protocol: 'TCP' | 'UDP'
  localAddress: string
  localPort: number
  remoteAddress: string
  remotePort: number
  state: 'ESTABLISHED' | 'LISTENING' | 'TIME_WAIT' | 'CLOSE_WAIT'
}

export function SecurityTab({ machineId, hostname, metrics }: SecurityTabProps) {
  // Mock security status data
  const securityComponents: SecurityStatus[] = [
    {
      name: 'Windows Defender',
      status: 'enabled',
      lastUpdated: new Date(Date.now() - 2 * 60 * 60 * 1000),
      details: 'Real-time protection active, definitions up to date'
    },
    {
      name: 'Firewall',
      status: 'enabled',
      lastUpdated: new Date(Date.now() - 30 * 60 * 1000),
      details: 'Domain, Private, and Public profiles active'
    },
    {
      name: 'BitLocker',
      status: metrics.status.state === 'online' ? 'enabled' : 'unknown',
      details: 'C: drive encrypted (AES-256)'
    },
    {
      name: 'Windows Update',
      status: 'enabled',
      lastUpdated: new Date(Date.now() - 24 * 60 * 60 * 1000),
      details: 'Last update: KB5034441 (installed yesterday)'
    },
    {
      name: 'Secure Boot',
      status: 'enabled',
      details: 'UEFI firmware verified'
    },
    {
      name: 'TPM',
      status: 'enabled',
      details: 'Version 2.0 available and ready'
    }
  ]

  // Mock login history
  const loginHistory: LoginEvent[] = [
    {
      id: '1',
      username: 'john.smith',
      loginType: 'Domain',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      ipAddress: '10.20.30.45',
      status: 'success',
      location: '4299-TBT333'
    },
    {
      id: '2',
      username: 'john.smith',
      loginType: 'Domain',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      ipAddress: '10.20.30.45',
      status: 'success',
      location: '4299-TBT333'
    },
    {
      id: '3',
      username: 'admin',
      loginType: 'Remote',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      ipAddress: '192.168.1.100',
      status: 'success',
      location: 'Remote Desktop'
    },
    {
      id: '4',
      username: 'unknown_user',
      loginType: 'Local',
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      ipAddress: '10.20.30.45',
      status: 'failed',
      location: 'Local Console'
    },
    {
      id: '5',
      username: 'john.smith',
      loginType: 'Domain',
      timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      ipAddress: '10.20.30.45',
      status: 'success',
      location: '4299-TBT333'
    }
  ]

  // Mock network connections
  const networkConnections: NetworkConnection[] = [
    {
      id: '1',
      process: 'chrome.exe',
      protocol: 'TCP',
      localAddress: '192.168.1.105',
      localPort: 54321,
      remoteAddress: '142.250.185.46',
      remotePort: 443,
      state: 'ESTABLISHED'
    },
    {
      id: '2',
      process: 'Teams.exe',
      protocol: 'TCP',
      localAddress: '192.168.1.105',
      localPort: 54322,
      remoteAddress: '52.114.158.73',
      remotePort: 443,
      state: 'ESTABLISHED'
    },
    {
      id: '3',
      process: 'svchost.exe',
      protocol: 'TCP',
      localAddress: '0.0.0.0',
      localPort: 445,
      remoteAddress: '0.0.0.0',
      remotePort: 0,
      state: 'LISTENING'
    },
    {
      id: '4',
      process: 'Discord.exe',
      protocol: 'UDP',
      localAddress: '192.168.1.105',
      localPort: 50001,
      remoteAddress: '162.159.130.233',
      remotePort: 443,
      state: 'ESTABLISHED'
    },
    {
      id: '5',
      process: 'System',
      protocol: 'TCP',
      localAddress: '192.168.1.105',
      localPort: 139,
      remoteAddress: '0.0.0.0',
      remotePort: 0,
      state: 'LISTENING'
    }
  ]

  // Network information
  const networkInfo = {
    internalIP: '192.168.1.105',
    externalIP: '203.45.67.89',
    macAddress: '00:1A:2B:3C:4D:5E',
    gateway: '192.168.1.1',
    dns: ['8.8.8.8', '8.8.4.4'],
    subnet: '255.255.255.0',
    vpnStatus: 'disconnected' as 'connected' | 'disconnected' | 'connecting',
    vpnName: 'Campus VPN'
  }

  const getSecurityIcon = (status: string) => {
    switch (status) {
      case 'enabled':
        return <ShieldCheck className="h-5 w-5 text-green-600" />
      case 'disabled':
        return <ShieldX className="h-5 w-5 text-red-600" />
      case 'warning':
        return <ShieldAlert className="h-5 w-5 text-yellow-600" />
      default:
        return <Shield className="h-5 w-5 text-gray-400" />
    }
  }

  const getSecurityBadgeColor = (status: string) => {
    switch (status) {
      case 'enabled':
        return 'bg-green-100 text-green-700 border-green-300'
      case 'disabled':
        return 'bg-red-100 text-red-700 border-red-300'
      case 'warning':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300'
    }
  }

  const getLoginIcon = (type: string) => {
    switch (type) {
      case 'Domain':
        return <Globe className="h-4 w-4 text-blue-600" />
      case 'Remote':
        return <Network className="h-4 w-4 text-purple-600" />
      default:
        return <Monitor className="h-4 w-4 text-gray-600" />
    }
  }

  const getConnectionStateColor = (state: string) => {
    switch (state) {
      case 'ESTABLISHED':
        return 'bg-green-100 text-green-700 border-green-300'
      case 'LISTENING':
        return 'bg-blue-100 text-blue-700 border-blue-300'
      case 'TIME_WAIT':
      case 'CLOSE_WAIT':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300'
    }
  }

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} copied to clipboard`)
  }

  const overallSecurityScore = () => {
    const enabledCount = securityComponents.filter(c => c.status === 'enabled').length
    const percentage = (enabledCount / securityComponents.length) * 100
    
    if (percentage === 100) return { label: 'Excellent', color: 'text-green-600', bg: 'bg-green-50' }
    if (percentage >= 80) return { label: 'Good', color: 'text-blue-600', bg: 'bg-blue-50' }
    if (percentage >= 60) return { label: 'Fair', color: 'text-yellow-600', bg: 'bg-yellow-50' }
    return { label: 'Poor', color: 'text-red-600', bg: 'bg-red-50' }
  }

  const security = overallSecurityScore()

  return (
    <div className="space-y-6">
      {/* Overall Security Status */}
      <Card className={security.bg}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security Overview
            </CardTitle>
            <Badge variant="outline" className={`${security.color} text-lg px-3 py-1`}>
              {security.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {securityComponents.map((component, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 rounded-lg border bg-white hover:bg-accent/50 transition-colors"
              >
                {getSecurityIcon(component.status)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-medium">{component.name}</div>
                    <Badge variant="outline" className={`text-xs ${getSecurityBadgeColor(component.status)}`}>
                      {component.status}
                    </Badge>
                  </div>
                  {component.details && (
                    <div className="text-sm text-muted-foreground mt-1">{component.details}</div>
                  )}
                  {component.lastUpdated && (
                    <div className="text-xs text-muted-foreground mt-1">
                      Updated {formatRelativeTime(component.lastUpdated)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Network Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* IP & MAC Addresses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Network className="h-5 w-5" />
              Network Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 rounded-lg bg-accent/50">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Internal IP:</span>
                </div>
                <div className="flex items-center gap-2">
                  <code className="text-sm font-mono bg-white px-2 py-1 rounded border">
                    {networkInfo.internalIP}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => copyToClipboard(networkInfo.internalIP, 'Internal IP')}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-accent/50">
                <div className="flex items-center gap-2">
                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">External IP:</span>
                </div>
                <div className="flex items-center gap-2">
                  <code className="text-sm font-mono bg-white px-2 py-1 rounded border">
                    {networkInfo.externalIP}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => copyToClipboard(networkInfo.externalIP, 'External IP')}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-accent/50">
                <div className="flex items-center gap-2">
                  <Network className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">MAC Address:</span>
                </div>
                <div className="flex items-center gap-2">
                  <code className="text-sm font-mono bg-white px-2 py-1 rounded border">
                    {networkInfo.macAddress}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => copyToClipboard(networkInfo.macAddress, 'MAC Address')}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-accent/50">
                <div className="flex items-center gap-2">
                  <Network className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Gateway:</span>
                </div>
                <code className="text-sm font-mono bg-white px-2 py-1 rounded border">
                  {networkInfo.gateway}
                </code>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-accent/50">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">DNS Servers:</span>
                </div>
                <div className="flex gap-1">
                  {networkInfo.dns.map((dns, idx) => (
                    <code key={idx} className="text-sm font-mono bg-white px-2 py-1 rounded border">
                      {dns}
                    </code>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* VPN Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              VPN Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
                <div>
                  <div className="font-medium">{networkInfo.vpnName}</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Campus network VPN connection
                  </div>
                </div>
                <Badge 
                  variant="outline" 
                  className={networkInfo.vpnStatus === 'connected' 
                    ? 'bg-green-100 text-green-700 border-green-300'
                    : 'bg-gray-100 text-gray-700 border-gray-300'
                  }
                >
                  {networkInfo.vpnStatus === 'connected' ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Connected
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3 w-3 mr-1" />
                      Disconnected
                    </>
                  )}
                </Badge>
              </div>

              {networkInfo.vpnStatus === 'disconnected' && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 border border-blue-200">
                  <Info className="h-4 w-4 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    VPN is not currently active. Some network resources may be unavailable.
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Login History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Login History (Last 7 Days)
            </span>
            <Button variant="link" className="h-auto p-0">
              View All Logins <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {loginHistory.map((login) => (
              <div
                key={login.id}
                className={`flex items-center gap-4 p-3 rounded-lg border hover:bg-accent/50 transition-colors ${
                  login.status === 'failed' ? 'bg-red-50 border-red-200' : 'bg-card'
                }`}
              >
                {login.status === 'success' ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                )}
                
                <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{login.username}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {getLoginIcon(login.loginType)}
                    <span className="text-sm text-muted-foreground">{login.loginType}</span>
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    <code className="bg-white px-2 py-0.5 rounded border text-xs">
                      {login.ipAddress}
                    </code>
                  </div>
                  
                  <div className="text-sm text-muted-foreground text-right">
                    {formatRelativeTime(login.timestamp)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Network Connections */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Wifi className="h-5 w-5" />
              Active Network Connections
            </span>
            <Button variant="link" className="h-auto p-0">
              View All <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {networkConnections.map((conn) => (
              <div
                key={conn.id}
                className="flex items-center gap-4 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
                  <div className="font-mono text-sm">{conn.process}</div>
                  
                  <Badge variant="outline" className="w-fit">
                    {conn.protocol}
                  </Badge>
                  
                  <code className="text-xs bg-accent px-2 py-1 rounded">
                    {conn.localAddress}:{conn.localPort}
                  </code>
                  
                  <code className="text-xs bg-accent px-2 py-1 rounded">
                    {conn.remoteAddress}:{conn.remotePort}
                  </code>
                  
                  <Badge variant="outline" className={`w-fit ${getConnectionStateColor(conn.state)}`}>
                    {conn.state}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
