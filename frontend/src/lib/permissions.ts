import type { Role, RolePermissions } from "@/types";

const FULL_ACCESS = { view: true, create: true, edit: true, delete: true };
const VIEW_EDIT = { view: true, create: true, edit: true, delete: false };
const VIEW_ONLY = { view: true, create: false, edit: false, delete: false };
const NO_ACCESS = { view: false, create: false, edit: false, delete: false };

export const ROLE_PERMISSIONS: Record<Role, RolePermissions> = {
  super_admin: {
    dashboard: FULL_ACCESS,
    projects: FULL_ACCESS,
    leads: FULL_ACCESS,
    creators: FULL_ACCESS,
    settings: FULL_ACCESS,
  },
  admin: {
    dashboard: FULL_ACCESS,
    projects: VIEW_EDIT,
    leads: VIEW_EDIT,
    creators: VIEW_EDIT,
    settings: VIEW_ONLY,
  },
  agent: {
    dashboard: VIEW_ONLY,
    projects: VIEW_ONLY,
    leads: { view: true, create: true, edit: true, delete: false },
    creators: VIEW_ONLY,
    settings: NO_ACCESS,
  },
};

export function hasPermission(
  role: Role,
  module: keyof RolePermissions,
  action: keyof import("@/types").Permission
): boolean {
  return ROLE_PERMISSIONS[role]?.[module]?.[action] ?? false;
}

export const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "LayoutDashboard",
    module: "dashboard" as keyof RolePermissions,
  },
  {
    label: "Projects",
    href: "/projects",
    icon: "FolderKanban",
    module: "projects" as keyof RolePermissions,
  },
  {
    label: "Leads",
    href: "/leads",
    icon: "Users",
    module: "leads" as keyof RolePermissions,
  },
  {
    label: "Creators",
    href: "/creators",
    icon: "Star",
    module: "creators" as keyof RolePermissions,
  },
  {
    label: "Settings",
    href: "/settings",
    icon: "Settings",
    module: "settings" as keyof RolePermissions,
  },
];
