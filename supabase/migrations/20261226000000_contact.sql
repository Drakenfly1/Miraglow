create table miraglow.contact (
  singleton boolean primary key default true check (singleton),
  phone text not null check (phone ~ '^[1-9][0-9]{7,14}$')
);
revoke all on miraglow.contact from public, anon, authenticated;
insert into miraglow.contact(phone) values ('237657979006');
