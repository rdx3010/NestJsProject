export type Role = "super_admin" | "admin" | "agent";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
}

export type ProjectStatus = "active" | "completed" | "on_hold" | "cancelled";

export interface Project {
  id: string;
  name: string;
  client: string;
  status: ProjectStatus;
  budget: number;
  revenue: number;
  startDate: string;
  endDate: string;
  description: string;
  assignedTo: string;
  progress: number;
  tags: string[];
}

export type LeadStatus = "new" | "assigned" | "converted" | "lost";

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  source: string;
  status: LeadStatus;
  assignedTo?: string;
  createdAt: string;
  value: number;
  notes: string;
}

export interface Creator {
  id: string;
  name: string;
  email: string;
  phone: string;
  niche: string;
  followers: number;
  platforms: string[];
  isActive: boolean;
  joinedAt: string;
  projects: number;
  revenue: number;
  avatar?: string;
}

export interface DashboardStats {
  totalClients: number;
  totalProjects: number;
  activeProjects: number;
  revenue: number;
  leads: number;
}

export interface Permission {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export interface RolePermissions {
  dashboard: Permission;
  projects: Permission;
  leads: Permission;
  creators: Permission;
  settings: Permission;
}
