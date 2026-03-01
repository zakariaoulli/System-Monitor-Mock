/**
 * Application Configuration
 * Central place for all configuration values
 */

// Get the API URL from environment variable or use default
const getApiUrl = (): string => {
  // Check if we're in a browser environment and have access to import.meta
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) {
    return import.meta.env.VITE_API_URL
  }
  
  // Default to localhost
  return 'http://localhost:8001'
}

export const config = {
  /**
   * Backend API URL
   * Can be overridden with VITE_API_URL environment variable
   */
  apiUrl: getApiUrl(),
  
  /**
   * WebSocket URL (derived from API URL)
   */
  get wsUrl() {
    return this.apiUrl.replace('http://', 'ws://').replace('https://', 'wss://')
  },
  
  /**
   * Application name
   */
  appName: 'University Computer Monitoring System',
  
  /**
   * Default pagination limit
   */
  defaultPageSize: 24,
  
  /**
   * Auto-refresh interval (in milliseconds)
   */
  refreshInterval: 30000, // 30 seconds
}

// Log configuration in development
if (import.meta.env?.DEV) {
  console.log('🔧 App Configuration:', {
    apiUrl: config.apiUrl,
    wsUrl: config.wsUrl,
    environment: import.meta.env?.MODE || 'unknown'
  })
}
