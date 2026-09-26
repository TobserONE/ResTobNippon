-- Nihon-Pass: einmalig im Supabase SQL-Editor ausführen
-- (Dashboard → SQL Editor → New query → einfügen → Run)
--
-- Ein gemeinsames Konto für euch beide. Alle Einträge hängen an user_id,
-- Row Level Security sorgt dafür, dass niemand sonst sie lesen kann –
-- auch nicht mit dem anon-Key, der im Frontend steht.

create table if not exists public.items (
  user_id uuid   not null references auth.users (id) on delete cascade,
  id      text   not null,            -- vom Gerät vergeben, z. B. "ausgabe:x7k2p"
  typ     text   not null,            -- plan | ausgabe | chal | praef | meta | info | pack | wunsch | tagebuch | foto
  d       jsonb,                      -- Nutzdaten; null wenn gelöscht
  ts      bigint not null default 0,  -- Inhalts-Zeitstempel (Gerät) – wer gewinnt
  srv     bigint not null             -- Server-Zeitstempel – was noch fehlt
          default (extract(epoch from clock_timestamp()) * 1000)::bigint,
  weg     boolean not null default false, -- Grabstein für gelöschte Einträge
  primary key (user_id, id)
);

-- srv setzt ausschließlich der Server. Der Abhol-Zeiger darf nicht an einer
-- Zahl hängen, die ein Gerät vergibt: Ein Import mit absichtlich altem ts
-- rutscht daran vorbei, und abweichende Uhren lassen Einträge verschwinden.
create or replace function public.items_srv_setzen()
returns trigger as $$
begin
  new.srv := (extract(epoch from clock_timestamp()) * 1000)::bigint;
  return new;
end;
$$ language plpgsql;

drop trigger if exists items_srv_trg on public.items;
create trigger items_srv_trg
  before insert or update on public.items
  for each row execute function public.items_srv_setzen();

-- Der Sync holt nur, was das Gerät noch nicht gesehen hat.
create index if not exists items_srv_idx on public.items (user_id, srv);

alter table public.items enable row level security;

drop policy if exists "Nur eigene Zeilen" on public.items;
create policy "Nur eigene Zeilen"
  on public.items
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
