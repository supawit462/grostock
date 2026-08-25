alter table shop_profiles add column if not exists promptpay_id text;

create table if not exists sales (
  id              serial primary key,
  user_id         text not null,
  payment_method  text not null,
  total           numeric(12, 2) not null,
  tendered        numeric(12, 2),
  created_at      timestamptz not null default now(),
  constraint sales_payment_method_chk
    check (payment_method in ('cash', 'transfer', 'promptpay'))
);

create index if not exists sales_user_id_idx on sales (user_id);
create index if not exists sales_user_created_idx on sales (user_id, created_at desc);

create table if not exists sale_items (
  id          serial primary key,
  sale_id     integer not null references sales(id) on delete cascade,
  product_id  integer,
  name        text not null,
  barcode     text not null,
  price       numeric(12, 2) not null,
  qty         integer not null,
  line_total  numeric(12, 2) not null
);

create index if not exists sale_items_sale_id_idx on sale_items (sale_id);
