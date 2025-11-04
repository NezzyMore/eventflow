# Project Context: EventFlow

## 1. Core Objective

**EventFlow** is a modern, full-stack event management platform. **Organizers** can create, publish, and manage events. **Attendees** can discover, book, and pay for tickets to these events.

The **MVP (Minimum Viable Product)** is strictly focused on establishing a clean, secure, and robust **event creation and booking flow** using the defined database schema and **RLS** policies.

---

## 2. Technology Stack

| Component           | Technology                   | Role                                                                                       |
| :------------------ | :--------------------------- | :----------------------------------------------------------------------------------------- |
| **Framework**       | **Next.js 14+**              | App Router for routing and rendering.                                                      |
| **Backend Logic**   | **Next.js Server Actions**   | Primary method for all data mutations (inserts, updates) to Supabase.                      |
| **Database**        | **Supabase (PostgreSQL)**    | Primary persistence layer, enforcing schema and security.                                  |
| **Auth**            | **Supabase Auth**            | Handles user sign-up, login, and session management.                                       |
| **File Storage**    | **Supabase Storage**         | Hosts media files (avatars, event images).                                                 |
| **UI Library**      | **Shadcn UI & Tailwind CSS** | Component library and styling framework.                                                   |
| **Client State**    | **Zustand**                  | Global state management for lightweight client data (e.g., the authenticated user object). |
| **Package Manager** | **pnpm**                     | Used for dependency management.                                                            |

---

## 3. Supabase Database Schema

This schema serves as the single source of truth, enforced by PostgreSQL data types and constraints.

### Custom Types (ENUMs)

These custom types ensure strong data integrity across the application:

-   **`user_role`**: (`attendee`, `organizer`, `admin`)
-   **`event_status`**: (`draft`, `published`, `cancelled`, `completed`, `postponed`)
-   **`booking_status`**: (`pending`, `confirmed`, `cancelled`, `refunded`)
-   **`payment_status`**: (`pending`, `completed`, `failed`, `refunded`)
-   **`payment_method`**: (`mpesa`, `stripe`)
-   **`currency`**: (`KES`, `USD`)

### Core Tables

| Table              | Primary Columns & Foreign Keys                                                                                                                                                                                         | Denormalization & Notes                                                                                        |
| :----------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------- |
| **`auth.users`**   | (Supabase Built-in)                                                                                                                                                                                                    | Core authentication data (email, password hash).                                                               |
| **`profiles`**     | **`id`** (PK, FK to `auth.users.id`)<br/>`full_name` (text)<br/>`role` (user_role)                                                                                                                                     | Stores public profile data. A new row is **automatically created by a trigger** on successful signup.          |
| **`categories`**   | `id` (PK), `name` (text), `slug` (text)                                                                                                                                                                                | Simple lookup table for event classification.                                                                  |
| **`events`**       | `id` (PK)<br/>**`organizer_id`** (FK to `profiles.id`)<br/>**`category_id`** (FK to `categories.id`)<br/>`status` (event_status)<br/>`location` (jsonb)<br/>`virtual_details` (jsonb)                                  | No denormalized organizer name (must use **JOIN**). Ticket counts must be calculated from `ticket_types`.      |
| **`ticket_types`** | `id` (PK)<br/>**`event_id`** (FK to `events.id`)<br/>`price` (numeric)<br/>`quantity` (int)<br/>`sold` (int)                                                                                                           | Defines ticket inventory. `sold` must be less than or equal to `quantity`.                                     |
| **`bookings`**     | `id` (PK)<br/>**`event_id`** (FK to `events.id`)<br/>**`user_id`** (FK to `profiles.id`)<br/>**`ticket_type_id`** (FK to `ticket_types.id`)<br/>`booking_reference` (text, UNIQUE)<br/>`user_name`, `ticket_type_name` | **CRITICAL DENORMALIZATION:** User name/ticket type name are stored here for **historical receipt integrity**. |
| **`payments`**     | `id` (PK)<br/>**`booking_id`** (FK to `bookings.id`)<br/>**`user_id`** (FK to `profiles.id`)<g_status` (payment\_status)<br/>`transaction_id` (text, UNIQUE)                                                           | Tracks payment attempts (**One-to-Many**: Booking to Payments). Payment status dictates the Booking status.    |

---

## 4. Key Logic & Business Rules

### Authentication and Profile Creation

-   User signs up via Supabase Auth (creates a row in `auth.users`).
-   A **Trigger Function** (`handle_new_user`) instantly copies the new user's `id` into `public.profiles` to create the default profile (role: 'attendee').

### Booking and Fulfillment Flow

-   Attendee commits to a purchase.
-   A **`booking`** row is created with `status: 'pending'`.
-   A **`payment`** row is created, linked to the `booking_id`, with `status: 'pending'`.
-   User is directed to payment gateway (M-Pesa/Stripe).
-   Payment success or failure is communicated via a **Webhook** (secure Next.js API Route).
-   The webhook handler securely updates the `payment.status` and subsequently the associated **`booking.status`** to `'confirmed'` (or `'failed'`).

### Row Level Security (RLS) Rules

RLS is **ENABLED** on all relevant tables to enforce security at the database level.

| Table                   | Operation              | Condition (Using `auth.uid()`)           | Roles                   |
| :---------------------- | :--------------------- | :--------------------------------------- | :---------------------- |
| **`profiles`**          | `SELECT`               | `TRUE`                                   | `anon`, `authenticated` |
|                         | `UPDATE`               | `auth.uid() = id`                        | `authenticated`         |
| **`events`**            | `SELECT` (Public)      | `status = 'published'`                   | `anon`, `authenticated` |
|                         | `INSERT/UPDATE`        | `auth.uid() = organizer_id`              | `authenticated`         |
| **`bookings`**          | `SELECT/INSERT/UPDATE` | `auth.uid() = user_id`                   | `authenticated`         |
| **`payments`**          | `SELECT/INSERT`        | `auth.uid() = user_id`                   | `authenticated`         |
| **`Database Triggers`** | `handle_updated_at`    | Automatic on **all tables** on `UPDATE`. | N/A (Security Definer)  |

---

## 5. Next.js Project Structure

-   `/app/api/webhooks/` - Contains secure **Next.js API Routes** for external services (like Stripe/M-Pesa webhooks).
-   `/app/actions/` - **Primary location for Server Actions** for all authenticated CRUD operations (e.g., `createEvent`, `updateProfile`).
-   `/lib/supabase/` - Contains dedicated Supabase client instances: `client.ts` (Client Components), `server.ts` (Server Components/Actions), and potentially an admin client for webhooks.
-   `/store/` - Zustand store definitions (e.g., `useAuthStore` for session).
-   `/components/ui/` - Shadcn UI components.

---

## 6. Project Notes and Exclusions

### Repository Instructions

**Always exclude the `node_modules` directory** from file transfers, backups, or git operations. Dependencies should be restored via `pnpm install`.

### Future Goals (Post-MVP)

-   **Gemini API Integration:** AI-powered event description generation, tag suggestions, and sentiment analysis.
