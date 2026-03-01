/**
 * Design System Constants
 * Centralized color scheme and styling constants for consistency across the app
 */

// Health Status Colors
export const HEALTH_COLORS = {
  healthy: {
    bg: 'bg-green-50',
    bgHover: 'hover:bg-green-100',
    border: 'border-green-200',
    borderStrong: 'border-green-500',
    text: 'text-green-700',
    textStrong: 'text-green-800',
    icon: 'text-green-600',
    accent: 'bg-green-500',
    accentStrong: 'bg-green-600',
    shadow: 'shadow-green-500/50',
  },
  warning: {
    bg: 'bg-yellow-50',
    bgHover: 'hover:bg-yellow-100',
    border: 'border-yellow-200',
    borderStrong: 'border-yellow-500',
    text: 'text-yellow-700',
    textStrong: 'text-yellow-800',
    icon: 'text-yellow-600',
    accent: 'bg-yellow-500',
    accentStrong: 'bg-yellow-600',
    shadow: 'shadow-yellow-500/50',
  },
  critical: {
    bg: 'bg-red-50',
    bgHover: 'hover:bg-red-100',
    border: 'border-red-200',
    borderStrong: 'border-red-500',
    text: 'text-red-700',
    textStrong: 'text-red-800',
    icon: 'text-red-600',
    accent: 'bg-red-500',
    accentStrong: 'bg-red-600',
    shadow: 'shadow-red-500/50',
  },
  offline: {
    bg: 'bg-gray-50',
    bgHover: 'hover:bg-gray-100',
    border: 'border-gray-200',
    borderStrong: 'border-gray-500',
    text: 'text-gray-700',
    textStrong: 'text-gray-800',
    icon: 'text-gray-600',
    accent: 'bg-gray-400',
    accentStrong: 'bg-gray-500',
    shadow: 'shadow-gray-500/50',
  },
} as const

// Info/Action Colors
export const INFO_COLORS = {
  blue: {
    bg: 'bg-blue-50',
    bgHover: 'hover:bg-blue-100',
    border: 'border-blue-200',
    borderStrong: 'border-blue-500',
    text: 'text-blue-700',
    textStrong: 'text-blue-800',
    icon: 'text-blue-600',
    accent: 'bg-blue-500',
    accentStrong: 'bg-blue-600',
  },
  indigo: {
    bg: 'bg-indigo-50',
    bgHover: 'hover:bg-indigo-100',
    border: 'border-indigo-200',
    borderStrong: 'border-indigo-500',
    text: 'text-indigo-700',
    textStrong: 'text-indigo-800',
    icon: 'text-indigo-600',
    accent: 'bg-indigo-500',
    accentStrong: 'bg-indigo-600',
  },
  purple: {
    bg: 'bg-purple-50',
    bgHover: 'hover:bg-purple-100',
    border: 'border-purple-200',
    borderStrong: 'border-purple-500',
    text: 'text-purple-700',
    textStrong: 'text-purple-800',
    icon: 'text-purple-600',
    accent: 'bg-purple-500',
    accentStrong: 'bg-purple-600',
  },
} as const

// Performance Grade Colors
export const GRADE_COLORS = {
  A: HEALTH_COLORS.healthy,
  B: INFO_COLORS.blue,
  C: HEALTH_COLORS.warning,
  D: { ...HEALTH_COLORS.warning, border: 'border-orange-200', borderStrong: 'border-orange-500', text: 'text-orange-700', icon: 'text-orange-600', accent: 'bg-orange-500' },
  F: HEALTH_COLORS.critical,
} as const

// Alert Severity Colors
export const ALERT_SEVERITY_COLORS = {
  info: INFO_COLORS.blue,
  warning: HEALTH_COLORS.warning,
  critical: HEALTH_COLORS.critical,
} as const

// Alert Status Colors
export const ALERT_STATUS_COLORS = {
  active: HEALTH_COLORS.critical,
  acknowledged: HEALTH_COLORS.warning,
  resolved: HEALTH_COLORS.healthy,
} as const

