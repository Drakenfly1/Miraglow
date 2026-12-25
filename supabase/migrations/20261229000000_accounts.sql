create table miraglow.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 profile jsonb not null default '{}',
 panier jsonb not null default '{}',
 favoris jsonb not null default '[]'
);
create table miraglow.admins (
 user_id uuid primary key references auth.users(id) on delete cascade
);
alter table miraglow.profiles enable row level security;
alter table miraglow.admins enable row level security;
revoke all on miraglow.profiles, miraglow.admins from public, anon, authenticated;
alter table miraglow.orders add column user_id uuid references auth.users(id) on delete set null;
create index orders_account on miraglow.orders(user_id,created desc);
