-- Aldermoor University Student Portal - schema, indexes and Row Level Security
-- Run once in Supabase: SQL Editor -> paste -> Run.

create extension if not exists pgcrypto;

-- ───────── Reference data ─────────
create table public.departments (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

create table public.programmes (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments(id),
  code text not null unique,
  name text not null,
  duration_semesters int not null default 8,
  created_at timestamptz not null default now()
);

create table public.academic_terms (
  id uuid primary key default gen_random_uuid(),
  semester_number int not null unique,
  name text not null,
  start_date date,
  end_date date,
  created_at timestamptz not null default now()
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.programmes(id),
  term_id uuid not null references public.academic_terms(id),
  code text not null unique,
  name text not null,
  credits int not null check (credits between 1 and 10),
  max_marks int not null default 100,
  created_at timestamptz not null default now()
);
create index subjects_programme_term_idx on public.subjects(programme_id, term_id);

-- ───────── People ─────────
-- users.id is the Supabase Auth user id. Role lives here (server-verified), never in client state.
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student','admin')),
  login_id text not null unique,            -- student ID or admin ID used on the login form
  full_name text not null,
  email text not null unique,
  status text not null default 'active' check (status in ('active','suspended')),
  created_at timestamptz not null default now()
);

create table public.students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  student_id text not null unique,
  programme_id uuid not null references public.programmes(id),
  phone text,
  address text,
  date_of_birth date,
  admission_year int not null,
  current_semester int not null default 1,
  academic_status text not null default 'Active' check (academic_status in ('Active','On Probation','Graduated','Withdrawn')),
  created_at timestamptz not null default now()
);
create index students_programme_idx on public.students(programme_id);

-- ───────── Results ─────────
create table public.results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  subject_id uuid not null references public.subjects(id),
  term_id uuid not null references public.academic_terms(id),
  marks numeric(5,2) not null check (marks >= 0 and marks <= 100),
  grade text not null,
  grade_points int not null,
  result_status text not null check (result_status in ('pass','fail')),
  published boolean not null default false,
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (student_id, subject_id)
);
create index results_student_published_idx on public.results(student_id, published);
create index results_term_idx on public.results(term_id);

-- ───────── Payments (simulated) ─────────
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  transaction_id text not null unique,
  student_id uuid not null references public.students(id) on delete cascade,
  purpose text not null check (purpose in ('reexam','photocopy','revaluation')),
  ref_id uuid not null,
  description text not null,
  amount numeric(10,2) not null check (amount >= 0),
  status text not null default 'initiated' check (status in ('initiated','success','failed')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create index payments_student_idx on public.payments(student_id, created_at desc);

-- ───────── Re-examination ─────────
create table public.reexam_registrations (
  id uuid primary key default gen_random_uuid(),
  reference_no text not null unique,
  student_id uuid not null references public.students(id) on delete cascade,
  status text not null default 'pending_payment' check (status in ('pending_payment','confirmed')),
  total_fee numeric(10,2) not null,
  payment_id uuid references public.payments(id),
  created_at timestamptz not null default now(),
  confirmed_at timestamptz
);
create index reexam_student_idx on public.reexam_registrations(student_id);
create index reexam_status_idx on public.reexam_registrations(status);

-- A student can hold only one registration per subject: duplicate prevention at the DB level.
create table public.reexam_items (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.reexam_registrations(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  subject_id uuid not null references public.subjects(id),
  fee numeric(10,2) not null,
  unique (student_id, subject_id)
);
create index reexam_items_reg_idx on public.reexam_items(registration_id);

-- ───────── Notices ─────────
create table public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  category text not null check (category in ('Academic','Examination','Fees','Events','General')),
  is_important boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published')),
  publish_at timestamptz not null default now(),
  expires_at timestamptz,
  created_by uuid references public.users(id),
  created_at timestamptz not null default now()
);
create index notices_status_idx on public.notices(status, publish_at desc);

-- ───────── Support ─────────
create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_no text not null unique,
  student_id uuid not null references public.students(id) on delete cascade,
  category text not null check (category in ('Examination','Fees & Payments','Results','Technical','Other')),
  subject text not null,
  status text not null default 'open' check (status in ('open','in_progress','resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tickets_student_idx on public.support_tickets(student_id);
create index tickets_status_idx on public.support_tickets(status);

create table public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender_id uuid not null references public.users(id),
  sender_role text not null check (sender_role in ('student','admin')),
  body text not null,
  created_at timestamptz not null default now()
);
create index ticket_messages_ticket_idx on public.ticket_messages(ticket_id, created_at);

-- ───────── Bonus: photocopy and revaluation ─────────
create table public.photocopy_applications (
  id uuid primary key default gen_random_uuid(),
  reference_no text not null unique,
  student_id uuid not null references public.students(id) on delete cascade,
  result_id uuid not null references public.results(id),
  fee numeric(10,2) not null,
  status text not null default 'pending_payment' check (status in ('pending_payment','submitted','in_progress','completed','rejected')),
  payment_id uuid references public.payments(id),
  created_at timestamptz not null default now(),
  unique (student_id, result_id)
);
create index photocopy_student_idx on public.photocopy_applications(student_id);

create table public.revaluation_applications (
  id uuid primary key default gen_random_uuid(),
  reference_no text not null unique,
  student_id uuid not null references public.students(id) on delete cascade,
  result_id uuid not null references public.results(id),
  fee numeric(10,2) not null,
  status text not null default 'pending_payment' check (status in ('pending_payment','submitted','in_progress','completed','rejected')),
  payment_id uuid references public.payments(id),
  created_at timestamptz not null default now(),
  unique (student_id, result_id)
);
create index revaluation_student_idx on public.revaluation_applications(student_id);

-- ───────── Admin activity feed ─────────
create table public.activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.users(id),
  action text not null,
  detail text,
  created_at timestamptz not null default now()
);
create index activity_created_idx on public.activity_log(created_at desc);

-- ═════════════ Row Level Security ═════════════
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.users where id = auth.uid() and role = 'admin' and status = 'active');
$$;

