create table if not exists users (
  google_sub text primary key,
  email      text not null,
  name       text not null,
  photo_url  text,
  created_at timestamptz not null default now(),
  last_login timestamptz not null default now()
);

create table if not exists feedbacks (
  id          bigserial primary key,
  google_sub  text not null unique references users(google_sub) on delete cascade,
  stars       smallint not null check (stars between 1 and 5),
  text        text not null default '' check (char_length(text) <= 500),
  offline     text check (offline in ('true', 'unknown', 'false')),
  design      text check (design in ('true', 'unknown', 'false')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists feedbacks_created_idx on feedbacks (created_at desc);

create table if not exists votes (
  feedback_id bigint not null references feedbacks(id) on delete cascade,
  google_sub  text not null references users(google_sub) on delete cascade,
  value       text not null check (value in ('agree', 'disagree')),
  created_at  timestamptz not null default now(),
  primary key (feedback_id, google_sub)
);
