import { NextRequest, NextResponse } from 'next/server';
import { supabase } from './supabase';

/**
 * Middleware to ensure group isolation - users can only access groups they belong to
 * This should be used in API routes that require group access
 */
export async function ensureGroupAccess(
  request: NextRequest,
  groupId: string,
  userId?: string
): Promise<{ success: boolean; error?: NextResponse; group?: any }> {
  try {
    // If userId is provided, use it for validation
    // Otherwise, get the current user from the request
    let currentUserId = userId;
    
    if (!currentUserId) {
      // First check for user ID in headers (set by middleware)
      const userIdFromHeader = request.headers.get('x-user-id');
      if (userIdFromHeader) {
        currentUserId = userIdFromHeader;
      } else {
        // Fall back to authorization header with Bearer token
        const authHeader = request.headers.get('authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return {
            success: false,
            error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
          };
        }
        
        const token = authHeader.substring(7);
        const { data: { user }, error } = await supabase.auth.getUser(token);
        
        if (error || !user) {
          return {
            success: false,
            error: NextResponse.json({ error: 'Invalid token' }, { status: 401 })
          };
        }
        
        currentUserId = user.id;
      }
    }

    // Check if the user is a member of the group
    const { data: membership, error } = await supabase
      .from('group_members')
      .select('id, group_id, user_id')
      .eq('group_id', groupId)
      .eq('user_id', currentUserId)
      .single();

    if (error || !membership) {
      return {
        success: false,
        error: NextResponse.json({ error: 'Access denied - you are not a member of this group' }, { status: 403 })
      };
    }

    // Fetch the group details
    const { data: group, error: groupError } = await supabase
      .from('groups')
      .select('*')
      .eq('id', groupId)
      .single();

    if (groupError || !group) {
      return {
        success: false,
        error: NextResponse.json({ error: 'Group not found' }, { status: 404 })
      };
    }

    return {
      success: true,
      group
    };
  } catch (error) {
    console.error('Group access validation error:', error);
    return {
      success: false,
      error: NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    };
  }
}

/**
 * Higher-order function to wrap API routes with group isolation
 */
export function withGroupAccess(
  handler: (request: NextRequest, groupId: string, context?: any) => Promise<NextResponse>
) {
  return async (request: NextRequest, { params }: { params: { id: string } }) => {
    const groupId = params.id;
    
    const result = await ensureGroupAccess(request, groupId);
    
    if (!result.success) {
      return result.error!;
    }
    
    return handler(request, groupId, result.group);
  };
}

/**
 * Utility function to check if a user can perform admin actions on a group
 * (Currently only group creators can perform admin actions)
 */
export async function canManageGroup(groupId: string, userId: string): Promise<boolean> {
  try {
    const { data: group, error } = await supabase
      .from('groups')
      .select('creator_id')
      .eq('id', groupId)
      .single();

    if (error || !group) {
      return false;
    }

    return group.creator_id === userId;
  } catch (error) {
    console.error('Error checking group management permissions:', error);
    return false;
  }
}

/**
 * Utility function to get all groups for a user
 */
export async function getUserGroups(userId: string): Promise<any[]> {
  try {
    const { data: groups, error } = await supabase
      .from('groups')
      .select(`
        *,
        creator:users(name, email),
        members:group_members(count)
      `)
      .or(`creator_id.eq.${userId},group_members.user_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    // Transform the data to include member count
    return groups.map(group => ({
      ...group,
      member_count: group.members?.[0]?.count || 0,
      creator: group.creator,
      members: group.members,
    }));
  } catch (error) {
    console.error('Error fetching user groups:', error);
    return [];
  }
}

/**
 * Utility function to check if a user is a member of a specific group
 */
export async function isGroupMember(groupId: string, userId: string): Promise<boolean> {
  try {
    const { data: membership, error } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', groupId)
      .eq('user_id', userId)
      .single();

    return !error && !!membership;
  } catch (error) {
    console.error('Error checking group membership:', error);
    return false;
  }
}