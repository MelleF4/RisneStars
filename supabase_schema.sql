-- Create the table for member registration requests if it doesn't exist
create table if not exists public.member_requests (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Personal Details
  voornaam text not null,
  achternaam text not null,
  initialen text,
  geslacht text,
  geboortedatum date,
  
  -- Address Details
  straat text,
  huisnummer text,
  postcode text,
  woonplaats text,
  
  -- Contact Details
  email text not null,
  mobiel text,
  telefoon text,
  
  -- Financial Details
  iban text,
  rekeninghouder text,
  
  -- Other
  ervaring text,
  opmerking text,
  
  -- Status: 'pending', 'processed'
  status text default 'pending'
);

-- Migration: Ensure columns exist if the table was already created
alter table public.member_requests add column if not exists initialen text;
alter table public.member_requests add column if not exists geslacht text;
alter table public.member_requests add column if not exists geboortedatum date;
alter table public.member_requests add column if not exists straat text;
alter table public.member_requests add column if not exists huisnummer text;
alter table public.member_requests add column if not exists postcode text;
alter table public.member_requests add column if not exists woonplaats text;
alter table public.member_requests add column if not exists mobiel text;
alter table public.member_requests add column if not exists telefoon text;
alter table public.member_requests add column if not exists iban text;
alter table public.member_requests add column if not exists rekeninghouder text;
alter table public.member_requests add column if not exists ervaring text;
alter table public.member_requests add column if not exists opmerking text;

-- Enable Row Level Security (RLS)
alter table public.member_requests enable row level security;

-- Policies for member_requests
-- Drop existing policies to ensure idempotency
drop policy if exists "Allow public inserts" on public.member_requests;
drop policy if exists "Allow admins fully manage requests" on public.member_requests;

create policy "Allow public inserts"
  on public.member_requests
  for insert
  to anon
  with check (true);

create policy "Allow admins fully manage requests"
  on public.member_requests
  for all
  to authenticated
  using (true)
  with check (true);


-- Create the table for contact form submissions if it doesn't exist
create table if not exists public.contact_submissions (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  voornaam text not null,
  achternaam text not null,
  email text not null,
  telefoon text,
  onderwerp text,
  bericht text not null,
  status text default 'unread'
);

-- Enable RLS for contact submissions
alter table public.contact_submissions enable row level security;

-- Policies for contact_submissions
drop policy if exists "Allow public contact inserts" on public.contact_submissions;
drop policy if exists "Allow admins manage contact submissions" on public.contact_submissions;

create policy "Allow public contact inserts"
  on public.contact_submissions
  for insert
  to anon
  with check (true);

create policy "Allow admins manage contact submissions"
  on public.contact_submissions
  for all
  to authenticated
  using (true)
  with check (true);
