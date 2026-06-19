# Admin Dashboard — Full Stack Developer Assignment

A responsive Admin Dashboard built with **Next.js 15**, **TypeScript**, **TanStack Query**, **Zustand**, and **ShadCN UI**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + ShadCN UI (Base UI) |
| Server State | TanStack Query v5 |
| Client State | Zustand v5 |
| Charts | Recharts |
| Icons | Lucide React |

---

## Features

### Dashboard Overview
- KPI stats cards: Total Clients, Total Projects, Active Projects, Revenue, Leads
- Revenue vs Target area chart (monthly)
- Leads pipeline bar chart
- Recent Projects widget with progress bars
- Top Creators widget

### Projects Module
- Full project listing table
- Live search (by name or client)
- Status filters: All / Active / Completed / On Hold / Cancelled
- Pagination (5 per page)
- Project detail modal with full metadata

### Leads Module
- Tabbed view: **New**, **Assigned**, **Converted** with live counts
- Lead cards with company, contact info, deal value, source badge
- Move leads through pipeline via dropdown (New → Assigned → Converted)
- Create new lead via modal form

### Creator Management
- Creator cards with follower count, platforms, revenue, project count
- Search by name or niche
- Filter by Active / Inactive status
- Create new creator (modal form)
- Edit existing creator (pre-populated form)
- Activate / Deactivate toggle per card

### Role-Based Access Control (RBAC)

| Module | Super Admin | Admin | Agent |
|---|---|---|---|
| Dashboard | Full | Full | View |
| Projects | Full | View + Edit | View |
| Leads | Full | View + Edit | View + Create + Edit |
| Creators | Full | View + Edit | View |
| Settings | Full | View | — |

- Sidebar navigation dynamically hides inaccessible modules
- Action buttons hidden when user lacks `create` permission
- Delete actions only available to Super Admin

---

## Project Structure

```
src/
├── app/
│   ├── login/            # Login page with role selector
│   └── (dashboard)/      # Protected dashboard routes
│       ├── dashboard/    # Overview page
│       ├── projects/     # Projects listing + detail
│       ├── leads/        # Leads pipeline tabs
│       ├── creators/     # Creator management
│       └── settings/     # Role & permissions viewer
├── components/
│   ├── ui/               # ShadCN UI primitives
│   ├── layout/           # Sidebar, Header, AuthGuard
│   ├── dashboard/        # Stats cards, charts, widgets
│   ├── projects/         # Table, detail modal
│   ├── leads/            # Lead card, new lead modal
│   └── creators/         # Creator card, creator form
├── hooks/                # TanStack Query data hooks
├── lib/
│   ├── mock-data.ts      # All mock data
│   ├── permissions.ts    # RBAC permission matrix + nav config
│   └── providers.tsx     # QueryClient + Toaster setup
├── store/
│   ├── auth-store.ts     # Zustand auth (persisted to localStorage)
│   └── app-store.ts      # Zustand UI state (sidebar open/close)
└── types/
    └── index.ts          # Shared TypeScript types
```

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you will be redirected to the login page.

### Demo Users

| Name | Role | Access |
|---|---|---|
| Alex Johnson | Super Admin | Full access to everything |
| Maria Chen | Admin | All modules, no delete, view-only settings |
| Jake Smith | Agent | Leads-focused, limited project/creator access |

No passwords required — demo with mock data only.

---

## Build

```bash
npm run build
npm start
```
