 create extension if not exists pgcrypto;

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.hris_settings (
  id smallint primary key default 1 check (id = 1),
  organization text not null,
  user_name text not null,
  user_role text not null,
  page_size integer not null default 10 check (page_size > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null unique,
  first_name text not null,
  middle_name text not null default '',
  last_name text not null,
  suffix text not null default '',
  photo text not null default '',
  date_of_birth date,
  sex text not null default '',
  civil_status text not null default '',
  email text not null default '',
  contact_number text not null default '',
  address text not null default '',
  emergency_name text not null default '',
  emergency_number text not null default '',
  position text not null default '',
  salary_grade text not null default '',
  department text not null default '',
  employment_type text not null default '',
  employment_status text not null default 'Active',
  date_hired date,
  office text not null default '',
  supervisor text not null default '',
  gsis text not null default '',
  philhealth text not null default '',
  pagibig text not null default '',
  tin text not null default '',
  sss text not null default '',
  attainment text not null default '',
  course text not null default '',
  school text not null default '',
  year_graduated text not null default '',
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint employees_sex_check check (sex in ('', 'Male', 'Female')),
  constraint employees_civil_status_check check (
    civil_status in ('', 'Single', 'Married', 'Widowed', 'Separated')
  ),
  constraint employees_employment_type_check check (
    employment_type in ('', 'Permanent', 'Casual', 'Contractual', 'COS', 'JO')
  ),
  constraint employees_employment_status_check check (
    employment_status in ('Active', 'Inactive', 'Separated', 'Retired')
  ),
  constraint employees_attainment_check check (
    attainment in ('', 'High School', 'Vocational', 'College Undergraduate',
                   'Bachelor''s Degree', 'Master''s Degree', 'Doctorate')
  )
);

create table public.employee_work_experience (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  employer text not null,
  position text not null,
  dates text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.employee_documents (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  name text not null,
  file_name text not null default '',
  file_data text not null default '',
  date_submitted date,
  status text not null default 'Pending'
    check (status in ('Submitted', 'Pending', 'Expired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index employee_work_experience_employee_id_idx
  on public.employee_work_experience(employee_id);

create index employee_documents_employee_id_idx
  on public.employee_documents(employee_id);

create index employees_department_idx
  on public.employees(department);

create index employees_employment_status_idx
  on public.employees(employment_status);

create index employees_archived_idx
  on public.employees(archived);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger departments_set_updated_at
before update on public.departments
for each row execute function public.set_updated_at();

create trigger hris_settings_set_updated_at
before update on public.hris_settings
for each row execute function public.set_updated_at();

create trigger employees_set_updated_at
before update on public.employees
for each row execute function public.set_updated_at();

create trigger employee_work_experience_set_updated_at
before update on public.employee_work_experience
for each row execute function public.set_updated_at();

create trigger employee_documents_set_updated_at
before update on public.employee_documents
for each row execute function public.set_updated_at();

alter table public.departments enable row level security;
alter table public.hris_settings enable row level security;
alter table public.employees enable row level security;
alter table public.employee_work_experience enable row level security;
alter table public.employee_documents enable row level security;

create policy "Authenticated users can view departments"
on public.departments for select
to authenticated
using (true);

create policy "Authenticated users can modify departments"
on public.departments for all
to authenticated
using (true)
with check (true);

create policy "Authenticated users can view settings"
on public.hris_settings for select
to authenticated
using (true);

create policy "Authenticated users can modify settings"
on public.hris_settings for all
to authenticated
using (true)
with check (true);

create policy "Authenticated users can view employees"
on public.employees for select
to authenticated
using (true);

create policy "Authenticated users can modify employees"
on public.employees for all
to authenticated
using (true)
with check (true);

create policy "Authenticated users can view work experience"
on public.employee_work_experience for select
to authenticated
using (true);

create policy "Authenticated users can modify work experience"
on public.employee_work_experience for all
to authenticated
using (true)
with check (true);

create policy "Authenticated users can view employee documents"
on public.employee_documents for select
to authenticated
using (true);

create policy "Authenticated users can modify employee documents"
on public.employee_documents for all
to authenticated
using (true)
with check (true);

insert into public.hris_settings (
  id,
  organization,
  user_name,
  user_role,
  page_size
) values (
  1,
  'Regional Statistical Services Office X',
  'Maria Santos',
  'HR Officer',
  10
) on conflict (id) do nothing;

insert into public.departments (name, sort_order)
values
  ('Office of the Regional Director', 1),
  ('Administrative Division', 2),
  ('Finance Division', 3),
  ('Statistical Operations', 4),
  ('Civil Registration (CRASD)', 5),
  ('Information Technology', 6)
on conflict (name) do update
set sort_order = excluded.sort_order;
