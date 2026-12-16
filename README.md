# Aldermoor University Student Portal

A full-stack student management portal built for a fictional university as part of an internship selection project. The platform brings essential academic and administrative workflows into a centralized digital environment, allowing students to manage their academic activities while administrators oversee university operations.

Built using **Next.js, TypeScript, Tailwind CSS, Supabase, PostgreSQL, and the Groq API**, the application combines role-based access control, academic record management, simulated payment workflows, and an AI-powered student support assistant.

## Overview

The Aldermoor University Portal is designed to simplify common university processes and reduce dependency on manual administrative workflows.

The platform addresses several key requirements:

- **How can students access academic information?** — Centralized dashboards, student profiles, term-wise results, SGPA and CGPA information.
- **How can academic processes be managed?** — Re-examination registration, photocopy requests, revaluation applications, and result publication.
- **How can payments be tracked?** — Simulated fee payments, transaction history, payment status, and printable receipts.
- **How can students communicate with the administration?** — Notices, support tickets, and ticket replies.
- **How can students access assistance?** — An AI-powered chatbot for university-related queries.
- **How can administrators manage operations?** — Dedicated administrative dashboards for student records, results, notices, payments, and applications.

---

## Features

### Student Portal

- Student authentication and dashboard.
- Student profile with editable contact information.
- Academic results organized by semester.
- SGPA and CGPA display.
- Failed-subject identification.
- Re-examination eligibility and registration workflow.
- Simulated payment gateway with success and failure scenarios.
- Payment history and printable receipts.
- Notices with category filtering and important notices highlighted.
- Support ticket creation and replies.
- Photocopy application submission.
- Revaluation application submission.
- Result PDF downloads.
- Password reset through email verification.
- AI-powered student support chatbot.

### Admin Portal

- Dedicated administrator authentication and dashboard.
- Overview statistics and activity feed.
- Student search, filtering, profile management, and account suspension.
- Result entry with server-calculated grades.
- Draft and published result management.
- Notice creation, editing, deletion, scheduling, and expiry.
- Support ticket management and replies.
- Ticket status updates.
- Re-examination registration management.
- Payment and transaction management.
- Photocopy and revaluation application processing.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript |
| Styling | Tailwind CSS 3 |
| UI Components | Radix primitives, custom shadcn/ui-style components |
| Icons | Lucide React |
| Backend | Next.js Server Actions and Route Handlers |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth, `@supabase/ssr` |
| Database Security | PostgreSQL Row Level Security |
| Validation | Zod |
| PDF Generation | pdf-lib |
| Runtime AI | Groq API, Llama model |
| Deployment | Vercel |

---

## Architecture & Application Structure

The application follows a full-stack Next.js architecture, with server-side operations handling authentication, authorization, validation, and database interactions.

```text
                 Student / Administrator
                           |
                           v
                 Next.js Application
                  (App Router + UI)
                           |
             +-------------+-------------+
             |                           |
             v                           v
       Authentication              Application UI
       Supabase Auth             Student / Admin Portal
             |                           |
             +-------------+-------------+
                           |
                           v
                 Server Actions &
                  Route Handlers
                           |
             +-------------+-------------+
             |             |             |
             v             v             v
         Supabase       Business       Groq API
        PostgreSQL       Logic        AI Chatbot
             |
             v
       Row Level Security
```

### Project Structure

```text
app/
  login/
  admin/login/
  forgot-password/
  reset-password/
  auth/callback/
  student/
  admin/
  api/
    chat/
    results/pdf/
  actions/

components/
  UI primitives
  Application layouts
  Forms
  Chat widget

lib/
  Supabase clients
  Authentication guards
  Grade calculations
  Fee calculations
  Validation schemas
  FAQ configuration

supabase/
  migrations/
    0001_schema.sql

scripts/
  seed.mjs

middleware.ts
```

---

## Demo Access

The application includes predefined demo accounts to allow reviewers to explore the student and administrator workflows.

