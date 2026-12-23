-- Run after GitHub Pages serves v8. Retire direct edits in the pilot.
revoke all on table public.registrations,public.station_proposals,public.stations,public.events from public,anon,authenticated;
revoke all on function public.transport_register(integer,integer,text,text,integer,text),public.transport_propose(text,text,text),public.transport_confirm(uuid),public.transport_time(uuid,time),public.transport_my(uuid), public.transport_overview(),public.transport_cancel(uuid) from public,anon,authenticated;
-- Catch any last pilot registrations submitted while Pages deployed.
insert into nt_private.stops(driver,station,at_time)
 select id,station_id,pickup_time from public.registrations
 where role='driver' and kind is null and station_id is not null on conflict do nothing;
update public.registrations set kind=case when seats>4 then 'van' else 'car' end,
 offered=array(select generate_series(1,seats)),station_id=null where role='driver' and kind is null;
alter table public.registrations add constraint nt_offer_shape check(
 (role='driver' and kind is not null and offered is not null and cardinality(offered)=seats and station_id is null)
 or (role='passenger' and offered is null and kind is null));
-- A previously opened tab can still cancel a registration using its private token.
create or replace function public.transport_cancel(t uuid) returns void language plpgsql security invoker set search_path='' as $$
begin perform nt_private.change(jsonb_build_object('token',t,'op','cancel')); end$$;
grant execute on function public.transport_cancel(uuid) to anon;
notify pgrst,'reload schema';
