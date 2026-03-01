/**
 * Backend Integration Utilities
 * 
 * This file provides helper functions for seamlessly integrating with the backend API.
 * It handles data transformation, validation, and ensures type safety when working with
 * API responses and requests.
 */

import {
  MonitorData,
  HeartbeatMetrics,
  SpecsMetrics,
  HardwareMetrics,
  MachineInfo,
  HealthInfo,
} from '../types/monitor-schema'

/**
 * Converts Date strings from API responses back to Date objects
 * Backend typically sends dates as ISO strings, this converts them back
 */
export function parseDateFields<T>(obj: any): T {
  if (obj === null || obj === undefined) return obj
  
  if (typeof obj === 'string') {
    // Check if string is ISO date format
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(obj)) {
      return new Date(obj) as any
    }
    return obj
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => parseDateFields(item)) as any
  }
  
  if (typeof obj === 'object') {
    const result: any = {}
    for (const key in obj) {
      result[key] = parseDateFields(obj[key])
    }
    return result
  }
  
  return obj
}

/**
 * Transforms API response for heartbeat data
 */
export function parseHeartbeatData(data: any): MonitorData<HeartbeatMetrics> {
  const parsed = parseDateFields(data)
  
  return {
    machine: parsed.machine,
    metrics: {
      status: {
        state: parsed.metrics.status.state,
        uptime_seconds: parsed.metrics.status.uptime_seconds,
        last_boot: parsed.metrics.status.last_boot instanceof Date 
          ? parsed.metrics.status.last_boot 
          : new Date(parsed.metrics.status.last_boot),
      },
      resources: parsed.metrics.resources,
      network: parsed.metrics.network,
      user_activity: {
        ...parsed.metrics.user_activity,
        login_time: parsed.metrics.user_activity.login_time 
          ? (parsed.metrics.user_activity.login_time instanceof Date 
            ? parsed.metrics.user_activity.login_time 
            : new Date(parsed.metrics.user_activity.login_time))
          : null,
        last_activity: parsed.metrics.user_activity.last_activity
          ? (parsed.metrics.user_activity.last_activity instanceof Date
            ? parsed.metrics.user_activity.last_activity
            : new Date(parsed.metrics.user_activity.last_activity))
          : null,
      },
      system: {
        uptime_seconds: parsed.metrics.system.uptime_seconds,
        boot_time: parsed.metrics.system.boot_time instanceof Date
          ? parsed.metrics.system.boot_time
          : new Date(parsed.metrics.system.boot_time),
        last_heartbeat: parsed.metrics.system.last_heartbeat instanceof Date
          ? parsed.metrics.system.last_heartbeat
          : new Date(parsed.metrics.system.last_heartbeat),
      },
    },
    timestamp: parsed.timestamp instanceof Date ? parsed.timestamp : new Date(parsed.timestamp),
    health: parsed.health,
  }
}

/**
 * Validates that required fields exist in machine data
 */
export function validateMachineData(data: any): boolean {
  if (!data || typeof data !== 'object') return false
  
  // Check required machine fields
  if (!data.machine?.machine_id || !data.machine?.hostname || !data.machine?.building) {
    console.error('Missing required machine fields:', data.machine)
    return false
  }
  
  // Check required metrics fields
  if (!data.metrics?.status || !data.metrics?.resources) {
    console.error('Missing required metrics fields:', data.metrics)
    return false
  }
  
  // Check required health fields
  if (!data.health || typeof data.health.score !== 'number') {
    console.error('Missing required health fields:', data.health)
    return false
  }
  
  return true
}

/**
 * Safely extracts nested property with fallback
 */
export function safeGet<T>(obj: any, path: string, defaultValue: T): T {
  const keys = path.split('.')
  let current = obj
  
  for (const key of keys) {
    if (current === null || current === undefined || !(key in current)) {
      return defaultValue
    }
    current = current[key]
  }
  
  return current ?? defaultValue
}

