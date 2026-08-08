-- Nihon-Pass: einmalig im Supabase SQL-Editor ausführen
-- (Dashboard → SQL Editor → New query → einfügen → Run)
--
-- Ein gemeinsames Konto für euch beide. Alle Einträge hängen an user_id,
-- Row Level Security sorgt dafür, dass niemand sonst sie lesen kann –
-- auch nicht mit dem anon-Key, der im Frontend steht.

create table public.items (
  user_id uuid   not null references auth.users (id) on delete cascade,
  id      text   not null,            -- vom Gerät vergeben, z. B. "ausgabe:x7k2p"
  typ     text   not null,            -- plan | ausgabe | chal | praef
  d       jsonb,                      -- Nutzdaten; null wenn gelöscht
  ts      bigint not null default 0,  -- Zeitstempel in Millisekunden (Gerät)
  weg     boolean not null default false, -- Grabstein für gelöschte Einträge
  primary key (user_id, id)
);

-- Der Sync holt nur, was sich seit dem letzten Mal geändert hat.
create index items_ts_idx on public.items (user_id, ts);

alter table public.items enable row level security;

create policy "Nur eigene Zeilen"
  on public.items
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
