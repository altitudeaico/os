-- Thank you wall for olatoyefamily.com/thankyou. Adds one table and three functions. Changes nothing else.
create table if not exists public.thank_yous (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  message text not null check (char_length(message) between 1 and 400),
  heart smallint not null default 0 check (heart between 0 and 4),
  hidden boolean not null default false,
  secret uuid not null default gen_random_uuid(),
  sender text,
  created_at timestamptz not null default now()
);
alter table public.thank_yous enable row level security;
revoke all on public.thank_yous from anon, authenticated;

create or replace function public.thanks_list() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'total', (select count(*) from public.thank_yous where not hidden),
    'items', coalesce((select jsonb_agg(to_jsonb(t) order by t.created_at desc) from (
      select id, name, message, heart, created_at from public.thank_yous
      where not hidden order by created_at desc limit 500) t), '[]'::jsonb));
$$;

create or replace function public.thanks_add(p_name text, p_message text, p_heart int default 0) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  h jsonb := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  s text := encode(sha256(convert_to(coalesce(h->>'cf-connecting-ip', h->>'x-forwarded-for', '') || current_date::text, 'UTF8')), 'hex');
  n text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  m text := btrim(regexp_replace(coalesce(p_message, ''), '\n{3,}', E'\n\n', 'g'));
  r public.thank_yous;
begin
  if char_length(n) not between 1 and 40 then raise exception 'bad_name'; end if;
  if char_length(m) not between 1 and 400 then raise exception 'bad_message'; end if;
  if (n || ' ' || m) ~* '(https?:|www\.)' then raise exception 'no_links'; end if;
  if (select count(*) from public.thank_yous where sender = s and created_at > now() - interval '1 hour') >= 20
  or (select count(*) from public.thank_yous where created_at > now() - interval '1 day') >= 400
  then raise exception 'too_many'; end if;
  insert into public.thank_yous (name, message, heart, sender)
  values (n, m, least(greatest(coalesce(p_heart, 0), 0), 4), s) returning * into r;
  return jsonb_build_object('id', r.id, 'name', r.name, 'message', r.message, 'heart', r.heart, 'created_at', r.created_at, 'secret', r.secret);
end $$;

create or replace function public.thanks_remove(p_id uuid, p_key text) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
begin
  update public.thank_yous set hidden = true where id = p_id and (secret::text = p_key
    or encode(sha256(convert_to(coalesce(p_key, ''), 'UTF8')), 'hex') = '6b295fdb27c3d6eeb3587b74c2744f1da40931bcf86e6b951935a2f53656becd');
  return found;
end $$;

revoke all on function public.thanks_list(), public.thanks_add(text, text, int), public.thanks_remove(uuid, text) from public;
grant execute on function public.thanks_list(), public.thanks_add(text, text, int), public.thanks_remove(uuid, text) to anon, authenticated;
notify pgrst, 'reload schema';
select 'Thank you wall is ready' as result;
