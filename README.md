# Car Wash Booking Platform — Frontend

A modern, responsive, location-based car wash booking platform built with Next.js, React, TypeScript, and Tailwind CSS.

The frontend connects to the existing Express 5 and MongoDB backend and provides three role-based experiences: Customer, Branch, and Admin.

---

# 1. Technology Stack

- Next.js (App Router)
- React
- TypeScript (Strict Mode)
- Tailwind CSS
- React Hook Form
- Zod
- TanStack Query
- Axios
- shadcn/ui
- Lucide React
- Stripe Checkout

# 2. User Roles

The frontend supports exactly three roles.

### Customer
- Discover nearby car wash branches.
- Explore services and prices.
- Manage vehicles.
- Book appointments.
- Pay through Stripe Checkout.
- Track bookings.
- Manage reviews and ratings.
- Manage personal profile.

### Branch
- Manage branch information.
- Manage branch-specific services and pricing.
- Configure operating hours and availability.
- Manage incoming bookings.
- Update booking statuses.
- View branch revenue and statistics.
- View payment history.

### Admin
- Manage customers.
- Create and manage branches.
- Manage branch accounts.
- Manage global services and categories.
- Manage branch services.
- Manage all bookings.
- Manage payments and refunds.
- Moderate reviews.
- View platform analytics.
- Manage platform settings.

# 3. Frontend Project Structure

```text
carwash-client/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── services/
│   │   │   ├── branches/
│   │   │   ├── about/
│   │   │   └── contact/
│   │   │
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   │
│   │   ├── (customer)/
│   │   │   └── customer/
│   │   │       ├── dashboard/
│   │   │       ├── profile/
│   │   │       ├── vehicles/
│   │   │       ├── bookings/
│   │   │       ├── payments/
│   │   │       └── reviews/
│   │   │
│   │   ├── (branch)/
│   │   │   └── branch/
│   │   │       ├── dashboard/
│   │   │       ├── profile/
│   │   │       ├── services/
│   │   │       ├── availability/
│   │   │       ├── bookings/
│   │   │       └── payments/
│   │   │
│   │   ├── (admin)/
│   │   │   └── admin/
│   │   │       ├── dashboard/
│   │   │       ├── customers/
│   │   │       ├── branches/
│   │   │       ├── services/
│   │   │       ├── bookings/
│   │   │       ├── payments/
│   │   │       ├── refunds/
│   │   │       ├── reviews/
│   │   │       ├── analytics/
│   │   │       └── settings/
│   │   │
│   │   ├── payment/
│   │   │   ├── success/
│   │   │   └── cancel/
│   │   │
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   └── not-found.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── shared/
│   │   ├── layouts/
│   │   ├── forms/
│   │   ├── tables/
│   │   └── dashboard/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── branches/
│   │   ├── services/
│   │   ├── vehicles/
│   │   ├── bookings/
│   │   ├── availability/
│   │   ├── payments/
│   │   ├── reviews/
│   │   ├── notifications/
│   │   ├── customers/
│   │   └── analytics/
│   │
│   ├── hooks/
│   ├── lib/
│   │   ├── axios.ts
│   │   ├── query-client.ts
│   │   └── utils.ts
│   │
│   ├── providers/
│   ├── types/
│   ├── validators/
│   ├── constants/
│   └── middleware.ts
│
├── .env.local
├── .gitignore
├── next.config.ts
├── package.json
└── README.md
```

# 4. Public Website Design

## Homepage

Sections:
- Responsive navigation bar.
- Hero section with booking call-to-action.
- Search branches by city or area.
- Nearby branches.
- Popular car wash services.
- How the booking process works.
- Why choose our platform.
- Customer reviews.
- Footer.

## Services

- Service listing.
- Service categories.
- Service images.
- Service descriptions.
- Service duration.
- Starting prices where applicable.

## Branch Discovery

- Branch listing.
- Search by city and area.
- Nearby branch discovery.
- Branch cards with images, location, contact and rating.
- Branch details.
- Available services and branch-specific prices.
- Operating hours.

# 5. Customer Dashboard

### Dashboard Overview
- Total bookings.
- Upcoming bookings.
- Completed bookings.
- Cancelled bookings.
- Recent bookings.
- Payment history summary.

### Profile Management
- View profile.
- Update personal information.
- Change password.

### Vehicle Management
- Add vehicle.
- Edit vehicle.
- Delete vehicle.
- View registered vehicles.