| Role | Login ID | Password |
|---|---|---|
| Student | `AU25CS001` | `Student@123` |
| Student | `AU25CS003` | `Student@123` |
| Student | `AU25BA001` | `Student@123` |
| Administrator | `ADMIN01` | `Admin@12345` |

Use the **Demo Login** option on the respective login page to access the demonstration accounts.

### Demo Account Scenarios

- `AU25CS001`: Includes failed subjects, a paid photocopy application, and open support tickets.
- `AU25CS003`: Includes a failed payment scenario that can be retried.
- `AU25BA001`: Includes a pending re-examination payment scenario.
- `ADMIN01`: Provides access to administrative management features.

All 40 seeded student accounts (`AU25CS001–020` and `AU25BA001–020`) share the same demo password.

BBA Semester 3 results are seeded as unpublished drafts. They become visible to students only after an administrator publishes them through the Results section.

### Demo Data and Contact Information Disclaimer

The portal contains sample student records and demonstration data intended to showcase the application's functionality. Although Aldermoor University is fictional, some contact details, including phone numbers and email addresses in the demonstration dataset, may coincidentally correspond to actual individuals.

**Please do not use the WhatsApp or Gmail communication options to contact individuals whose details appear in the demo data.** The information is provided for demonstration purposes only and should not be treated as permission to initiate communication.

If you wish to test communication-related functionality, please replace the existing contact details with your own phone number or email address before proceeding. Alternatively, use contact details for which you have explicit permission.

Please handle all displayed contact information responsibly. The project is a demonstration environment and does not guarantee the accuracy, ownership, or availability of sample contact details.

### Password Reset Testing

The seeded email addresses use fictional `.example` domains and are not intended to receive actual emails.

To test the password-reset workflow:

1. Open Supabase Authentication → Users.
2. Update the email address of a demo account to an email address you control.
3. Update the corresponding email in the `public.users` table.
4. Use the Forgot Password option on the login page.
5. Follow the password-reset link received in your inbox.

---

## Local Setup

### Prerequisites

- Node.js 20.6 or later.
- npm.
- A Supabase account and project.
- A Groq API key for chatbot functionality.

### 1. Clone the Repository

