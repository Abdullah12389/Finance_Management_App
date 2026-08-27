# Fincan 📊

Fincan is a financial management and analytics dashboard designed to help companies track their current balance, log one-time or recurring payments, and visualize their cash burn rate over time. 

## 🏗️ App Architecture

Fincan is built using a modern full-stack JavaScript architecture, leveraging the **Next.js App Router** for both the frontend UI and backend API routes.

*   **Frontend (Client)**: React components built with Tailwind CSS. State management and data fetching are handled via React Hooks and Axios. Key components include `BalanceCard`, `CashBurnChart`, `PaymentForm`, and `PaymentsTab` living in `src/app/components`.
*   **Backend (API)**: Next.js Route Handlers (`src/app/api/...`) act as the backend server. They handle requests for company data, payment processing, and complex analytics calculations (like the cash burn timeline).
*   **Data Access Layer**: Prisma ORM (`src/lib/prisma.ts`) acts as the bridge between the API routes and the database, providing a strongly-typed database client.
*   **Current State Management**: Authentication and session state are currently handled via a simple `company_token` stored in HTTP-only cookies.

## 🛠️ Technical Specifications

*   **Framework**: [Next.js](https://nextjs.org/) (App Router)
*   **Language**: TypeScript
*   **Database ORM**: [Prisma](https://www.prisma.io/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **HTTP Client**: Axios (for frontend-to-backend communication)
*   **Icons**: `react-icons`

### Directory Structure Highlights
*   `/src/app/api/`: Contains all backend REST endpoints (`/company`, `/payment`, `/analytics/cash-burn`).
*   `/src/app/components/`: Reusable modular UI components.
*   `/src/app/dashboard/`: The main authenticated application view.
*   `/prisma/`: Database schema and migration files.

---

## 🚀 Where to Next? (Project Roadmap)

The current version serves as a robust MVP. The next phases of development will focus on security, cloud synchronization, and expanding the operational scope of the application.

### 1. Authentication & Security (Google Sign-In)
*   **Implement NextAuth.js (Auth.js)**: Replace the current manual cookie-based `company_token` system with standard OAuth2.
*   **Google OAuth Integration**: Allow users to register and log in seamlessly using their Google Workspace accounts.
*   **Role-Based Access Control (RBAC)**: Differentiate between Admin (can edit balance/payments) and Viewer (can only see analytics) roles.

### 2. Cloud Database & Synchronization
*   **Database Migration**: Transition the local development database to a managed cloud PostgreSQL provider (e.g., Supabase, Vercel Postgres, or Neon).
*   **Real-time Sync**: Ensure that when multiple users in the same company are logged in, updates to balances or new payments reflect instantly across clients.

### 3. Expanded Data Models (Employees & Projects)
To provide a clearer picture of *where* the cash is burning, the Prisma schema will be expanded to include:
*   **Employees**: 
    *   Track individual salaries, benefits, and payroll schedules.
    *   Automatically link employee payroll to the recurring payments engine.
*   **Projects**: 
    *   Attribute specific payments and income to distinct projects.
    *   Calculate project-specific ROI and cash burn to see which initiatives are profitable.

---

## 💻 Getting Started (Local Development)

First, install the dependencies:
```bash
npm install