### Booking Management
- Find branches.
- Select branch.
- Select service.
- Select vehicle.
- Select date.
- Select available time slot.
- Review booking details.
- Confirm booking.
- View booking details.
- Cancel eligible bookings.
- Track booking status.

### Payment Management
- Stripe Checkout.
- Payment success and failure handling.
- Payment history.
- Transaction details.

### Reviews
- Submit ratings.
- Write reviews for completed bookings.
- View submitted reviews.

# 6. Branch Dashboard

### Dashboard Overview
- Total bookings.
- Today's bookings.
- Pending bookings.
- Completed bookings.
- Branch revenue.
- Popular services.
- Recent bookings.

### Branch Profile
- Update branch name.
- Update logo and cover image.
- Update description.
- Update contact information.
- Update address and location.

### Service Management
- View available global services.
- Enable or disable services.
- Update branch-specific prices where permitted.
- View service duration.

### Availability Management
- Configure operating days.
- Set opening and closing times.
- Configure appointment slots.
- Manage unavailable dates and holidays.
- View availability calendar.

### Booking Management
- View branch bookings.
- Search and filter bookings.
- View customer details.
- View vehicle information.
- Confirm eligible bookings.
- Update booking status.
- Cancel eligible bookings.
- View booking details.

### Financial Management
- View branch revenue.
- View payment history.
- View transaction details.

# 7. Admin Dashboard

### Dashboard Overview
- Total customers.
- Total branches.
- Active branches.
- Total bookings.
- Today's bookings.
- Completed bookings.
- Cancelled bookings.
- Verified revenue.
- Monthly revenue.
- Branch-wise revenue.
- Popular services.
- Recent bookings.

### Customer Management
- List customers.
- Search customers.
- View customer details.
- Activate or deactivate accounts.

### Branch Management
- List branches.
- Create branch.
- Edit branch.
- Manage branch accounts.
- Activate or deactivate branches.
- View branch details.

### Service Management
- Manage service categories.
- Create global services.
- Edit services.
- Delete services.
- Manage service images and duration.
- View branch service availability.

### Booking Management
- View all bookings.
- Search and filter.
- View booking details.
- Manage booking status where permitted.

### Payment and Refund Management
- View all payments.
- Search transactions.
- View payment details.
- Process eligible refunds.
- View refund history.

### Review Management
- View all reviews.
- Moderate reviews.
- Manage inappropriate content.

### Analytics
- Platform revenue.
- Monthly revenue.
- Branch performance.
- Popular services.
- Booking statistics.

### Platform Settings
- Manage available platform configurations.

# 8. Booking Workflow

The customer booking process must follow this sequence:

1. Discover branches.
2. Select a branch.
3. View branch services.
4. Select a service.
5. Select a registered vehicle.
6. Select an available date.
7. Select an available time slot.
8. Review booking information.
9. Create booking through the backend.
10. Start Stripe Checkout.
11. Complete payment.
12. Verify payment through backend webhook.
13. Display the verified booking status.
14. Allow the customer to view booking details.

Important: The frontend must never independently mark a booking as paid or confirmed. The backend payment verification is authoritative.

# 9. UI/UX Design Guidelines

### Design Direction

Create a modern, premium automotive service experience.

- Clean and minimal interface.
- Professional automotive-inspired branding.
- White and light-gray backgrounds.
- Dark navy or charcoal text.
- One consistent accent color.
- Rounded cards and subtle shadows.
- Clear typography.
- Consistent spacing.
- Responsive layouts.

### Public Website

- Visually attractive hero section.
- High-quality car wash imagery.
- Clear service cards.
- Branch discovery experience.
- Simple booking call-to-action.

### Dashboards

- Sidebar navigation.
- Top navigation bar.
- Profile dropdown.
- Dashboard statistics cards.
- Data tables.
- Search and filters.
- Pagination.
- Status badges.
- Confirmation dialogs.
- Responsive mobile navigation.

### Shared UI Components

- Button.
- Input.
- Select.
- Textarea.
- Dialog.
- Dropdown.
- Data table.
- Pagination.
- Status badge.
- Card.
- Skeleton.
- Empty state.
- Error state.
- Loading indicator.
- Toast notification.
- Confirmation dialog.

# 10. Frontend Architecture and Development Rules

