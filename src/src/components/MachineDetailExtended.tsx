/**
 * Extended Machine Detail View
 * Includes all new panels: Software, Services, Updates, Network
 */

import React, { useState } from 'react'
import { Monitor, Package, Settings, Download, Wifi, ArrowLeft } from 'lucide-react'
import { Card } from './ui/card'
import { Button } from './ui/button'
import { MachineSoftwarePanel } from './MachineSoftwarePanel'
import { MachineServicesPanel } from './MachineServicesPanel'
import { MachineUpdatesPanel } from './MachineUpdatesPanel'
import { MachineNetworkPanel } from './MachineNetworkPanel'

interface MachineDetailExtendedProps {
  machineId: string
  machineName?: string
  onClose?: () => void
}

export function MachineDetailExtended({ 
  machineId, 
  machineName = machineId,
  onClose 
}: MachineDetailExtendedProps) {
  const [activeTab, setActiveTab] = useState<'software' | 'services' | 'updates' | 'network'>('software')

  const tabs = [
    { id: 'software', label: 'Software & Processes', icon: Package, color: 'purple' },
    { id: 'services', label: 'Services', icon: Settings, color: 'indigo' },
    { id: 'updates', label: 'Windows Updates', icon: Download, color: 'blue' },
    { id: 'network', label: 'Network', icon: Wifi, color: 'cyan' }
  ] as const

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card className="bg-gradient-to-r from-slate-50 to-white border-slate-200">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Monitor className="h-6 w-6 text-slate-600" />
              <div>
                <h1 className="text-2xl font-bold">{machineName}</h1>
                <p className="text-sm text-muted-foreground">
                  Extended machine information and monitoring
                </p>
              </div>
            </div>
            {onClose && (
              <Button
                variant="outline"
                onClick={onClose}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`
                flex items-center gap-2 px-4 py-3 rounded-lg transition-all whitespace-nowrap
                ${isActive 
                  ? `bg-${tab.color}-100 text-${tab.color}-900 border-2 border-${tab.color}-300 shadow-sm` 
                  : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                }
              `}
            >
              <Icon className={`h-5 w-5 ${isActive ? `text-${tab.color}-600` : ''}`} />
              <span className="font-medium">{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Content */}
      <div className="animate-in fade-in duration-300">
        {activeTab === 'software' && (
          <MachineSoftwarePanel machineId={machineId} />
        )}
        
        {activeTab === 'services' && (
          <MachineServicesPanel machineId={machineId} />
        )}
        
        {activeTab === 'updates' && (
          <MachineUpdatesPanel machineId={machineId} />
        )}
        
        {activeTab === 'network' && (
          <MachineNetworkPanel machineId={machineId} />
        )}
      </div>
    </div>
  )
}
