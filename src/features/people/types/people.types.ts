/**
 * People Types - Guides and Team Members
 */

export type PersonStatus = 'active' | 'inactive';

// Tour Guide
export interface Guide {
  id: string;
  name: string;
  title?: string;
  category?: string;
  bio?: string;
  photoUrl?: string;
  email?: string;
  phone?: string;
  languages: string[];
  status: PersonStatus;
  createdAt?: string;
  updatedAt?: string;
}

// Team Member (public "meet the team" content)
export interface TeamMember {
  id: string;
  name: string;
  role?: string;
  category?: string;
  bio?: string;
  photoUrl?: string;
  email?: string;
  displayOrder: number;
  status: PersonStatus;
  createdAt?: string;
  updatedAt?: string;
}
