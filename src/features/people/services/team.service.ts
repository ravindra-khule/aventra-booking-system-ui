/**
 * Team Member Service - Team member CRUD operations
 */

import { TeamMember, PersonStatus } from '../types/people.types';

const API_URL = (import.meta.env.VITE_REACT_APP_API_URL || 'http://127.0.0.1:5500') as string;

const request = async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });

  const data = await response.json();

  if (!data.success || !response.ok) {
    throw new Error(data.error || `API Error: ${response.status}`);
  }

  return data;
};

export const TeamService = {
  /**
   * Get all team members (optionally filtered by status)
   */
  getAll: async (status?: PersonStatus): Promise<TeamMember[]> => {
    const query = status ? `?status=${status}` : '';
    const data = await request<{ data: TeamMember[] }>(`/api/team-members-list.php${query}`);
    return data.data;
  },

  /**
   * Create a new team member
   */
  create: async (member: Partial<TeamMember>): Promise<TeamMember> => {
    const data = await request<{ data: TeamMember }>('/api/team-members-create.php', {
      method: 'POST',
      body: JSON.stringify(member)
    });
    return data.data;
  },

  /**
   * Update an existing team member
   */
  update: async (id: string, member: Partial<TeamMember>): Promise<TeamMember> => {
    const data = await request<{ data: TeamMember }>('/api/team-members-update.php', {
      method: 'PUT',
      body: JSON.stringify({ id, ...member })
    });
    return data.data;
  },

  /**
   * Delete a team member
   */
  remove: async (id: string): Promise<void> => {
    await request(`/api/team-members-delete.php?id=${id}`, { method: 'DELETE' });
  }
};
