-- Per-user product catalog for ร้านใบ POS
create table if not exists products (
  id         serial primary key,
  user_id    text not null,
  name       text not null,
  price      numeric(12, 2) not null,
  barcode    text not null,
  stock      integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_user_id_idx on products (user_id);
create unique index if not exists products_user_barcode_uidx on products (user_id, barcode);
