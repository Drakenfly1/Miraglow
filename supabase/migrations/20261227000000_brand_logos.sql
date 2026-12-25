create table miraglow.brand_logos (
 brand text primary key,
 image text not null check (length(image) <= 64000)
);
revoke all on miraglow.brand_logos from public, anon, authenticated;