create or replace function public.current_student_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.students where user_id = auth.uid();
$$;

do $$
declare t text;
begin
  foreach t in array array['departments','programmes','academic_terms','subjects','users','students','results','payments',
    'reexam_registrations','reexam_items','notices','support_tickets','ticket_messages','photocopy_applications',
    'revaluation_applications','activity_log']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "admin full access" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Privileges: anonymous users get nothing. Signed-in users get table privileges that RLS then narrows.
revoke all on all tables in schema public from anon;
revoke all on all tables in schema public from authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
-- Students may only ever change their own phone and address (column-level grant).
revoke update on public.students from authenticated;
grant update (phone, address) on public.students to authenticated;

-- Reference data: readable by any signed-in user
create policy "read departments" on public.departments for select to authenticated using (true);
create policy "read programmes" on public.programmes for select to authenticated using (true);
create policy "read terms" on public.academic_terms for select to authenticated using (true);
create policy "read subjects" on public.subjects for select to authenticated using (true);

-- Own profile
create policy "read own user" on public.users for select to authenticated using (id = auth.uid());
create policy "read own student" on public.students for select to authenticated using (user_id = auth.uid());
create policy "update own contact" on public.students for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Results: only PUBLISHED rows, only own. Students have no write policy => cannot insert/update/delete.
create policy "read own published results" on public.results for select to authenticated
  using (student_id = public.current_student_id() and published = true);

-- Money and registrations: read-only for students (all writes happen in trusted server code).
create policy "read own payments" on public.payments for select to authenticated using (student_id = public.current_student_id());
create policy "read own reexam" on public.reexam_registrations for select to authenticated using (student_id = public.current_student_id());
create policy "read own reexam items" on public.reexam_items for select to authenticated using (student_id = public.current_student_id());
create policy "read own photocopy" on public.photocopy_applications for select to authenticated using (student_id = public.current_student_id());
create policy "read own revaluation" on public.revaluation_applications for select to authenticated using (student_id = public.current_student_id());

-- Notices: published and inside their publication window only
create policy "read live notices" on public.notices for select to authenticated
  using (status = 'published' and publish_at <= now() and (expires_at is null or expires_at > now()));

-- Support: own tickets and own conversation
create policy "read own tickets" on public.support_tickets for select to authenticated using (student_id = public.current_student_id());
create policy "create own ticket" on public.support_tickets for insert to authenticated
  with check (student_id = public.current_student_id() and status = 'open');
create policy "read own ticket messages" on public.ticket_messages for select to authenticated
  using (exists (select 1 from public.support_tickets t where t.id = ticket_id and t.student_id = public.current_student_id()));
create policy "reply on own ticket" on public.ticket_messages for insert to authenticated
  with check (sender_id = auth.uid() and sender_role = 'student'
    and exists (select 1 from public.support_tickets t where t.id = ticket_id and t.student_id = public.current_student_id()));
