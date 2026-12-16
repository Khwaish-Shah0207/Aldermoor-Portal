# Aldermoor University Student Portal

A full-stack university management portal designed to demonstrate how students and administrators can manage academic records, applications, fee workflows, notices, and support requests through a centralized platform.

Aldermoor University is a fictional institution. This project was developed as a demonstration of a university portal, combining database-backed workflows, role-based access control, and an AI-powered student assistance chatbot.

---

## Overview

The Aldermoor University Student Portal provides separate interfaces for students and administrators.

Students can access their academic information, view results, manage applications, review payment records, and raise support requests. Administrators can manage student records, publish results, create notices, and process student applications.

The application also includes an AI chatbot that uses university FAQs and published notices to help answer general student queries.

## Features

### Student Portal

- Secure student authentication.
- Student dashboard with academic and account information.
- Profile viewing.
- Semester-wise examination results.
- Re-examination registration.
- Fee payment workflow with simulated transactions.
- Payment history and receipt generation.
- University notices and announcements.
- Support ticket creation and tracking.
- Photocopy and revaluation applications.
- Password reset functionality.
- AI-powered student assistance chatbot.

### Admin Portal

- Dedicated administrator login.
- Administrative dashboard.
- Student record management.
- Examination result management, including draft and published results.
- Notice creation, editing, and deletion.
- Support ticket management and replies.
- Re-examination application management.
- Payment record management.
- Photocopy and revaluation application management.

### AI Student Assistant

The portal includes an AI chatbot powered by the Groq API and the `openai/gpt-oss-120b` model.

The chatbot uses:
- A predefined university FAQ knowledge base.
- Published university notices as additional context.
- Server-side prompts to guide responses and reduce unsupported answers.

The chatbot is intended for general university-related queries. It does not independently access or modify student academic records, payment transactions, or application statuses.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript |
| Styling | Tailwind CSS 3 |
| UI Components | Custom shadcn/ui-style components, Radix UI |
| Icons | Lucide React |
| Backend | Next.js Server Actions and Route Handlers |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Authorization | Row Level Security (RLS), server-side role checks |
| Validation | Zod |
| PDF Generation | pdf-lib |
| AI Integration | Groq API |
| Runtime AI Model | `openai/gpt-oss-120b` |
| Deployment | Vercel |

---

## Application Architecture

The application follows a full-stack architecture in which the Next.js application handles the user interface, server-side operations, and business workflows.

```text
                 STUDENT / ADMIN
                        |
                        v
                 NEXT.JS FRONTEND
                        |
                        v
              SERVER ACTIONS / ROUTES
                        |
             +----------+----------+
             |                     |
             v                     v
       SUPABASE AUTH         APPLICATION LOGIC
             |                     |
             |                     v
             |              SUPABASE DATABASE
             |              (PostgreSQL + RLS)
             |
             |
             v
       AUTHENTICATED ACCESS


       STUDENT ASSISTANT
              |
              v
        FAQ + PUBLISHED NOTICES
              |
              v
           GROQ API
              |
              v
     openai/gpt-oss-120b
              |
              v
        CHATBOT RESPONSE
```

---

## Demo Access

The project includes seeded demonstration accounts for testing the student and administrator interfaces.

| Role | Login ID | Password |
|---|---|---|
| Student | `AU25CS001` | `Student@123` |
| Student | `AU25CS003` | `Student@123` |
| Student | `AU25BA001` | `Student@123` |
| Admin | `ADMIN01` | `Admin@12345` |

The seed process creates 40 student accounts:

- `AU25CS001` to `AU25CS020`
- `AU25BA001` to `AU25BA020`

All seeded student accounts use the password `Student@123`.

The demonstration dataset includes student profiles, academic results, notices, support tickets, and payment records.

**Note:** These are demonstration credentials. Do not use them for real institutional accounts or sensitive information.

### Demonstration Scenarios

- Log in as a student and explore the academic dashboard.
- View semester-wise examination results.
- Register for a re-examination.
- Explore the simulated fee payment workflow.
- Submit a support ticket.
- Submit a photocopy or revaluation application.
- Log in as an administrator to manage student records, results, notices, and applications.
- Interact with the AI chatbot using university-related questions.

---

## Important Note About Demonstration Contact Details

Some phone numbers and email addresses included in the seeded demonstration dataset may coincidentally belong to real individuals.

These details are included only as demonstration data. Please do not contact these numbers or email addresses through WhatsApp, Gmail, or any other communication platform.

If testing functionality that requires a phone number or email address, replace the demonstration details with your own contact information or details for which you have permission to use.

---

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js 20.6 or later.
- npm.
- A Supabase account.
- A Groq API key.

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd aldermoor-portal
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Supabase

Create a new project in Supabase.

After creating the project:

1. Open the Supabase SQL Editor.
2. Execute the database migration located at:

```text
supabase/migrations/0001_schema.sql
```

3. Ensure that public sign-ups are disabled for the demonstration setup.
4. Configure the authentication URL settings and redirect URLs for your local and deployed application.

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Add the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b

NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Replace the placeholder values with your actual credentials.

**Security note:** Never expose `SUPABASE_SERVICE_ROLE_KEY` or `GROQ_API_KEY` in client-side code or commit your `.env.local` file to GitHub.

### 5. Seed Demonstration Data

Run:

```bash
npm run seed
```

The seed process populates the database with demonstration data, including:

- Administrator and student accounts.
- Student profiles.
- Academic results.
- Notices.
- Support tickets.
- Payment records.

The project includes 40 demonstration student accounts.

### 6. Start the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## Password Reset Configuration

The seeded demonstration accounts use fictional email addresses under the `.example` domain. These addresses cannot receive actual password-reset emails.

