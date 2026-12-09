/**
 * Guide Service - Guide CRUD operations
 */

import { Guide, PersonStatus } from '../types/people.types';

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

export const GuideService = {
  /**
   * Get all guides (optionally filtered by status)
   */
  getAll: async (status?: PersonStatus): Promise<Guide[]> => {
    const query = status ? `?status=${status}` : '';
    const data = await request<{ data: Guide[] }>(`/api/guides-list.php${query}`);
    return data.data;
  },

  /**
   * Create a new guide
   */
  create: async (guide: Partial<Guide>): Promise<Guide> => {
    const data = await request<{ data: Guide }>('/api/guides-create.php', {
      method: 'POST',
      body: JSON.stringify(guide)
    });
    return data.data;
  },

  /**
   * Update an existing guide
   */
  update: async (id: string, guide: Partial<Guide>): Promise<Guide> => {
    const data = await request<{ data: Guide }>('/api/guides-update.php', {
      method: 'PUT',
      body: JSON.stringify({ id, ...guide })
    });
    return data.data;
  },

  /**
   * Delete a guide
   */
  remove: async (id: string): Promise<void> => {
    await request(`/api/guides-delete.php?id=${id}`, { method: 'DELETE' });
  }
};
