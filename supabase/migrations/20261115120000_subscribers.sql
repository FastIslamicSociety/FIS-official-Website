-- Subscribers for the "email when a blog is published" feature.
-- Run once on fis-website-dev via the SQL Editor.

create table public.subscribers (
  id                 uuid        not null default gen_random_uuid(),
  email              text        not null,
  is_active          boolean     not null default true,
  unsubscribe_token  uuid        not null default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  constraint subscribers_pkey primary key (id),
  constraint subscribers_email_key unique (email),
  constraint subscribers_token_key unique (unsubscribe_token),
  constraint subscribers_email_lower check (email = lower(email)),
  constraint subscribers_email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

alter table public.subscribers enable row level security;

-- Visitors (signed in or not) can add themselves. Nobody can read the list from the browser.
create policy "subscribers: anyone can subscribe"
  on public.subscribers for insert to anon, authenticated
  with check (true);

revoke all on public.subscribers from anon, authenticated;
grant insert (email) on public.subscribers to anon, authenticated;

-- The server (secret key) manages the list.
grant select, insert, update, delete on public.subscribers to service_role;