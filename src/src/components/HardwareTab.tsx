import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Cpu, HardDrive, MemoryStick, Wifi } from 'lucide-react'
import type { SpecsMetrics, HardwareMetrics } from '../types/monitor-schema'
import { HardwareComparisonCard } from './HardwareComparisonCard'
import { HardwareComparison } from '../lib/hardware-comparison'

interface HardwareTabProps {
  specs: SpecsMetrics | undefined
  hardware: HardwareMetrics | undefined
  comparison?: HardwareComparison | null
}

export function HardwareTab({ specs, hardware, comparison }: HardwareTabProps) {
  if (!specs && !hardware) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground text-center">Hardware information not available</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Hardware Comparison */}
      {comparison && (
        <HardwareComparisonCard hardwareComparison={comparison} />
      )}

      {/* CPU Information */}
      {specs?.static_hardware?.cpu && (
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Cpu className="h-5 w-5" />
            <CardTitle>CPU Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Model</p>
                <p>{specs.static_hardware.cpu.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Cores</p>
                <p>{specs.static_hardware.cpu.cores} cores ({specs.static_hardware.cpu.threads} threads)</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Base Clock</p>
                <p>{specs.static_hardware.cpu.base_ghz} GHz</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Max Clock</p>
                <p>{specs.static_hardware.cpu.max_ghz} GHz</p>
              </div>
              {specs.static_hardware.cpu.manufacturer && (
                <div>
                  <p className="text-sm text-muted-foreground">Manufacturer</p>
                  <p>{specs.static_hardware.cpu.manufacturer}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Memory Information */}
      {specs?.static_hardware?.memory && (
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <MemoryStick className="h-5 w-5" />
            <CardTitle>Memory Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Capacity</p>
                <p>{specs.static_hardware.memory.total_gb} GB</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Type</p>
                <p>{specs.static_hardware.memory.type}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Speed</p>
                <p>{specs.static_hardware.memory.speed_mhz} MHz</p>
              </div>
              {specs.static_hardware.memory.slots_used !== undefined && (
                <div>
                  <p className="text-sm text-muted-foreground">Slots Used</p>
                  <p>{specs.static_hardware.memory.slots_used} / {specs.static_hardware.memory.slots_total}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Storage Information */}
      {specs?.static_hardware?.storage && specs.static_hardware.storage.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <HardDrive className="h-5 w-5" />
            <CardTitle>Storage Devices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {specs.static_hardware.storage.map((device, idx) => (
                <div key={idx} className="border rounded-lg p-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-sm text-muted-foreground">Capacity</p>
                      <p>{device.size_gb} GB</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Type</p>
                      <p>{device.media_type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Interface</p>
                      <p>{device.interface}</p>
                    </div>
                    {device.model && (
                      <div>
                        <p className="text-sm text-muted-foreground">Model</p>
                        <p>{device.model}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* GPU Information */}
      {specs?.static_hardware?.gpu && (
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Cpu className="h-5 w-5" />
            <CardTitle>GPU Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Model</p>
                <p>{specs.static_hardware.gpu.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">VRAM</p>
                <p>{specs.static_hardware.gpu.vram_gb} GB</p>
              </div>
              {specs.static_hardware.gpu.manufacturer && (
                <div>
                  <p className="text-sm text-muted-foreground">Manufacturer</p>
                  <p>{specs.static_hardware.gpu.manufacturer}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Operating System Information */}
      {specs?.static_system?.os && (
        <Card>
          <CardHeader>
            <CardTitle>Operating System</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p>{specs.static_system.os.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Version</p>
                <p>{specs.static_system.os.version}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Build</p>
                <p>{specs.static_system.os.build}</p>
              </div>
              {specs.static_system.os.install_date && (
                <div>
                  <p className="text-sm text-muted-foreground">Install Date</p>
                  <p>{new Date(specs.static_system.os.install_date).toLocaleDateString()}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Hardware System Information */}
      {specs?.static_system?.hardware && (
        <Card>
          <CardHeader>
            <CardTitle>System Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Manufacturer</p>
                <p>{specs.static_system.hardware.manufacturer}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Model</p>
                <p>{specs.static_system.hardware.model}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Serial Number</p>
                <p className="font-mono text-sm">{specs.static_system.hardware.serial_number}</p>
              </div>
              {specs.static_system.hardware.bios_version && (
                <div>
                  <p className="text-sm text-muted-foreground">BIOS Version</p>
                  <p>{specs.static_system.hardware.bios_version}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Hardware Health */}
      {hardware && (
        <Card>
          <CardHeader>
            <CardTitle>Hardware Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">CPU Usage</p>
                <p className="text-lg">{hardware.cpu.usage_percent.toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">CPU Temperature</p>
                <p className="text-lg">{hardware.cpu.temperature_celsius || 'N/A'}°C</p>
              </div>
              {hardware.cpu.fan_rpm && (
                <div>
                  <p className="text-sm text-muted-foreground">Fan Speed</p>
                  <p className="text-lg">{hardware.cpu.fan_rpm} RPM</p>
                </div>
              )}
              {hardware.gpu && (
                <>
                  <div>
                    <p className="text-sm text-muted-foreground">GPU Usage</p>
                    <p className="text-lg">{hardware.gpu.usage_percent.toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">GPU Temperature</p>
                    <p className="text-lg">{hardware.gpu.temperature_celsius || 'N/A'}°C</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">VRAM Used</p>
                    <p className="text-lg">{hardware.gpu.vram_used_gb.toFixed(1)} GB</p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}