-- Eseguire una volta nel progetto Supabase del negozio. Si può rieseguire.
begin;

create table if not exists public.magazzino_venduti (
  prodotto text primary key,
  venduti numeric(16,3) not null default 0 check (venduti >= 0)
);

create table if not exists public.ordini_sito (
  riferimento uuid primary key,
  creato_il timestamptz not null default now(),
  firma text not null,
  cliente jsonb not null,
  modalita text not null,
  data_consegna text,
  orario_consegna text,
  prodotti jsonb not null,
  scorte_scalate jsonb not null,
  totale_prodotti numeric(14,2) not null,
  consegna numeric(10,2) not null,
  sconto numeric(14,2) not null,
  totale numeric(14,2) not null,
  codice_sconto text,
  ordine_vip text
);

alter table public.magazzino_venduti enable row level security;
alter table public.ordini_sito enable row level security;
revoke all on public.magazzino_venduti, public.ordini_sito from public, anon, authenticated;
grant select, insert, update on public.magazzino_venduti to service_role;
grant select, insert on public.ordini_sito to service_role;

create or replace function public.ll_conferma_ordine_sito(
  p_id uuid, p_firma text, p_ordine jsonb, p_scorte jsonb, p_buono jsonb
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  salvato public.ordini_sito%rowtype;
  r record;
  punti integer := (p_buono->>'punti')::integer;
  cliente_vip text := p_buono->>'vip';
  ordine_vip text;
  profilo text;
  v_codice text := nullif(p_buono->>'codice', '');
  tipo text := p_buono->>'tipo';
  sub integer := (p_ordine->>'centesimi')::integer;
  consegna integer := (p_ordine->>'consegna')::integer;
  atteso bigint := (p_ordine->>'atteso')::bigint;
  sconto bigint := 0;
  netto bigint;
  valore numeric;
  tipo_sconto text;
  ricevuta jsonb;
  ora_locale timestamp := clock_timestamp() at time zone 'Europe/Rome';
begin
  perform pg_advisory_xact_lock(hashtextextended(p_id::text, 0));
  select * into salvato from public.ordini_sito where riferimento = p_id;
  if found then
    if salvato.firma <> p_firma then raise exception 'LL:Questa conferma appartiene a un altro ordine.'; end if;
    return jsonb_build_object('id', p_id, 'sconto', salvato.sconto, 'totale', salvato.totale, 'vip', salvato.ordine_vip);
  end if;

  -- Ordina i blocchi anche quando due clienti acquistano gli stessi prodotti in ordine diverso.
  for r in select * from jsonb_to_recordset(p_scorte)
    as articoli(prodotto text, nome text, quantita numeric, base numeric) order by prodotto
  loop
    if r.quantita <= 0 or r.base is null or r.quantita > r.base then
      raise exception 'LL:Disponibilità insufficiente per %. Aggiorna il carrello.', r.nome;
    end if;
    insert into public.magazzino_venduti as m (prodotto, venduti) values (r.prodotto, r.quantita)
      on conflict (prodotto) do update set venduti = m.venduti + excluded.venduti
      where m.venduti + excluded.venduti <= r.base;
    if not found then raise exception 'LL:Disponibilità insufficiente per %. Aggiorna il carrello.', r.nome; end if;
  end loop;

  if p_ordine->>'modalita' = 'delivery' then
    if ((p_ordine->>'data') || ' ' || (p_ordine->>'orario'))::timestamp <= ora_locale then
      raise exception 'LL:Scegli un orario di consegna futuro.';
    end if;
    begin
      insert into public.delivery_slot_reservations (delivery_date, delivery_time)
        select delivery_date, delivery_time from jsonb_populate_record(null::public.delivery_slot_reservations,
          jsonb_build_object('delivery_date', p_ordine->>'data', 'delivery_time', p_ordine->>'orario'));
    exception when unique_violation then
      raise exception 'LL:Questo orario è stato appena prenotato. Scegline un altro.';
    end;
  end if;

  if tipo in ('milanese','game') then
    if cliente_vip is null then raise exception 'LL:Accedi con il profilo VIP associato al buono.'; end if;
    if tipo = 'milanese' then
      ricevuta := public.llm_checkout(cliente_vip, v_codice, 'consume', p_firma, sub, consegna, punti);
    else
      if v_codice ~ '^LLG-AD2625[A-F0-9]{18}$' then
        ricevuta := public.ll_avv26_spendi(p_customer_id => cliente_vip, p_code => v_codice, p_request_key => p_id,
          p_context_hash => p_firma, p_total_cents => sub, p_points => punti, p_delivery_cents => consegna);
      end if;
      if ricevuta is null or ricevuta = 'null'::jsonb then
        ricevuta := public.llg_consume(cliente_vip, v_codice, p_id, p_firma, sub, punti, consegna);
      end if;
    end if;
    if ricevuta->>'error' is not null or ricevuta->>'orderId' is null or ricevuta->>'appliedCents' is null then
      raise exception 'LL:Verifica il buono e il saldo punti nel tuo profilo VIP.';
    end if;
    sconto := (ricevuta->>'appliedCents')::integer;
    ordine_vip := ricevuta->>'orderId';
  else
    if tipo = 'tetris' then
      update public.tetris_reward_codes set used_at = clock_timestamp()
        where code = v_codice and used_at is null and amount in (5,10) returning amount into valore;
      if not found then raise exception 'LL:Premio Tetris non disponibile.'; end if;
      sconto := round(valore * 100);
    elsif tipo = 'catalogo' then
      select case when d.tipo = 'percentuale' then 'percentuale' else 'fisso' end, d.valore
        into tipo_sconto, valore from public.discount_codes d
        where d.codice = v_codice and d.attivo and (d.scadenza is null or d.scadenza::date >= ora_locale::date)
          and (d.max_utilizzi is null or coalesce(d.utilizzi,0) < d.max_utilizzi) for update;
      if not found then raise exception 'LL:Codice sconto scaduto o esaurito.'; end if;
      update public.discount_codes set utilizzi = coalesce(utilizzi,0)+1 where discount_codes.codice = v_codice;
    elsif tipo = 'storico' then
      valore := abs((p_buono->>'valore')::numeric);
      tipo_sconto := case when (p_buono->>'valore')::numeric > 0 then 'percentuale' else 'fisso' end;
    end if;
    if tipo_sconto is not null then
      sconto := case when tipo_sconto = 'percentuale' then round(sub * valore / 100) else round(valore * 100) end;
    end if;
    if punti > 0 then
      update public.vip_customers set punti = coalesce(vip_customers.punti,0) - (p_buono->>'punti')::integer
        where id::text = cliente_vip and telefono = p_ordine->'cliente'->>'telefono'
          and coalesce(vip_customers.punti,0) >= (p_buono->>'punti')::integer returning id::text into profilo;
      if not found then raise exception 'LL:Punti VIP insufficienti per i premi nel carrello.'; end if;
    end if;
    insert into public.vip_orders(customer_id, totale_prodotti, costo_consegna, stato)
      select id, sub / 100.0, consegna / 100.0, 'pending' from public.vip_customers
      where telefono = p_ordine->'cliente'->>'telefono' returning id::text into ordine_vip;
  end if;

  sconto := greatest(0, least(sconto, sub));
  netto := sub::bigint - sconto + consegna;
  if netto <> atteso then raise exception 'LL:Il totale è cambiato. Controlla il carrello e riapplica lo sconto.'; end if;
  insert into public.ordini_sito(riferimento, firma, cliente, modalita, data_consegna, orario_consegna,
      prodotti, scorte_scalate, totale_prodotti, consegna, sconto, totale, codice_sconto, ordine_vip)
    values(p_id, p_firma, p_ordine->'cliente', p_ordine->>'modalita', nullif(p_ordine->>'data',''), nullif(p_ordine->>'orario',''),
      p_ordine->'righe', p_scorte, sub / 100.0, consegna / 100.0, sconto / 100.0, netto / 100.0, v_codice, ordine_vip);
  return jsonb_build_object('id', p_id, 'sconto', sconto / 100.0, 'totale', netto / 100.0, 'vip', ordine_vip);
end;
$$;

revoke execute on function public.ll_conferma_ordine_sito(uuid,text,jsonb,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.ll_conferma_ordine_sito(uuid,text,jsonb,jsonb,jsonb) to service_role;
notify pgrst, 'reload schema';
commit;
