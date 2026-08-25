create table if not exists shop_profiles (
  user_id    text primary key,
  name       text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
