-- Nihon-Pass: Nachtrag fuer bestehende Projekte
-- Einmalig im Supabase SQL-Editor ausfuehren (Dashboard -> SQL Editor -> New query).
-- Gefahrlos mehrfach ausfuehrbar.
--
-- Warum: Der Abgleich holte bisher Eintraege anhand von "ts" - dem Zeitstempel,
-- den das schreibende Geraet vergibt. Der taugt nicht als Abhol-Zeiger: Ein
-- Import mit bewusst altem ts (Reiseverlauf) rutscht daran vorbei, und
-- abweichende Uhren zwischen Handy und Rechner lassen Eintraege verschwinden.
--
-- Loesung: eine zweite Spalte "srv", die ausschliesslich der Server setzt.
-- "ts" entscheidet weiterhin, wessen Fassung gewinnt. "srv" entscheidet nur,
-- was ein Geraet noch nicht gesehen hat.

alter table public.items
  add column if not exists srv bigint not null
  default (extract(epoch from clock_timestamp()) * 1000)::bigint;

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

create index if not exists items_srv_idx on public.items (user_id, srv);

-- Alle vorhandenen Zeilen einmal frisch stempeln, damit beide Geraete sie
-- beim naechsten Abgleich sicher einsammeln.
update public.items set srv = default;
