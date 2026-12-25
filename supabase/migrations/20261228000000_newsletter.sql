alter table miraglow.subscribers
  add column token uuid not null unique default gen_random_uuid(),
  add column unsubscribed_at timestamptz;

-- Active newsletter consent is independent of having a customer account.
create table miraglow.letters (
 id uuid primary key,
 created timestamptz not null default now(),
 content jsonb not null
);
create table miraglow.deliveries (
 letter uuid references miraglow.letters on delete cascade,
 recipient uuid references miraglow.subscribers(token) on delete cascade,
 claimed timestamptz,
 first_attempt timestamptz,
 accepted timestamptz,
 primary key(letter,recipient)
);
create index on miraglow.deliveries(letter,claimed) where accepted is null;
revoke all on miraglow.letters, miraglow.deliveries from public, anon, authenticated;
