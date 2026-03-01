import { useState } from 'react'
import { X, Tag, Plus, Search, TrendingUp } from 'lucide-react'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { toast } from 'sonner@2.0.3'
import { useTagManagement } from '../hooks/useTagManagement'

interface TagManagementDialogProps {
  machineId: string
  machineName: string
  currentTags: string[]
  onClose: () => void
  onUpdateTags: (tags: string[]) => void
}

export function TagManagementDialog({ 
  machineId, 
  machineName, 
  currentTags,
  onClose, 
  onUpdateTags 
}: TagManagementDialogProps) {
  const [selectedTags, setSelectedTags] = useState<string[]>(currentTags)
  const [newTagInput, setNewTagInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const { updateMachineTags, isLoading } = useTagManagement()

  // Common tags across the system (would come from backend)
  const commonTags = [
    'Lab Computer',
    'Windows 11',
    'Windows 10',
    'macOS',
    'Linux',
    'High Priority',
    'Needs Repair',
    'Recently Updated',
    'Gaming Lab',
    'Research Lab',
    'Student Lab',
    'Faculty Office',
    'Classroom',
    'Check Hardware',
    'Monitor Issues',
    'Keyboard Issues',
    'Mouse Issues',
    'Software Issues',
    'Network Issues',
    'Performance Issues'
  ]

  const filteredCommonTags = commonTags.filter(tag => 
    tag.toLowerCase().includes(searchQuery.toLowerCase()) &&
    !selectedTags.includes(tag)
  )

  const handleToggleTag = (tag: string) => {
    setSelectedTags(prev => {
      if (prev.includes(tag)) {
        return prev.filter(t => t !== tag)
      } else {
        return [...prev, tag]
      }
    })
  }

  const handleAddNewTag = () => {
    const trimmed = newTagInput.trim()
    if (trimmed && !selectedTags.includes(trimmed)) {
      setSelectedTags(prev => [...prev, trimmed])
      setNewTagInput('')
      toast.success(`Tag "${trimmed}" added`)
    }
  }

  const handleRemoveTag = (tag: string) => {
    setSelectedTags(prev => prev.filter(t => t !== tag))
  }

  const handleSave = async () => {
    try {
      await updateMachineTags(machineId, selectedTags)
      onUpdateTags(selectedTags)
      onClose()
    } catch (error) {
      // Error is already handled by the hook
    }
  }

  const changesCount = () => {
    const added = selectedTags.filter(t => !currentTags.includes(t)).length
    const removed = currentTags.filter(t => !selectedTags.includes(t)).length
    return { added, removed }
  }

  const { added, removed } = changesCount()
  const hasChanges = added > 0 || removed > 0

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="border-b bg-gradient-to-r from-green-50 to-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl flex items-center gap-2">
                <Tag className="h-5 w-5 text-green-600" />
                Manage Tags
              </h2>
              <p className="text-sm text-muted-foreground">{machineName}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Current Tags */}
            <div>
              <label className="block text-sm font-medium mb-3">
                Current Tags ({selectedTags.length})
              </label>
              {selectedTags.length > 0 ? (
                <div className="flex flex-wrap gap-2 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  {selectedTags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="gap-2 pl-2 pr-1 py-1"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-1 hover:bg-gray-300 rounded-full p-0.5 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : (
                <div className="p-8 bg-gray-50 rounded-lg border border-gray-200 text-center">
                  <Tag className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No tags applied</p>
                </div>
              )}
            </div>

            {/* Add New Tag */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Add Custom Tag
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddNewTag()
                    }
                  }}
                  placeholder="Enter custom tag name..."
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <Button
                  type="button"
                  onClick={handleAddNewTag}
                  variant="outline"
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
            </div>

            {/* Common Tags */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  Common Tags
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tags..."
                    className="pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 w-48"
                  />
                </div>
              </div>
              
              <div className="border border-gray-200 rounded-lg max-h-64 overflow-y-auto">
                {filteredCommonTags.length > 0 ? (
                  <div className="p-3 space-y-1">
                    {filteredCommonTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleToggleTag(tag)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-between group"
                      >
                        <span className="text-sm">{tag}</span>
                        <Plus className="h-4 w-4 text-green-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      {searchQuery ? 'No tags match your search' : 'All common tags already applied'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Changes Summary */}
            {hasChanges && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm font-medium text-blue-900 mb-2">Changes Summary</p>
                <div className="space-y-1 text-sm text-blue-700">
                  {added > 0 && <p>✓ {added} tag{added !== 1 ? 's' : ''} will be added</p>}
                  {removed > 0 && <p>✗ {removed} tag{removed !== 1 ? 's' : ''} will be removed</p>}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t bg-gray-50 px-6 py-4 flex justify-between items-center">
          <div className="text-sm text-muted-foreground">
            {selectedTags.length} tag{selectedTags.length !== 1 ? 's' : ''} selected
          </div>
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              className="bg-green-600 hover:bg-green-700"
              disabled={!hasChanges || isLoading}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}