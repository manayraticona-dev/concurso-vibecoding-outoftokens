-- PunoWave · esquema de base de datos (Supabase / Postgres)
-- Ejecutar completo en Supabase → SQL Editor ANTES de seed.sql. Es re-ejecutable.

drop table if exists reports cascade;
drop table if exists schedules cascade;
drop table if exists stops cascade;
drop table if exists bottlenecks cascade;
drop table if exists routes cascade;

create table routes (
  id text primary key,
  name text not null,
  type text not null check (type in ('urbano', 'interprovincial', 'turistico')),
  line_number text,
  origin text not null,
  destination text not null,
  fare numeric(6, 2) not null check (fare >= 0),
  duration_min int not null check (duration_min > 0),
  color text not null,
  vehicle_colors text[] not null default '{}',
  corridors text[] not null default '{}',
  first_departure text,
  last_departure text,
  base_wait_min int not null default 8,
  description text not null default '',
  polyline jsonb not null default '[]'::jsonb -- [[lat, lng], ...]
);

create table bottlenecks (
  id text primary key,
  name text not null,
  lat double precision not null,
  lng double precision not null,
  radius_m int not null default 200,
  peak_hours text[] not null default '{}',
  base_level text not null default 'medio' check (base_level in ('bajo', 'medio', 'alto'))
);

create table stops (
  id text primary key,
  name text not null,
  lat double precision not null,
  lng double precision not null,
  route_id text not null references routes (id) on delete cascade,
  "order" int not null,
  is_lit_safe boolean not null default false,
  alt_stop_id text,
  alt_walk_blocks int check (alt_walk_blocks is null or alt_walk_blocks between 1 and 3),
  alt_tip text,
  bottleneck_id text references bottlenecks (id) on delete set null
);

create table schedules (
  id text primary key,
  route_id text not null references routes (id) on delete cascade,
  departure text not null,
  days text not null default 'L-D' check (days in ('L-V', 'L-D', 'S-D'))
);

create table reports (
  id text primary key default gen_random_uuid()::text,
  type text not null check (type in ('trafico', 'lleno', 'tarifa', 'accidente', 'bloqueo', 'ultima_unidad')),
  description text not null check (char_length(description) between 1 and 300),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  route_id text references routes (id) on delete set null,
  status text not null default 'pendiente' check (status in ('pendiente', 'atendido', 'descartado')),
  confirmations int not null default 0 check (confirmations >= 0),
  created_at timestamptz not null default now()
);

create index stops_route_idx on stops (route_id, "order");
create index reports_created_idx on reports (created_at desc);
create index reports_status_idx on reports (status);

-- ---------- Seguridad (RLS) ----------
-- Anónimos: solo lectura de rutas/paraderos/horarios/cuellos de botella, y leer + crear reportes.
-- Cambios de estado y confirmaciones: solo desde app/api con SUPABASE_SERVICE_ROLE_KEY (ignora RLS).
alter table routes enable row level security;
alter table bottlenecks enable row level security;
alter table stops enable row level security;
alter table schedules enable row level security;
alter table reports enable row level security;

create policy "lectura publica routes" on routes for select to anon, authenticated using (true);
create policy "lectura publica bottlenecks" on bottlenecks for select to anon, authenticated using (true);
create policy "lectura publica stops" on stops for select to anon, authenticated using (true);
create policy "lectura publica schedules" on schedules for select to anon, authenticated using (true);
create policy "lectura publica reports" on reports for select to anon, authenticated using (true);
create policy "crear reportes" on reports for insert to anon, authenticated
  with check (status = 'pendiente' and confirmations = 0);
-- Sin políticas de UPDATE/DELETE para anon: no pueden modificar ni borrar.
