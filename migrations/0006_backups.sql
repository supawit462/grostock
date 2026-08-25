create table if not exists data_backups (
  id         serial primary key,
  user_id    text not null,
  source     text not null,
  bytes      integer not null,
  payload    text not null,
  created_at timestamptz not null default now(),
  constraint data_backups_source_chk check (source in ('auto', 'manual'))
);

create index if not exists data_backups_user_created_idx
  on data_backups (user_id, created_at desc);
