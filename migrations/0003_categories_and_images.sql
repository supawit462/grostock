create table if not exists categories (
  id         serial primary key,
  user_id    text not null,
  name       text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists categories_user_id_idx on categories (user_id);
create unique index if not exists categories_user_name_uidx on categories (user_id, lower(name));

alter table products add column if not exists category_id integer references categories(id) on delete set null;
alter table products add column if not exists image_url text;

create index if not exists products_category_id_idx on products (category_id);