To test the password-reset workflow:

1. Open Supabase Dashboard.
2. Navigate to Authentication and locate the relevant demo user.
3. Update the user's email address to an email account you control.
4. Update the corresponding email in the `public.users` table.
5. Use the Forgot Password option on the portal login page.
6. Open the reset link received in your email and set a new password.

Email delivery depends on the Supabase authentication email configuration and the application's redirect URL settings.

---

## AI Chatbot Configuration

The student assistant is integrated using the Groq API.

**Runtime model:** `openai/gpt-oss-120b`

The chatbot uses a predefined FAQ knowledge base and published notices to provide contextual answers to general university-related questions.

The model can be configured through the environment variable:

```env
GROQ_MODEL=openai/gpt-oss-120b
```

The API key must remain server-side.

The chatbot is designed to provide general information and should not be treated as an authoritative source for individual student records, marks, payments, or application decisions.

---

## Deployment

The application is designed for deployment on Vercel.

### Deployment Steps

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables in Vercel Project Settings.
4. Set the production site URL in `NEXT_PUBLIC_SITE_URL`.
5. Configure the corresponding Supabase authentication redirect URLs.
6. Deploy the application.

Ensure that the production environment has valid Supabase credentials and a working Groq API key.

---

## Security Implementation

The application includes several security measures:

- Supabase Auth for user authentication.
- Server-side authentication checks.
- Role-based access control for students and administrators.
- Row Level Security policies on database tables.
- Ownership checks for student-specific records.
- Explicit authorization checks for privileged server-side operations.
- Zod validation for incoming data.
- Server-side fee calculations rather than relying on client-provided amounts.
- Eligibility checks before processing relevant applications.
- Conditional database updates for payment-related workflows.
- Security-related response headers.
- Server-side handling of privileged API keys.

The service-role key is restricted to server-side operations and is used alongside explicit authorization checks.

---

## Key Technical Decisions

### Next.js Full-Stack Architecture

Next.js Server Actions and Route Handlers are used for server-side operations, allowing the frontend and application logic to remain within a single application.

### Supabase Authentication

Supabase Auth handles account authentication, while application-level user records determine roles and provide additional account information.

### Role-Based Access

Student and administrator workflows are separated through server-side authorization checks and database access policies.

### Database-Backed Workflows

Academic records, notices, applications, support tickets, and payment records are stored in Supabase PostgreSQL.

### AI Integration

The chatbot uses the Groq API with `openai/gpt-oss-120b`. A predefined FAQ knowledge base and published notices provide context for university-related responses.

### Simulated Payments

The payment workflow demonstrates fee calculation, transaction handling, payment records, and receipt generation without connecting to a real payment gateway.

---

## Assumptions

The following assumptions were made while developing the demonstration system:

- Aldermoor University is a fictional institution.
- The grading system uses a 10-point scale.
- The minimum passing mark is 40.
- Re-examination registration costs ₹1,500.
- Photocopy applications cost ₹500.
- Revaluation applications cost ₹1,000 per subject.
- Student login IDs are associated with email addresses for authentication.
- One re-examination registration is permitted per subject.
- The latest applicable marks are used for result display.
- Administrator accounts are created through the seed process or directly in Supabase.

These values are demonstration assumptions and can be modified to match the policies of an actual institution.

---

## Technical Trade-offs and Limitations

- Payment transactions are simulated; no real payment gateway is connected.
- Email delivery depends on Supabase authentication configuration.
- Student and academic records are seeded demonstration data, not connected to a live university information system.
- The chatbot uses an FAQ and published-notice context rather than a full institutional RAG pipeline.
- No dedicated rate-limiting system has been implemented.
- Automated end-to-end testing is not included.
- Numeric marks support increments of 0.5.
- Historical audit tracking for administrative changes is not implemented.
- The application is a demonstration system and has not been integrated with an existing university ERP.

---

## Future Enhancements

Potential improvements include:

- Integration with a real payment gateway.
- Email and SMS notification services.
- Single Sign-On (SSO).
- More advanced analytics and administrative reports.
- Audit logs for administrative actions.
- Automated unit, integration, and end-to-end testing.
- Expanded AI capabilities with retrieval-based access to institutional documents.
- Integration with external university management systems.

---

## Potential SaaS Pricing Model

The portal could be adapted into a SaaS platform for educational institutions.

An illustrative pricing model could include:

| Component | Proposed Model |
|---|---|
| Platform subscription | ₹150–₹400 per active student per year |
| Small institutions | Fixed annual subscription tier |
| Onboarding | One-time setup and data migration fee |
| AI assistant | Bundled allowance or usage-based pricing |
| Additional integrations | Separately priced add-ons |

Potential add-ons could include payment gateway integration, SSO, SMS/email notifications, and custom institutional reports.

These figures are conceptual estimates for a possible business model, not verified market pricing.

---

## AI Tools Disclosure

AI-assisted development tools were used during the development of this project.

The tools included:

- **Google Antigravity:** Used for development assistance, code implementation, and debugging.
- **ChatGPT (OpenAI):** Used for technical brainstorming, architecture discussions, code explanations, implementation assistance, troubleshooting, and documentation.
- **Claude (Anthropic):** Used for coding assistance, reviewing implementation approaches, and development support.

AI-generated suggestions and outputs were reviewed and adapted during development.

The application's runtime AI functionality is separate from these development tools. The student assistance chatbot uses the **Groq API with the `openai/gpt-oss-120b` model**.

---

## Project Objective

The Aldermoor University Student Portal demonstrates the development of a full-stack, role-based university management application with database-backed academic workflows, administrative functionality, and AI-assisted student support.

The project focuses on combining modern web technologies, secure application design, and practical university management workflows into a single platform.
