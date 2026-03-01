/**
 * Backend Adapter
 * 
 * Transforms backend API responses to match frontend MonitorData types.
 * Your backend uses snake_case and different field names, this adapter
 * converts them to the frontend's expected format.
 */

import { MonitorData, HeartbeatMetrics, SpecsMetrics, HardwareMetrics } from '../types/monitor-schema'

// ============================================================
// TYPE DEFINITIONS (Backend Response Types)
// ============================================================

interface BackendMachineResponse {
  machine_id: string
  timestamp: string
  status: 'idle' | 'offline' | 'in-use'
  location?: {
    building?: string
    room?: string
    floor?: number
  }
  current_user?: {
    username?: string
    login_time?: string
    session_duration_seconds?: number
  }
  last_heartbeat?: string
  uptime_seconds?: number
  health?: {
    overall_health: number
    performance_grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F'
    issues: string[]
  }
  metrics?: {
    cpu_percent?: number
    memory_percent?: number
    disk_percent?: number
    network?: {
      bytes_sent?: number
      bytes_recv?: number
      upload_speed?: number
      download_speed?: number
    }
  }
  tags?: string[]
  groups?: string[]
  metadata?: {
    manufacturer?: string
    model?: string
    serial_number?: string
  }
}

// ============================================================
// ADAPTER FUNCTIONS
// ============================================================

/**
 * Converts ISO timestamp to milliseconds
 */
function convertTimestamp(isoString: string | undefined): number {
  if (!isoString) return Date.now()
  return new Date(isoString).getTime()
}

/**
 * Adapts a single machine from backend format to frontend MonitorData
 */
export function adaptMachineResponse(backendMachine: BackendMachineResponse): MonitorData<HeartbeatMetrics> {
  return {
    machine: {
      machine_id: backendMachine.machine_id,
      location: {
        building: backendMachine.location?.building || 'Unknown',
        room: backendMachine.location?.room || 'Unknown',
        floor: backendMachine.location?.floor || 1
      },
      tags: backendMachine.tags || [],
      groups: backendMachine.groups || [],
      metadata: backendMachine.metadata || {}
    },
    monitor_type: 'heartbeat',
    timestamp: convertTimestamp(backendMachine.timestamp),
    metrics: {
      status: backendMachine.status || 'offline',
      current_user: backendMachine.current_user?.username || null,
      login_time: backendMachine.current_user?.login_time 
        ? convertTimestamp(backendMachine.current_user.login_time) 
        : null,
      session_duration: backendMachine.current_user?.session_duration_seconds || 0,
      last_heartbeat: backendMachine.last_heartbeat 
        ? convertTimestamp(backendMachine.last_heartbeat) 
        : convertTimestamp(backendMachine.timestamp),
      uptime_seconds: backendMachine.uptime_seconds || 0,
      cpu_percent: backendMachine.metrics?.cpu_percent || 0,
      memory_percent: backendMachine.metrics?.memory_percent || 0,
      disk_percent: backendMachine.metrics?.disk_percent || 0,
      network_upload: backendMachine.metrics?.network?.upload_speed || 0,
      network_download: backendMachine.metrics?.network?.download_speed || 0
    },
    health: {
      overall_health: backendMachine.health?.overall_health || 0,
      performance_grade: backendMachine.health?.performance_grade || 'F',
      issues: backendMachine.health?.issues || []
    }
  }
}

/**
 * Adapts array of machines from backend format
 */
export function adaptMachinesResponse(backendMachines: BackendMachineResponse[]): MonitorData<HeartbeatMetrics>[] {
  return backendMachines.map(adaptMachineResponse)
}

/**
 * Adapts machine detail response (same as single machine)
 */
export function adaptMachineDetailResponse(backendMachine: BackendMachineResponse): MonitorData<HeartbeatMetrics> {
  return adaptMachineResponse(backendMachine)
}

/**
 * Adapts specs response from backend
 * Backend already uses correct format, minimal transformation needed
 */
export function adaptSpecsResponse(backendSpecs: any): SpecsMetrics {
  return backendSpecs as SpecsMetrics
}

/**
 * Adapts hardware response from backend
 * Backend already uses correct format, minimal transformation needed
 */