// Timeline Event Colors
export const TIMELINE_EVENT_COLORS = {
  critical: HEALTH_COLORS.critical,
  warning: HEALTH_COLORS.warning,
  success: HEALTH_COLORS.healthy,
  info: INFO_COLORS.blue,
} as const

/**
 * Get status badge classes for machine status
 */
export function getStatusBadgeClasses(status: 'online' | 'offline' | 'critical' | 'warning'): string {
  const colorMap = {
    online: HEALTH_COLORS.healthy,
    offline: HEALTH_COLORS.offline,
    critical: HEALTH_COLORS.critical,
    warning: HEALTH_COLORS.warning,
  }
  
  const colors = colorMap[status]
  return `${colors.bg} ${colors.text} ${colors.border}`
}

/**
 * Get status indicator dot classes
 */
export function getStatusDotClasses(status: 'online' | 'offline' | 'critical' | 'warning'): string {
  const colorMap = {
    online: `${HEALTH_COLORS.healthy.accent} ${HEALTH_COLORS.healthy.shadow} animate-pulse`,
    offline: HEALTH_COLORS.offline.accent,
    critical: `${HEALTH_COLORS.critical.accent} ${HEALTH_COLORS.critical.shadow} animate-pulse`,
    warning: HEALTH_COLORS.warning.accent,
  }
  
  return `h-2 w-2 rounded-full flex-shrink-0 transition-all ${colorMap[status]}`
}

/**
 * Get health grade badge classes
 */
export function getGradeBadgeClasses(grade: 'A' | 'B' | 'C' | 'D' | 'F'): string {
  const colors = GRADE_COLORS[grade] || HEALTH_COLORS.offline
  return `${colors.borderStrong} ${colors.text} ${colors.bg}`
}

/**
 * Get alert severity badge classes
 */
export function getAlertSeverityClasses(severity: 'info' | 'warning' | 'critical'): string {
  const colors = ALERT_SEVERITY_COLORS[severity]
  return `${colors.bg} ${colors.border} ${colors.textStrong}`
}

/**
 * Get timeline event badge classes
 */
export function getTimelineEventClasses(severity: 'critical' | 'warning' | 'success' | 'info'): string {
  const colors = TIMELINE_EVENT_COLORS[severity]
  return `${colors.bg} ${colors.border} ${colors.text}`
}

/**
 * Get timeline event icon classes
 */
export function getTimelineEventIconClasses(severity: 'critical' | 'warning' | 'success' | 'info'): string {
  const colors = TIMELINE_EVENT_COLORS[severity]
  return `${colors.icon} ${colors.bg.replace('bg-', 'bg-').replace('-50', '-100')}`
}

/**
 * Get progress bar color based on percentage and type
 */
export function getProgressBarColor(percentage: number, type: 'cpu' | 'memory' | 'disk' = 'cpu'): string {
  if (percentage >= 90) return HEALTH_COLORS.critical.accent
  if (percentage >= 75) return HEALTH_COLORS.warning.accent
  return HEALTH_COLORS.healthy.accent
}

// Export status text helpers
export function getStatusText(status: 'online' | 'offline' | 'critical' | 'warning'): string {
  const textMap = {
    online: 'Online',
    offline: 'Offline',
    critical: 'Critical',
    warning: 'Warning',
  }
  return textMap[status]
}

// Resource usage thresholds
export const RESOURCE_THRESHOLDS = {
  cpu: {
    warning: 75,
    critical: 90,
  },
  memory: {
    warning: 80,
    critical: 95,
  },
  disk: {
    warning: 85,
    critical: 95,
  },
  temperature: {
    warning: 75,
    critical: 85,
  },
} as const

// Animation durations (in ms)
export const ANIMATION_DURATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const

// Refresh intervals (in ms)
export const REFRESH_INTERVALS = {
  realtime: 5000,    // 5 seconds
  normal: 30000,     // 30 seconds
  slow: 60000,       // 1 minute
} as const
