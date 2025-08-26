'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface Group {
  id: string
  name: string
  created_at: string
}

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [newGroupName, setNewGroupName] = useState('')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchGroups()
  }, [])

  const fetchGroups = async () => {
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('id, name, created_at')
        .order('created_at', { ascending: false })

      if (error) throw error

      setGroups(data || [])
    } catch (error) {
      console.error('Error fetching groups:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return

    setIsCreating(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not found')

      const { data, error } = await supabase
        .from('groups')
        .insert({
          name: newGroupName,
          created_by: user.id
        })
        .select()
        .single()

      if (error) throw error

      // Add the current user as a member
      const { error: memberError } = await supabase
        .from('group_members')
        .insert({
          group_id: data.id,
          user_id: user.id,
          role: 'admin'
        })

      if (memberError) throw memberError

      setGroups([data, ...groups])
      setNewGroupName('')
      router.push(`/groups/${data.id}`)
    } catch (error) {
      console.error('Error creating group:', error)
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-foreground">Your Groups</h1>
          <div className="flex gap-2">
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Group name"
              className="px-3 py-2 border rounded-md bg-background text-foreground"
              disabled={isCreating}
            />
            <button
              onClick={handleCreateGroup}
              disabled={isCreating || !newGroupName.trim()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
            >
              {isCreating ? 'Creating...' : 'Create Group'}
            </button>
          </div>
        </div>
        
        {isLoading ? (
          <div className="bg-card rounded-lg shadow p-6">
            <p className="text-muted-foreground">Loading groups...</p>
          </div>
        ) : groups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((group) => (
              <div
                key={group.id}
                className="bg-card rounded-lg shadow p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => router.push(`/groups/${group.id}`)}
              >
                <h3 className="text-lg font-semibold text-foreground">{group.name}</h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Created {new Date(group.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-card rounded-lg shadow p-6">
            <p className="text-muted-foreground">No groups yet. Create your first group to get started.</p>
          </div>
        )}
      </div>
    </div>
  )
}