- Use TypeScript strict mode.
- Avoid `any`.
- Use feature-based architecture.
- Keep reusable components inside `components/`.
- Keep business-specific components inside `features/`.
- Define API response and entity types.
- Use Zod for frontend form validation.
- Use React Hook Form for forms.
- Use Axios for API requests.
- Use TanStack Query for server state.
- Use shared authentication state.
- Implement role-based navigation.
- Protect private routes.
- Handle API errors consistently.
- Use reusable loading and error states.
- Keep backend business logic on the backend.
- Never trust frontend prices, roles, payment statuses or booking availability.

# 11. Frontend Development Order

## Phase 1: Project Foundation
- Initialize Next.js.
- Configure TypeScript.
- Configure Tailwind CSS.
- Configure fonts and global styles.
- Configure aliases.
- Install dependencies.
- Configure shadcn/ui.
- Create shared UI components.

## Phase 2: Application Architecture
- Create project folder structure.
- Define shared types.
- Define feature types.
- Configure Axios.
- Configure TanStack Query.
- Configure providers.
- Configure environment variables.

## Phase 3: Error and Loading Infrastructure
- Global error page.
- Route-level error pages.
- Global not-found page.
- Loading pages.
- Reusable skeletons.
- Empty states.

## Phase 4: Authentication
- Define authentication types.
- Create Zod validation schemas.
- Create authentication API services.
- Build login form.
- Build registration form.
- Implement session management.
- Implement logout.
- Implement protected routes.
- Implement role-based navigation.
- Test authentication.

## Phase 5: Public Website
- Public layout.
- Navbar and footer.
- Homepage.
- Service listing.
- Service details.
- Branch listing.
- Nearby branch discovery.
- Branch details.
- Responsive design.

## Phase 6: Customer Dashboard
- Customer layout.
- Dashboard overview.
- Profile management.
- Vehicle management.
- Booking flow.
- Payment checkout.
- Booking history.
- Booking details.
- Payment history.
- Reviews.

## Phase 7: Branch Dashboard
- Branch layout.
- Dashboard overview.
- Branch profile.
- Service management.
- Service pricing.
- Availability management.
- Booking management.
- Booking details.
- Revenue statistics.
- Payment history.

## Phase 8: Admin Dashboard
- Admin layout.
- Dashboard overview.
- Customer management.
- Branch management.
- Service categories.
- Global services.
- Branch services.
- Booking management.
- Payment management.
- Refund management.
- Review moderation.
- Analytics.
- Platform settings.

## Phase 9: Final Integration and Testing
- Integrate all APIs.
- Test all role-based access.
- Test complete customer booking workflow.
- Test Stripe Checkout.
- Test payment success and failure.
- Test booking cancellation.
- Test refund workflow.
- Test branch data isolation.
- Test loading and error states.
- Test responsive layouts.
- Fix bugs.
- Optimize performance.

# 12. Backend API Integration

Backend base URL:

`http://localhost:5000/api/v1`

Frontend environment:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

Connect the frontend to the existing backend modules:

| Feature | Backend module |
|---|---|
| Authentication | Users |
| Branch discovery | Branches |
| Service listing | Services |
| Branch pricing | Branch Services |
| Vehicle management | Vehicles |
| Booking process | Bookings |
| Available slots | Availability |
| Checkout | Payments |
| Reviews | Reviews |
| Dashboard | Dashboard |
| Notifications | Notifications |

Use the actual backend endpoint definitions and response structures when implementing each feature.

# 13. Final Project Completion Checklist

- [ ] Public website completed.
- [ ] Customer authentication completed.
- [ ] Branch authentication completed.
- [ ] Admin authentication completed.
- [ ] Customer dashboard completed.
- [ ] Branch dashboard completed.
- [ ] Admin dashboard completed.
- [ ] Branch discovery completed.
- [ ] Vehicle management completed.
- [ ] Booking workflow completed.
- [ ] Stripe Checkout integrated.
- [ ] Payment result handling completed.
- [ ] Availability management completed.
- [ ] Booking management completed.
- [ ] Review system completed.
- [ ] Analytics integrated.
- [ ] Notifications integrated.
- [ ] Responsive design completed.
- [ ] All frontend and backend integrations tested.
- [ ] Production build verified.

---

# Final Project Goal

Deliver a professional, responsive, production-style multi-branch car wash booking platform.

Customers can discover nearby branches, explore services, schedule appointments and pay online.

Branches can independently manage their services, availability, bookings and financial information.

Admins have centralized control over the entire platform.

The frontend must integrate with the existing backend without duplicating or bypassing its business rules.