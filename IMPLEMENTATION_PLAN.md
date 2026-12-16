# Shopora – Implementation Plan

## Project Overview
Shopora is a full-featured, production-style E-commerce platform built with React, TypeScript, Vite, Tailwind CSS, and Supabase. It includes a customer-facing storefront and a protected Admin Management Dashboard.

## Technology Stack
- Frontend: React.js, TypeScript, Vite, Tailwind CSS, React Router DOM v6
- Data fetching: TanStack Query v5
- State: Zustand (cart/UI), React Context only where clearly beneficial
- Backend/DB: Supabase (PostgreSQL, Auth, Storage, RLS)
- Forms: React Hook Form + Zod
- Analytics: Recharts
- Notifications: React Hot Toast
- Icons: Lucide React
- Dates: date-fns
- Testing: Vitest, React Testing Library, Playwright
- Lint/Format: ESLint, Prettier

## Folder Structure
src/app – Vite entry & router config
src/assets – static assets
src/components/common – reusable UI (buttons, inputs, cards, badges, skeletons, toasts)
src/components/layout – navigation, footer, page shells
src/components/products – product cards, galleries, filters
src/components/cart – cart drawer, mini cart
src/components/forms – shared form fields
src/components/admin – admin-specific components (tables, charts wrappers)
src/features/auth – auth services, hooks, forms
src/features/products – product services, hooks
src/features/categories – category services, hooks
src/features/cart – Zustand store, sync logic
src/features/wishlist – wishlist services/hooks
src/features/checkout – checkout steps, order placement
src/features/orders – order services/hooks, tracking
src/features/reviews – review services/hooks
src/features/admin – admin services, hooks, RBAC helpers
src/features/analytics – analytics services/hooks
src/hooks – shared custom hooks
src/layouts – customer & admin layout wrappers
src/lib – supabase client, utils, query client
src/pages/public – homepage, shop, product detail, search, about, contact
src/pages/auth – login, register, forgot-password, reset-password
src/pages/customer – account, wishlist, cart, checkout, orders
src/pages/admin – dashboard, products, categories, orders, customers, inventory, coupons, analytics, settings
src/types – TypeScript type definitions
src/utils – formatting, validation helpers, constants
supabase/migrations – SQL migrations
supabase/seed.sql – realistic seed data
tests/unit – Vitest unit tests
tests/e2e – Playwright E2E tests

## Development Phases
1. PHASE 1 – Project Initialization (workspace inspect, Vite init, deps, Tailwind, routing, lint, folder structure)
2. PHASE 2 – UI Foundation (design system, shared components, nav, footer, layouts)
3. PHASE 3 – Database & Auth (Supabase config, migrations, RLS, seed data, auth, protected routes, RBAC)
4. PHASE 4 – Customer Shopping Experience (homepage, product listing, search, product details, reviews, wishlist, cart)
5. PHASE 5 – Checkout & Orders (multi-step checkout, addresses, coupon validation, sandbox payment, order placement, history, tracking)
6. PHASE 6 – Admin Dashboard (analytics, product CRUD, categories, orders, customers, inventory, coupons, settings)
7. PHASE 7 – Testing & Optimization (unit tests, E2E tests, bug fixes, performance, responsive, security)
8. PHASE 8 – Documentation & Delivery (README, SETUP_GUIDE, TESTING_GUIDE, CHANGELOG, PROJECT_STATUS, env docs)

## Acceptance Criteria
- App runs locally via `npm run dev`
- Production build succeeds via `npm run build`
- TypeScript typecheck passes (`npm run typecheck`)
- ESLint passes (`npm run lint`)
- Unit tests pass (`npm run test`)
- Playwright E2E tests pass (`npm run test:e2e`)
- Supabase schema, migrations, RLS policies implemented
- No placeholder buttons / no fake frontend-only data for persistent features