```bash
git clone https://github.com/Khwaish-Shah0207/Aldermoor-Portal.git
cd Aldermoor-Portal
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Create a Supabase Project

1. Visit [Supabase](https://supabase.com/) and create a new project.
2. Open Project Settings → API.
3. Copy the Project URL, anon public key, and service role key.
4. Open Authentication → Sign In / Providers → Email.
5. Keep Email authentication enabled and disable public sign-ups, since accounts are created through the seed script or administrators.
6. Under Authentication → URL Configuration, configure the local application URL and the required authentication callback URL.

For local development, use:

```text
http://localhost:3000
```

Add the following redirect URL:

```text
http://localhost:3000/auth/callback
```

### 4. Configure the Database

Open the Supabase SQL Editor and execute:

```text
supabase/migrations/0001_schema.sql
```

This migration creates the required database tables, indexes, and Row Level Security policies.

Run it once on a fresh Supabase project.

### 5. Configure Environment Variables

Create a `.env.local` file in the project root using `.env.example` as a reference.

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=llama-3.3-70b-versatile

NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser-safe Supabase public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side database operations requiring elevated privileges |
| `GROQ_API_KEY` | Authentication for the runtime AI chatbot |
| `GROQ_MODEL` | Optional chatbot model configuration |
| `NEXT_PUBLIC_SITE_URL` | Application URL used when generating password-reset links |

**Important:** Never commit `.env.local` or expose service-role and Groq API keys in client-side code.

If the required Supabase environment variables are missing, the application displays a setup page identifying the missing configuration.

### 6. Seed the Database

Run:

```bash
npm run seed
```

The seed script creates:

- 1 administrator account.
- 40 student accounts.
- Sample academic results.
- Notices.
- Support tickets.
- Payment records.
- Other demonstration data.

The seed script is idempotent and can safely be executed again.

### 7. Start the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## AI Chatbot Configuration

The student support chatbot uses the Groq API to generate responses to university-related queries.

### Setup

1. Create an API key through [Groq Console](https://console.groq.com/keys).
2. Add the key to `.env.local`:

```env
GROQ_API_KEY=your-groq-api-key
```

3. Configure the desired model:

```env
GROQ_MODEL=llama-3.3-70b-versatile
```

4. Restart the development server.

The chatbot uses the university FAQ configuration in `lib/faq.ts`, along with published notices, to provide relevant responses.

The API key is accessed exclusively through server-side code and is never exposed to the browser.

The chatbot is designed not to invent student-specific marks, payment details, or registration information.

---

## Deployment

The application can be deployed using Vercel.

### Deploying to Vercel

1. Push the project repository to GitHub.
2. Open [Vercel](https://vercel.com/) and import the GitHub repository.
3. Select Next.js as the framework, if not detected automatically.
4. Configure the required environment variables under Project Settings → Environment Variables.
5. Deploy the application.
6. Copy the deployed application URL.
7. Open Supabase → Authentication → URL Configuration.
8. Update the Site URL and add the deployed application's authentication callback URL.

Ensure that all required Supabase and Groq credentials are configured in the Vercel environment.

---

## Security Implementation

Security and access control are handled through Supabase Auth, server-side authorization checks, and PostgreSQL Row Level Security.

### Authentication

- Supabase Auth manages user authentication.
- Sessions are maintained using HTTP-only cookies through `@supabase/ssr`.
- Middleware refreshes and validates sessions.
- Passwords are securely managed by Supabase Auth.
- Suspended accounts are prevented from logging in and accessing protected routes.

### Authorization

- Student and administrator roles are stored in `public.users`.
- Protected layouts and Server Actions use server-side authorization guards.
- Student access is restricted to the authenticated student's own records.
- Client-provided identity information is not trusted for ownership checks.

### Database Security

- Row Level Security is enabled on database tables.
- Anonymous users have no general database privileges.
- Students can access their own records and published academic results.
- Students can create their own support tickets and messages.
- Student profile updates are restricted to permitted fields such as phone number and address.
- Administrative access is controlled through the `is_admin()` policy function.

### Server-Side Validation

- Zod validates application inputs.
- Fee amounts are recalculated on the server.
- Re-examination eligibility is checked against published failed results.
- Payment status updates use conditional database operations to prevent duplicate processing.
- Students do not have a code path to modify academic results or payment records.

### Secret Management

The Supabase service-role key and Groq API key are restricted to server-side code and are not exposed through client components.

---

## Key Technical Decisions

### 1. Server-Side Business Logic

Critical operations such as fee calculation, re-examination eligibility, result publication, and payment status updates are handled on the server.

This prevents the client from being the authority for sensitive academic or financial operations.

### 2. Supabase Authentication and PostgreSQL

Supabase provides authentication and persistent PostgreSQL storage in a single managed platform.

This reduces infrastructure complexity while providing database-level access control through Row Level Security.

### 3. Simulated Payment Gateway

The payment module demonstrates payment success and failure scenarios, transaction tracking, printable receipts, and retry functionality.

It focuses on demonstrating the complete application workflow without requiring an actual payment provider or processing real financial transactions.

### 4. Role-Based Application Structure

The student and administrator portals use separate layouts and protected routes.

Students access academic and support-related features, while administrators receive the management functionality required to oversee university operations.

### 5. AI-Assisted Student Support

The Groq-powered chatbot provides an additional support channel for university-related queries.

Its responses are supported by a predefined FAQ and published notices. Student-specific academic and transaction information is not fabricated by the chatbot.

---

## Assumptions and Technical Trade-offs

The application was developed as a demonstration of a practical university management system, with an emphasis on maintainable architecture and realistic workflows.

### Assumptions

- Aldermoor University is a fictional institution created for this project.
- The application uses INR as its currency.
- The pass mark is 40.
- The grading system follows a 10-point scale.
- Re-examination fees are ₹1,500 per subject.
- Photocopy fees are ₹500 per subject.
- Revaluation fees are ₹1,000 per subject.
- Student login IDs are mapped to account email addresses through the `users` table.
- Student and administrator accounts are created through the seed script or administrative database setup.
- Only published results are visible to students.
- One re-examination registration per subject is permitted.
- The latest marks are stored for each subject; re-examination outcomes are entered by administrators by updating the marks.

### Technical Trade-offs

**1. Supabase Service-Role Operations with Explicit Checks**

Service-role operations simplify certain server-side database workflows. The trade-off is that application code must perform explicit identity and ownership checks because the service-role key bypasses RLS. RLS remains an additional protection for direct database access using the public client.

**2. Managed Backend Infrastructure**

Supabase was selected instead of maintaining a separate database server and authentication service. This reduces operational complexity but introduces dependency on the Supabase platform.

**3. Simulated Payments**

The payment workflow records simulated transaction outcomes rather than processing real payments. A production implementation would require payment gateway integration, signed webhooks, and robust transaction verification.

**4. No Login or Chat Rate Limiting**

Rate limiting has not been implemented for login and chatbot endpoints. A production deployment should introduce appropriate request limits, abuse prevention, and monitoring.

**5. Numeric Result Precision**

Academic marks support increments of 0.5. A detailed historical audit trail for every marks modification is not implemented; the application maintains a coarser activity log.

**6. No Automated Test Suite**

Verification includes TypeScript checking, a production build, and SQL-level Row Level Security checks. A comprehensive automated unit and integration testing suite remains a potential enhancement.

---

## Proposed SaaS Pricing Model

The Aldermoor University Portal could be developed further as a SaaS platform offered to educational institutions.

The following pricing structure is an illustrative proposal rather than an existing commercial offering or verified market estimate.

| Pricing Component | Proposed Model |
|---|---|
| Small Institutions | Flat annual subscription for up to 1,000 students |
| Standard Institutions | ₹150–₹400 per active student per year, tiered by volume |
| Onboarding | One-time setup and data migration fee |
| AI Assistant | Bundled monthly usage allowance or metered API usage |
| Additional Integrations | Separately priced optional modules |

### Potential Add-on Services

- Real payment gateway integration.
- Single Sign-On (SSO).
- SMS and email notifications.
- Advanced academic and administrative reports.
- Custom institutional branding.
- Dedicated onboarding and support.

Actual pricing would need to be evaluated against infrastructure costs, AI usage, institution size, support requirements, and customer demand.

---

## Future Enhancements

Potential improvements for a production-oriented version include:

- Integration with a real payment gateway.
- Automated email and SMS notifications.
- Advanced analytics and academic performance reports.
- Comprehensive audit trails for administrative actions.
- Automated scheduled jobs for reminders and notifications.
- Expanded role and permission management.
- Comprehensive automated testing.
- Additional security monitoring and rate limiting.
- Integration with external university information systems.

---

## AI Tools Disclosure

AI-assisted development tools were used during the development of the Aldermoor University Portal to support different stages of the software engineering workflow.

The tools included:

- **Google Antigravity:** Used as an AI-assisted development environment to support code implementation, code navigation, debugging, frontend development, and iterative refinement of application features.
- **ChatGPT (OpenAI):** Used for technical discussions, architectural brainstorming, code explanations, debugging assistance, problem-solving, and documentation support.
- **Claude (Anthropic):** Used as an AI-assisted development tool for implementation guidance, code generation, reviewing development approaches, and assisting with technical problem-solving.

These tools served as development aids throughout the project. Their outputs were reviewed, evaluated, adapted, and integrated as part of the development process.

### Runtime AI Integration

The AI chatbot available within the application is powered by the **Groq API**, using the configured Llama language model.

The development tools listed above are separate from the AI service used by the running application.

---

## Project Objective

The Aldermoor University Student Portal demonstrates how a centralized digital platform can simplify academic administration, improve access to student services, and organize institutional workflows.

By combining role-based access control, structured database operations, automated business logic, and AI-assisted support, the project provides a foundation for a more efficient university management experience.

**Aldermoor University — A Connected Campus Experience.**