export function adaptHardwareResponse(backendHardware: any): HardwareMetrics {
  return backendHardware as HardwareMetrics
}

/**
 * Adapts events response from backend
 */
export function adaptEventsResponse(backendEvents: any[]): any[] {
  return backendEvents.map(event => ({
    ...event,
    timestamp: convertTimestamp(event.timestamp)
  }))
}

/**
 * Adapts fleet averages response
 */
export function adaptFleetAveragesResponse(backendData: any): any {
  return {
    ...backendData,
    timestamp: convertTimestamp(backendData.timestamp)
  }
}

/**
 * Adapts historical data response
 */
export function adaptHistoryResponse(backendHistory: any): any {
  if (Array.isArray(backendHistory)) {
    return backendHistory.map(item => ({
      ...item,
      timestamp: convertTimestamp(item.timestamp)
    }))
  }
  return backendHistory
}

/**
 * Adapts trends response
 */
export function adaptTrendsResponse(backendTrends: any): any {
  if (backendTrends.dataPoints) {
    backendTrends.dataPoints = backendTrends.dataPoints.map((point: any) => ({
      ...point,
      timestamp: convertTimestamp(point.timestamp)
    }))
  }
  return backendTrends
}

/**
 * Adapts alerts response
 */
export function adaptAlertsResponse(backendAlerts: any[]): any[] {
  return backendAlerts.map(alert => ({
    ...alert,
    timestamp: convertTimestamp(alert.timestamp),
    acknowledged_at: alert.acknowledged_at ? convertTimestamp(alert.acknowledged_at) : null
  }))
}

/**
 * Adapts notes response
 */
export function adaptNotesResponse(backendNotes: any[]): any[] {
  return backendNotes.map(note => ({
    ...note,
    created_at: convertTimestamp(note.created_at),
    updated_at: convertTimestamp(note.updated_at)
  }))
}

/**
 * Adapts login history response
 */
export function adaptLoginHistoryResponse(backendHistory: any[]): any[] {
  return backendHistory.map(item => ({
    ...item,
    login_time: convertTimestamp(item.login_time),
    logout_time: item.logout_time ? convertTimestamp(item.logout_time) : null
  }))
}

/**
 * Adapts analytics response
 */
export function adaptAnalyticsResponse(backendAnalytics: any): any {
  if (Array.isArray(backendAnalytics)) {
    return backendAnalytics.map(item => ({
      ...item,
      timestamp: convertTimestamp(item.timestamp),
      date: item.date // Keep date string as is
    }))
  }
  
  // Handle object response
  if (backendAnalytics.dataPoints) {
    backendAnalytics.dataPoints = backendAnalytics.dataPoints.map((point: any) => ({
      ...point,
      timestamp: convertTimestamp(point.timestamp)
    }))
  }
  
  return backendAnalytics
}

/**
 * Adapts WebSocket messages
 */
export function adaptWebSocketMessage(message: any): any {
  // If it's a machine update
  if (message.type === 'machine_update' && message.data) {
    return {
      ...message,
      data: adaptMachineResponse(message.data)
    }
  }
  
  // If it's a direct machine object
  if (message.machine_id && message.status) {
    return adaptMachineResponse(message)
  }
  
  // For other message types, convert timestamps if present
  if (message.timestamp) {
    return {
      ...message,
      timestamp: convertTimestamp(message.timestamp)
    }
  }
  
  return message
}

/**
 * Adapts search results
 */
export function adaptSearchResults(backendResults: any): any {
  return {
    ...backendResults,
    results: backendResults.results ? adaptMachinesResponse(backendResults.results) : []
  }
}

// ============================================================
// EXPORT ALL
// ============================================================

export default {
  adaptMachineResponse,
  adaptMachinesResponse,
  adaptMachineDetailResponse,
  adaptSpecsResponse,
  adaptHardwareResponse,
  adaptEventsResponse,
  adaptFleetAveragesResponse,
  adaptHistoryResponse,
  adaptTrendsResponse,
  adaptAlertsResponse,
  adaptNotesResponse,
  adaptLoginHistoryResponse,
  adaptAnalyticsResponse,
  adaptWebSocketMessage,
  adaptSearchResults
}
