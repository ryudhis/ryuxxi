# Cinema Ticket Booking System

A full-stack, Next.js 14+ (App Router) cinema ticket booking web application built with strict separation of concerns, modern "Warm Minimalism" aesthetic, and an in-memory database mock.

## Architectural Trade-offs & Decisions

1. **In-Memory Mock Database**: 
   Since a real database was not provided, data is loaded from `dummy/*.json` into a global state (`lib/db.ts`). This allows persistence across hot-reloads during Next.js development server running.
2. **Server-Side API Business Logic**: 
   All critical business logic like dynamic pricing and "Gap Rule" validation are fully enforced on the server-side via API routes (`/api/bookings`, etc.) to prevent malicious payloads from the client.
3. **Session Management**: 
   Since we have a mock DB, session management utilizes a simple HTTP-only cookie (`session_user_id`) to track the logged-in user. This allows smooth server-side and client-side authentication checks.
4. **Isomorphic Utility Logic**:
   The `lib/pricing.ts` and `lib/gapRule.ts` functions are built isomorphically, allowing the client-side to do instantaneous "real-time" previews of pricing and gap rule checks before sending the final request to the identical server-side logic for strict validation.
5. **State Management**:
   Zustand is utilized (`useAuthStore`, `useBookingStore`) due to its minimalistic boilerplate compared to Redux, which makes managing global app state extremely efficient in smaller Next.js projects.

## Warm Minimalism Palette

The UI utilizes a "Warm Minimalism" aesthetic strictly configured through Tailwind CSS v4 variables in `globals.css`:
- **Background (Soft Cream)**: `#FAF9F6`
- **Text (Charcoal)**: `#333333`
- **Primary (Warm Taupe)**: `#8C7A6B`
- **Primary Foreground**: `#FFFFFF`
- **Card**: `#FFFFFF`
- **Border**: `#E5E0D8`
- **Muted**: `#F2EFE9`
- **Muted Foreground**: `#736B63`
- **Accent**: `#D9CBB8`

**Typography**: `Inter` from Google Fonts.

## Icon Library
Icons are sourced exclusively from **[Lucide React](https://lucide.dev/)**. Emojis and raw SVGs are explicitly avoided in the UI.

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Run the development server:**
   ```bash
   npm run dev
   ```
3. **Open the browser:**
   Navigate to `http://localhost:3000`.

*Note: You can log in using any username from `dummy/users.json` (e.g., username: `rina`, password: `rina123`).*

## Future Improvements
- **Database Integration**: Swap the `lib/db.ts` mock for a real ORM like Prisma paired with PostgreSQL.
- **Robust Auth**: Implement NextAuth.js (Auth.js) with JWTs and proper password hashing (bcrypt).
- **Payment Gateway**: Integrate Stripe or Midtrans for handling actual transactions in the `app/api/bookings` endpoint.
- **Real-time Seat Updates**: Integrate WebSockets or Server-Sent Events (SSE) to update the seat map live if multiple users are booking simultaneously.