/**
 * Batch process API responses for multiple machines
 */
export function parseHeartbeatBatch(dataArray: any[]): MonitorData<HeartbeatMetrics>[] {
  const results: MonitorData<HeartbeatMetrics>[] = []
  
  for (const data of dataArray) {
    try {
      if (validateMachineData(data)) {
        results.push(parseHeartbeatData(data))
      } else {
        console.warn('Skipping invalid machine data:', data?.machine?.machine_id)
      }
    } catch (error) {
      console.error('Error parsing machine data:', error, data)
    }
  }
  
  return results
}

/**
 * Prepare data for API submission (converts Dates to ISO strings)
 */
export function serializeForAPI<T>(obj: T): any {
  if (obj === null || obj === undefined) return obj
  
  if (obj instanceof Date) {
    return obj.toISOString()
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => serializeForAPI(item))
  }
  
  if (typeof obj === 'object') {
    const result: any = {}
    for (const key in obj) {
      result[key] = serializeForAPI((obj as any)[key])
    }
    return result
  }
  
  return obj
}

/**
 * Create API request configuration
 */
export interface APIConfig {
  baseURL: string
  timeout?: number
  headers?: Record<string, string>
}

/**
 * Build API URL with query parameters
 */
export function buildAPIUrl(
  baseUrl: string,
  endpoint: string,
  params?: Record<string, any>
): string {
  const url = new URL(endpoint, baseUrl)
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        url.searchParams.append(key, String(value))
      }
    })
  }
  
  return url.toString()
}

/**
 * Error response handler
 */
export interface APIError {
  message: string
  statusCode?: number
  details?: any
}

export function handleAPIError(error: any): APIError {
  if (error.response) {
    // Server responded with error
    return {
      message: error.response.data?.message || 'Server error occurred',
      statusCode: error.response.status,
      details: error.response.data,
    }
  } else if (error.request) {
    // Request made but no response
    return {
      message: 'No response from server. Please check your connection.',
      details: error.request,
    }
  } else {
    // Error in request setup
    return {
      message: error.message || 'An unexpected error occurred',
      details: error,
    }
  }
}

/**
 * WebSocket message parser for real-time updates
 */
export function parseWebSocketMessage(message: string): {
  type: string
  data: any
} | null {
  try {
    const parsed = JSON.parse(message)
    
    // Transform data based on message type
    if (parsed.type === 'heartbeat_update') {
      return {
        type: parsed.type,
        data: parseHeartbeatData(parsed.data),
      }
    }
    
    if (parsed.type === 'batch_update') {
      return {
        type: parsed.type,
        data: parseHeartbeatBatch(parsed.data),
      }
    }
    
    return parsed
  } catch (error) {
    console.error('Failed to parse WebSocket message:', error)
    return null
  }
}

/**
 * Local storage helpers for caching
 */
export const cache = {
  set: (key: string, value: any, expiryMinutes?: number) => {
    const item = {
      value: serializeForAPI(value),
      expiry: expiryMinutes ? Date.now() + expiryMinutes * 60000 : null,
    }
    localStorage.setItem(key, JSON.stringify(item))
  },
  
  get: <T>(key: string): T | null => {
    const itemStr = localStorage.getItem(key)
    if (!itemStr) return null
    
    try {
      const item = JSON.parse(itemStr)
      
      // Check expiry
      if (item.expiry && Date.now() > item.expiry) {
        localStorage.removeItem(key)
        return null
      }
      
      return parseDateFields<T>(item.value)
    } catch {
      return null
    }
  },
  
  remove: (key: string) => {
    localStorage.removeItem(key)
  },
  
  clear: () => {
    localStorage.clear()
  },
}

/**
 * Retry logic for failed API requests
 */
export async function retryRequest<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> {
  let lastError: any
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs * Math.pow(2, i)))
      }
    }
  }
  
  throw lastError
}
