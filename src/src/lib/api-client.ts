/**
 * API Client for University Computer Monitoring System
 * Handles all backend communication with proper error handling
 * 
 * Version: v4.0 ULTIMATE
 * Backend: complete_backend_ultimate.py
 * Note: API paths updated to match v4.0 ULTIMATE (no /v1 prefix)
 */

import { config } from '../config'

const API_BASE_URL = config.apiUrl

// ============================================================
// HELPER FUNCTIONS
// ============================================================

async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error)
    throw error
  }
}

// ============================================================
// TAG MANAGEMENT API
// ============================================================

export interface Tag {
  name: string
  count: number
  machine_count: number
}

export interface TagDefinition {
  id: string
  name: string
  color?: string
  description?: string
  created_by: string
  created_at: string
}

/**
 * Get all unique tags across all machines
 */
export async function getAllTags(): Promise<{ tags: Tag[]; total_unique_tags: number }> {
  return fetchAPI<{ tags: Tag[]; total_unique_tags: number }>('/api/tags')
}

/**
 * Create a new tag definition
 */
export async function createTag(data: {
  name: string
  color?: string
  description?: string
}): Promise<{ success: boolean; tag: TagDefinition }> {
  return fetchAPI<{ success: boolean; tag: TagDefinition }>('/api/tags', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

/**
 * Delete a tag and remove from all machines
 */
export async function deleteTag(tagName: string): Promise<{
  success: boolean
  tag_name: string
  removed_from_machines: number
}> {
  return fetchAPI<{
    success: boolean
    tag_name: string
    removed_from_machines: number
  }>(`/api/tags/${encodeURIComponent(tagName)}`, {
    method: 'DELETE',
  })
}

/**
 * Update tags for a specific machine
 */
export async function updateMachineTags(
  machineId: string,
  tags: string[]
): Promise<{ success: boolean; machine_id: string; tags: string[] }> {
  return fetchAPI<{ success: boolean; machine_id: string; tags: string[] }>(
    `/api/machines/${machineId}/tags`,
    {
      method: 'PUT',
      body: JSON.stringify({ tags }),
    }
  )
}

/**
 * Bulk add tags to multiple machines
 */
export async function bulkAddTags(
  machineIds: string[],
  tags: string[]
): Promise<{
  success: boolean
  machines_updated: number
  total_requested: number
  tags_added: string[]
}> {
  return fetchAPI<{
    success: boolean
    machines_updated: number
    total_requested: number
    tags_added: string[]
  }>('/api/bulk/tags', {
    method: 'POST',
    body: JSON.stringify({ machine_ids: machineIds, tags }),
  })
}

// ============================================================
// GROUP MANAGEMENT API
// ============================================================

export interface MachineGroup {
  id: string
  group_id: string
  group_name: string
  description?: string
  machine_ids: string[]
  machine_count?: number
  created_by: string
  created_at: string
  updated_at: string
}

/**
 * Get all machine groups
 */
export async function getAllGroups(): Promise<{ groups: MachineGroup[]; total_groups: number }> {
  return fetchAPI<{ groups: MachineGroup[]; total_groups: number }>('/api/groups')
}

/**
 * Create a new machine group
 */
export async function createGroup(data: {
  group_id: string
  group_name: string
  description?: string
  machine_ids?: string[]
}): Promise<{ success: boolean; group: MachineGroup }> {
  return fetchAPI<{ success: boolean; group: MachineGroup }>('/api/groups', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

/**
 * Update a machine group
 */
export async function updateGroup(
  groupId: string,
  updates: {
    group_name?: string
    description?: string
    add_machines?: string[]
    remove_machines?: string[]
  }
): Promise<{ success: boolean; group: MachineGroup }> {
  return fetchAPI<{ success: boolean; group: MachineGroup }>(
    `/api/groups/${groupId}`,
    {
      method: 'PUT',
      body: JSON.stringify(updates),
    }
  )
}

/**
 * Delete a machine group
 */
export async function deleteGroup(groupId: string): Promise<{
  success: boolean
  group_id: string
  removed_from_machines: number
}> {
  return fetchAPI<{
    success: boolean
    group_id: string
    removed_from_machines: number
  }>(`/api/groups/${groupId}`, {
    method: 'DELETE',
  })
}

/**
 * Bulk add machines to a group
 */
export async function bulkAddToGroup(
  machineIds: string[],
  groupId: string,
  groupName: string
): Promise<{
  success: boolean
  machines_updated: number
  total_requested: number
  group_id: string
  group_name: string
}> {
  return fetchAPI<{
    success: boolean
    machines_updated: number
    total_requested: number
    group_id: string
    group_name: string
  }>('/api/bulk/group', {
    method: 'POST',
    body: JSON.stringify({ machine_ids: machineIds, group_id: groupId, group_name: groupName }),
  })
}

// ============================================================
// MAINTENANCE MANAGEMENT API
// ============================================================

export interface MaintenanceSchedule {
  maintenance_id: string
  machine_id: string
  maintenance_type: string
  description: string
  scheduled_start: string
  scheduled_end: string
  technician?: string
  notify_users: boolean
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled'
  created_by: string
  created_at: string
}

/**
 * Schedule maintenance for a machine
 */
export async function scheduleMaintenance(
  machineId: string,
  data: {
    maintenance_type: string
    description: string
    scheduled_start: string
    scheduled_end: string
    technician?: string
    notify_users?: boolean
  }
): Promise<{
  success: boolean
  maintenance_id: string
  machine_id: string
  scheduled_start: string
  scheduled_end: string
}> {
  return fetchAPI<{
    success: boolean
    maintenance_id: string
    machine_id: string
    scheduled_start: string
    scheduled_end: string
  }>(`/api/machines/${machineId}/maintenance`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

/**
 * Bulk set maintenance mode on multiple machines
 */
export async function bulkSetMaintenance(
  machineIds: string[],
  reason: string,
  durationHours: number = 2,
  notifyUsers: boolean = true
): Promise<{
  success: boolean
  machines_updated: number
  total_requested: number
  maintenance_until: string
}> {
  return fetchAPI<{
    success: boolean
    machines_updated: number
    total_requested: number
    maintenance_until: string
  }>('/api/bulk/maintenance', {
    method: 'POST',
    body: JSON.stringify({
      machine_ids: machineIds,
      reason,
      duration_hours: durationHours,
      notify_users: notifyUsers,
    }),
  })
}

// ============================================================
// NOTES API
// ============================================================

export interface MachineNote {
  id: string
  machine_id: string
  title: string
  content: string
  category: string
  priority: string
  tags: string[]
  author: string
  created_at: string
  updated_at: string
  pinned: boolean
}

/**
 * Get notes for a machine
 */
export async function getMachineNotes(
  machineId: string,
  category?: string,
  priority?: string
): Promise<{ machine_id: string; notes: MachineNote[]; count: number }> {
  const params = new URLSearchParams()
  if (category) params.append('category', category)
  if (priority) params.append('priority', priority)
  
  const query = params.toString() ? `?${params.toString()}` : ''
  return fetchAPI<{ machine_id: string; notes: MachineNote[]; count: number }>(
    `/api/machines/${machineId}/notes${query}`
  )
}

/**
 * Create a note for a machine
 */
export async function createMachineNote(
  machineId: string,
  data: {
    title: string
    content: string
    category?: string
    priority?: string
    tags?: string[]
  }
): Promise<{ success: boolean; note: MachineNote }> {
  return fetchAPI<{ success: boolean; note: MachineNote }>(
    `/api/machines/${machineId}/notes`,
    {
      method: 'POST',
      body: JSON.stringify(data),
    }
  )
}

/**
 * Update a note
 */
export async function updateMachineNote(
  machineId: string,
  noteId: string,
  updates: {
    title?: string
    content?: string
    category?: string
    priority?: string
    tags?: string[]
  }
): Promise<{ success: boolean; note: MachineNote }> {
  return fetchAPI<{ success: boolean; note: MachineNote }>(
    `/api/machines/${machineId}/notes/${noteId}`,
    {
      method: 'PUT',
      body: JSON.stringify(updates),
    }
  )
}

/**
 * Delete a note
 */
export async function deleteMachineNote(
  machineId: string,
  noteId: string
): Promise<{ success: boolean; message: string }> {
  return fetchAPI<{ success: boolean; message: string }>(
    `/api/machines/${machineId}/notes/${noteId}`,
    {
      method: 'DELETE',
    }
  )
}

/**
 * Toggle pin status on a note
 */
export async function togglePinNote(
  machineId: string,
  noteId: string
): Promise<{ success: boolean; pinned: boolean }> {
  return fetchAPI<{ success: boolean; pinned: boolean }>(
    `/api/machines/${machineId}/notes/${noteId}/pin`,
    {
      method: 'POST',
    }
  )
}

// ============================================================
// MACHINE ACTIONS API
// ============================================================

/**
 * Perform an action on a machine (restart, shutdown, etc.)
 */
export async function performMachineAction(
  machineId: string,
  action: 'restart' | 'shutdown' | 'wake' | 'lock' | 'unlock',
  force: boolean = false,
  delaySeconds: number = 0
): Promise<{
  success: boolean
  action_id: string
  message: string
  delay_seconds: number
}> {
  return fetchAPI<{
    success: boolean
    action_id: string
    message: string
    delay_seconds: number
  }>(`/api/machines/${machineId}/action`, {
    method: 'POST',
    body: JSON.stringify({ action, force, delay_seconds: delaySeconds }),
  })
}

// ============================================================
// EXPORT
// ============================================================

export const api = {
  // Tags
  getAllTags,
  createTag,
  deleteTag,
  updateMachineTags,
  bulkAddTags,
  
  // Groups
  getAllGroups,
  createGroup,
  updateGroup,
  deleteGroup,
  bulkAddToGroup,
  
  // Maintenance
  scheduleMaintenance,
  bulkSetMaintenance,
  
  // Notes
  getMachineNotes,
  createMachineNote,
  updateMachineNote,
  deleteMachineNote,
  togglePinNote,
  
  // Actions
  performMachineAction,
}