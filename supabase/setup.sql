-- Scholarletgo: database for "Publish a scholarship"
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run.
-- Run it once. It creates:
--   scholarships  the scholarship details. Visitors can read a row only after
--                 you set its status to 'approved'.
--   publishers    who sent each scholarship (name, age, address, national ID,
--                 organization). PRIVATE: the website can never read it. Only
--                 you can see it, in the Supabase dashboard.
--   submit_scholarship(...)  the only way the website can add anything. It
--                 saves both rows together, always as 'pending'.

create table public.scholarships (
  id               uuid primary key default gen_random_uuid(),
  scholarship_name text not null check (char_length(scholarship_name) between 1 and 150),
  university       text not null check (char_length(university) between 1 and 150),
  country          text not null check (char_length(country) between 1 and 80),
  coverage         text not null check (coverage in ('Full scholarship', 'Partial scholarship', 'Tuition discount', 'Other')),
  majors           text not null check (char_length(majors) between 1 and 500),
  open_date        date not null,
  close_date       date not null check (close_date >= open_date),
  url              text not null check (char_length(url) <= 500 and url ~* '^https?://[^[:space:]]+\.[^[:space:]]+$'),
  status           text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at       timestamptz not null default now()
);

create table public.publishers (
  scholarship_id  uuid primary key references public.scholarships (id) on delete cascade,
  full_name       text not null check (char_length(full_name) between 1 and 100),
  age             int  not null check (age between 18 and 120),
  national_id     text not null check (char_length(national_id) between 1 and 30),
  address         text not null check (char_length(address) between 1 and 200),
  organization    text not null check (char_length(organization) between 1 and 150),
  agreed_to_rules boolean not null check (agreed_to_rules),
  created_at      timestamptz not null default now()
);

-- Row level security: with the public key, visitors may only READ approved
-- scholarships. They cannot read, add, change or delete anything else.
alter table public.scholarships enable row level security;
alter table public.publishers   enable row level security;

create policy "Visitors can read approved scholarships"
  on public.scholarships for select
  to anon, authenticated
  using (status = 'approved');

-- No policy on publishers at all, so nobody using the website's key can read it.
revoke all on public.publishers from anon, authenticated;
revoke insert, update, delete on public.scholarships from anon, authenticated;

create function public.submit_scholarship(
  p_full_name        text,
  p_age              int,
  p_national_id      text,
  p_address          text,
  p_organization     text,
  p_scholarship_name text,
  p_university       text,
  p_country          text,
  p_coverage         text,
  p_majors           text,
  p_open_date        date,
  p_close_date       date,
  p_url              text,
  p_agreed           boolean
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
begin
  if p_agreed is not true then
    raise exception 'You must agree to the publishing rules.';
  end if;
  if p_close_date < current_date then
    raise exception 'The closing date has already passed.';
  end if;

  insert into public.scholarships
    (scholarship_name, university, country, coverage, majors, open_date, close_date, url)
  values
    (trim(p_scholarship_name), trim(p_university), trim(p_country), p_coverage,
     trim(p_majors), p_open_date, p_close_date, trim(p_url))
  returning id into new_id;

  insert into public.publishers
    (scholarship_id, full_name, age, national_id, address, organization, agreed_to_rules)
  values
    (new_id, trim(p_full_name), p_age, trim(p_national_id), trim(p_address),
     trim(p_organization), p_agreed);

  return new_id;
end;
$$;

revoke execute on function public.submit_scholarship from public;
grant execute on function public.submit_scholarship to anon, authenticated;
