-- Preserve registrations and the edit codes saved by the pilot.
create schema nt_private;
revoke all on schema nt_private from public, anon, authenticated;
grant usage on schema nt_private to anon,authenticated;
alter default privileges in schema nt_private revoke execute on functions from public;

create table nt_private.managers(user_id uuid primary key references auth.users(id) on delete cascade);
alter table nt_private.managers enable row level security;
-- Set the organizer's email locally without committing personal data.
insert into nt_private.managers select id from auth.users where lower(email)=lower(current_setting('neemia.admin_email',true)) and email_confirmed_at is not null;
do $$begin if (select count(*) from nt_private.managers)<>1 then raise exception 'Administratorul trebuie verificat'; end if;end$$;

alter table public.registrations
 alter column station_id drop not null,
 add column kind text check(kind in ('car','van')),
 add column offered integer[],
 add column seat_no integer,
 add column driver_ok boolean not null default false,
 add column picked boolean not null default false,
 add column finished boolean not null default false,
 add column pair uuid,
 add column attempt uuid,
 add constraint nt_pass_station check(role='driver' or station_id is not null);
create unique index nt_edit_code on public.registrations(edit_token);
create unique index nt_attempt on public.registrations(attempt) where attempt is not null;
create index nt_event_station on public.registrations(event_id,station_id,role);
create index nt_station on public.registrations(station_id);
create table nt_private.stops(
 driver uuid not null references public.registrations(id) on delete cascade,
 station integer not null references public.stations(id),
 at_time time, primary key(driver,station));
alter table nt_private.stops enable row level security;
create index nt_stops_station on nt_private.stops(station);
revoke all on nt_private.managers,nt_private.stops from public,anon,authenticated;
insert into nt_private.stops select id,station_id,pickup_time from public.registrations where role='driver';
update public.registrations set kind=case when seats>4 then 'van' else 'car' end,
 offered=array(select generate_series(1,seats)), station_id=null where role='driver';
with numbered as (select id,row_number() over(partition by assigned_driver order by created_at,id) as num from public.registrations where assigned_driver is not null)
update public.registrations r set seat_no=n.num,driver_ok=true,pair=gen_random_uuid() from numbered n where n.id=r.id;
create unique index nt_unique_seat on public.registrations(assigned_driver,seat_no);
alter table public.registrations add constraint nt_pair_state check (
 (assigned_driver is null and seat_no is null and pair is null and not (confirmed or driver_ok or picked)) or
 (assigned_driver is not null and role='passenger' and seat_no is not null and pair is not null and (not picked or (confirmed and driver_ok))));

-- Only a revision counter goes over the realtime channel.
create table public.nt_signal(singleton boolean primary key default true check(singleton), rev bigint not null default 0);
alter table public.nt_signal enable row level security;
revoke all on table public.nt_signal from public,anon,authenticated;
grant select on table public.nt_signal to anon, authenticated;
create policy nt_watch on public.nt_signal for select to anon,authenticated using(true);
insert into public.nt_signal default values;
alter publication supabase_realtime add table public.nt_signal;

create or replace function public.transport_capacity() returns trigger language plpgsql set search_path='' as $$
declare d public.registrations%rowtype;
begin
 if new.assigned_driver is null then
   new.seat_no=null; new.confirmed=false; new.driver_ok=false; new.picked=false; new.pair=null;
 else
   select * into d from public.registrations where id=new.assigned_driver for update;
   if not found or d.role<>'driver' or d.finished or new.role<>'passenger' or new.event_id<>d.event_id or
     not exists(select 1 from nt_private.stops s where s.driver=d.id and s.station=new.station_id and s.at_time is not null)
     then raise exception 'Șoferul nu preia pasageri din această stație.'; end if;
   if new.assigned_driver is distinct from old.assigned_driver then
     new.confirmed=false;new.picked=false;new.pair=gen_random_uuid();
     if new.seat_no is not distinct from old.seat_no then new.seat_no=null;end if;
   end if;
   if new.seat_no is null then
     select n into new.seat_no from unnest(d.offered) n where not exists(
       select 1 from public.registrations p where p.assigned_driver=d.id and p.seat_no=n and p.id<>new.id)
       order by n limit 1;
   end if;
   if new.seat_no is null or not (new.seat_no=any(d.offered)) then raise exception 'Nu mai sunt locuri libere în mașină.'; end if;
 end if;
 return new;
end $$;
revoke all on function public.transport_capacity() from public,anon,authenticated;

create function nt_private.short_name(n text) returns text language sql immutable set search_path='' as $$
 select split_part(btrim(n),' ',1)||case when strpos(btrim(n),' ')>0 then ' '||left(regexp_replace(btrim(n),'^.* ',''),1)||'.' else '' end
$$;

create function nt_private.snapshot(input jsonb) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
 uid uuid:=auth.uid();
 admin boolean:=coalesce((input->>'admin')::boolean,false);
 eid integer:=(input->>'event')::integer;
 t uuid:=(input->>'token')::uuid;
 me public.registrations%rowtype;
 ev jsonb;st jsonb;mine jsonb;extra jsonb:='{}';tot jsonb;
begin
 if admin and (uid is null or not exists(select 1 from nt_private.managers where user_id=uid)) then
   raise exception 'Acces rezervat administratorului.' using errcode='42501';
 end if;
 select * into me from public.registrations where edit_token=t;
 if me.id is not null and not admin then eid=me.event_id;end if;
 if eid is null then
   select id into eid from public.events where active or admin
   order by active desc,case when starts_at>=now() then 0 when starts_at is null then 1 else 2 end,
     case when starts_at>=now() then starts_at end,starts_at desc,id limit 1;
 end if;
 select coalesce(jsonb_agg(to_jsonb(e) order by e.active desc, case when starts_at>=now() then 0 when starts_at is null then 1 else 2 end,
  case when starts_at>=now() then starts_at end,starts_at desc,e.id),'[]') into ev
  from public.events e where e.active or admin or me.event_id=e.id;
 if not exists(select 1 from public.events e where e.id=eid and (admin or e.active or me.event_id=e.id)) then eid=null; end if;

 with drivers as (
   select d.id,d.name,d.vehicle,d.seats-count(p.id) as free
   from public.registrations d left join public.registrations p on p.assigned_driver=d.id
   where d.event_id=eid and d.role='driver' and not d.finished group by d.id
 ), nums as (
   select station_id,count(*) as total,count(*) filter(where assigned_driver is null) as waiting,
    count(*) filter(where confirmed and driver_ok) as ok
   from public.registrations where event_id=eid and role='passenger' group by station_id
 )
 select coalesce(jsonb_agg(jsonb_build_object(
   'id',s.id,'locality',s.locality,'pickup',s.pickup,'active',s.active,
   'total',coalesce(n.total,0),'waiting',coalesce(n.waiting,0),'ok',coalesce(n.ok,0),
   'drivers',(select coalesce(jsonb_agg(jsonb_build_object('name',nt_private.short_name(d.name),'vehicle',d.vehicle,'at',to_char(x.at_time,'HH24:MI'),'free',d.free) order by x.at_time,d.id),'[]')
        from nt_private.stops x join drivers d on d.id=x.driver where x.station=s.id and x.at_time is not null and s.active and
        (admin or s.id=me.station_id or s.id=(input->>'preview')::integer) and exists(select 1 from public.events e where e.id=eid and e.active))
   ) order by case when s.locality='Mediaș' then 0 else 1 end,
       case when s.locality='Mediaș' then case s.pickup when 'Vitro' then 1 when 'Moșnei' then 2 when 'Gura Câmpului' then 3 else 4 end else 5 end,s.id),'[]')
  into st from public.stations s left join nums n on n.station_id=s.id where s.active or admin or me.station_id=s.id or exists(select from nt_private.stops x where x.driver=me.id and x.station=s.id);

 select jsonb_build_object('drivers',count(*) filter(where role='driver' and not finished),
   'offered',coalesce(sum(seats) filter(where role='driver' and not finished),0),
   'taken',count(*) filter(where assigned_driver is not null and not finished),
   'passengers',count(*) filter(where role='passenger'),
   'waiting',count(*) filter(where role='passenger' and assigned_driver is null),
   'confirmed',count(*) filter(where confirmed and driver_ok),
   'picked',count(*) filter(where picked)) into tot from public.registrations where event_id=eid;
 if me.id is not null and not admin then
   mine=to_jsonb(me)-'edit_token'-'attempt';
   if me.role='passenger' then
     mine=mine||jsonb_build_object('ride',(select jsonb_build_object('name',d.name,'vehicle',d.vehicle,'at',to_char(x.at_time,'HH24:MI'))
      from public.registrations d join nt_private.stops x on d.id=x.driver and x.station=me.station_id where d.id=me.assigned_driver));
   else
     mine=mine||jsonb_build_object('stops',(select coalesce(jsonb_agg(jsonb_build_object('station',x.station,'at',to_char(x.at_time,'HH24:MI')) order by x.at_time,x.station),'[]')
        from nt_private.stops x where x.driver=me.id),
      'passengers',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'station_id',p.station_id,'seat_no',p.seat_no,'name',case when p.confirmed then p.name else nt_private.short_name(p.name) end,'confirmed',p.confirmed,'driver_ok',p.driver_ok,'picked',p.picked,'pair',p.pair) order by p.seat_no),'[]')
        from public.registrations p where p.assigned_driver=me.id),
      'candidates',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'station_id',p.station_id,'name',nt_private.short_name(p.name)) order by p.created_at,p.id),'[]')
        from public.registrations p join nt_private.stops x on x.station=p.station_id and x.driver=me.id and x.at_time is not null
        where p.role='passenger' and p.event_id=eid and p.assigned_driver is null and not me.finished and exists(select 1 from public.events e where e.id=eid and e.active)));
   end if;
 end if;
 if admin then
   extra=jsonb_build_object('admin',true,
    'entries',(select coalesce(jsonb_agg((to_jsonb(r)-'edit_token'-'attempt')||jsonb_build_object('stops',(select coalesce(jsonb_agg(jsonb_build_object('station',x.station,'at',to_char(x.at_time,'HH24:MI')) order by x.at_time,x.station),'[]') from nt_private.stops x where x.driver=r.id)) order by r.created_at,r.id),'[]') from public.registrations r where r.event_id=eid),
    'proposals',(select coalesce(jsonb_agg(to_jsonb(p) order by p.created_at),'[]') from public.station_proposals p));
 end if;
 return jsonb_build_object('event',eid,'events',ev,'stations',st,'me',mine,'totals',tot,
   'rev',(select rev from public.nt_signal))||extra;
end $$;

create function nt_private.change(input jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid();
 admin boolean:=coalesce((input->>'admin')::boolean,false);
 op text:=input->>'op'; t uuid:=(input->>'token')::uuid; nonce uuid:=(input->>'attempt')::uuid;
 eid integer:=(input->>'event')::integer; sid integer:=(input->>'station')::integer;
 actor public.registrations%rowtype; pax public.registrations%rowtype; dr public.registrations%rowtype;
 loc text:=btrim(input->>'locality'); spot text:=btrim(input->>'pickup'); nm text:=regexp_replace(btrim(input->>'name'),'\s+',' ','g');
 car text:=btrim(input->>'vehicle'); typ text:=input->>'kind'; hr text:=input->>'time'; se integer[];
 ref uuid:=(input->>'person')::uuid; a boolean; oldtime time; res jsonb:='{}'; driver_id uuid;
begin
 if admin and (uid is null or not exists(select 1 from nt_private.managers where user_id=uid)) then
   raise exception 'Acces rezervat administratorului.' using errcode='42501';
 end if;
 if input is null or length(input::text)>4500 then raise exception 'Verifică datele introduse.';end if;
 -- All mutations take one short lock. Reads stay non-blocking and the notification commits with the write.
 perform 1 from public.nt_signal where singleton for update;
 if op in ('event','save_station','proposal_decision','enable_station','enable_event') then
   if not admin then raise exception 'Acces rezervat administratorului.' using errcode='42501';end if;
   if op='event' then
     if coalesce(length(nm),0) not between 2 and 100 then raise exception 'Completează numele evenimentului.';end if;
     if eid is null then
       insert into public.events(title,starts_at) values(nm,nullif(input->>'date','')::timestamp at time zone 'Europe/Bucharest') returning id into eid;
     else
       update public.events set title=nm,starts_at=nullif(input->>'date','')::timestamp at time zone 'Europe/Bucharest' where id=eid;
       if not found then raise exception 'Eveniment inexistent.';end if;
     end if;
     res=jsonb_build_object('event',eid);
   elsif op='enable_event' then
     update public.events set active=(input->>'enabled')::boolean where id=eid;
     if not found then raise exception 'Eveniment inexistent.';end if;
   elsif op='enable_station' then
     a=(input->>'enabled')::boolean;
     if not a and exists(select from public.registrations r
       where not r.finished and (r.station_id=sid or exists(select from nt_private.stops x where x.driver=r.id and x.station=sid)))
       then raise exception 'Stația are curse sau cereri active. Mută-le înainte de dezactivare.';end if;
     update public.stations set active=a where id=sid;
     if not found then raise exception 'Stație inexistentă.';end if;
   else
     if op='proposal_decision' then
       delete from public.station_proposals where id=(input->>'proposal')::uuid returning locality,pickup into loc,spot;
       if not found then raise exception 'Propunerea a fost deja rezolvată.';end if;
       sid=null;
     end if;
     if op='save_station' or (input->>'approve')::boolean then
       if coalesce(length(loc),0) not between 2 and 100 or coalesce(length(spot),0) not between 2 and 150 then raise exception 'Completează localitatea și punctul de întâlnire.';end if;
       if exists(select from public.stations where lower(locality)=lower(loc) and lower(pickup)=lower(spot) and id is distinct from sid) then raise exception 'Stația există deja. Verifică și stațiile inactive.';end if;
       if sid is null then
         insert into public.stations(name,locality,pickup) values(loc||' – '||spot,loc,spot);
       else
         update public.stations set name=loc||' – '||spot,locality=loc,pickup=spot where id=sid;
         if not found then raise exception 'Stație inexistentă.';end if;
         update public.registrations set confirmed=false,pair=gen_random_uuid()
          where station_id=sid and assigned_driver is not null and not picked and event_id in(select id from public.events where active);
       end if;
     end if;
   end if;
 elsif op='propose' then
   if coalesce(length(nm),0) not between 2 and 100 or coalesce(length(loc),0) not between 2 and 100 or coalesce(length(spot),0) not between 2 and 150 then raise exception 'Completează toate câmpurile.';end if;
   if exists(select from public.stations where lower(locality)=lower(loc) and lower(pickup)=lower(spot)) or
      exists(select from public.station_proposals where lower(locality)=lower(loc) and lower(pickup)=lower(spot)) then raise exception 'Stația există sau a fost deja propusă.';end if;
   insert into public.station_proposals(locality,pickup,proposed_by) values(loc,spot,nm);
 else
   if op='join' then
     if nonce is null or t is not null or admin then raise exception 'Cerere nevalidă.';end if;
     select * into actor from public.registrations where attempt=nonce;
     if found then
       if actor.event_id is distinct from eid or actor.name is distinct from nm or actor.role is distinct from input->>'role' then raise exception 'Înscrierea s-a schimbat.';end if;
       return jsonb_build_object('ok',true,'token',actor.edit_token,'event',actor.event_id);
     end if;
   else
     if admin then
       select * into actor from public.registrations where id=ref and event_id=eid;
     else
       select * into actor from public.registrations where edit_token=t;
     end if;
     if actor.id is null then
       if op='cancel' and t is not null and not admin then return jsonb_build_object('ok',true,'absent',true);end if;
       raise exception 'Înscrierea nu mai există. Actualizează pagina.';
     end if;
     if eid is not null and eid<>actor.event_id then raise exception 'Verifică evenimentul ales.';end if;
     eid=actor.event_id;
     if actor.finished then raise exception 'Cursa este finalizată.';end if;
   end if;
   if not exists(select from public.events where id=eid and (active or (op='cancel' and admin))) then raise exception 'Înscrierile sunt închise pentru acest eveniment.';end if;

   if op in ('join','edit') then
     if op='join' then actor.role=input->>'role';end if;
     if coalesce(length(nm),0) not between 2 and 100 or nm !~ '[[:alpha:]]' then raise exception 'Completează numele.';end if;
     if actor.role='driver' then
       if coalesce(length(car),0) not between 2 and 80 or coalesce(typ,'') not in ('car','van') then raise exception 'Completează mașina și tipul ei.';end if;
       if coalesce(hr,'') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'Alege ora plecării.';end if;
       select array_agg(distinct v::int order by v::int) into se from jsonb_array_elements_text(input->'seats') v;
       if se is null or array_position(se,null) is not null or se[1]<1 or se[cardinality(se)]>(case typ when 'van' then 8 else 4 end)
         then raise exception 'Selectează cel puțin un loc valid.';end if;
       if op='join' then
         insert into public.registrations(event_id,name,role,vehicle,seats,offered,kind,pickup_time,attempt)
         values(eid,nm,'driver',car,cardinality(se),se,typ,hr::time,nonce) returning edit_token into t;
       else
         if exists(select 1 from public.registrations where assigned_driver=actor.id and not(seat_no=any(se))) then raise exception 'Păstrează locurile deja rezervate.';end if;
         if exists(select 1 from nt_private.stops where driver=actor.id and at_time<hr::time) then raise exception 'Ai o oprire înainte de plecare. Modifică mai întâi ora opririi.';end if;
         if (car,typ,nm) is distinct from (actor.vehicle,actor.kind,actor.name) then
           update public.registrations set confirmed=false,pair=gen_random_uuid() where assigned_driver=actor.id and not picked;
         end if;
         update public.registrations set name=nm,vehicle=car,seats=cardinality(se),offered=se,kind=typ,pickup_time=hr::time where id=actor.id;
       end if;
     elsif actor.role='passenger' then
       if not exists(select from public.stations where active and id=sid) then raise exception 'Alege o stație activă.';end if;
       if op='join' then
         insert into public.registrations(event_id,station_id,name,role,seats,attempt) values(eid,sid,nm,'passenger',1,nonce) returning edit_token into t;
       else
         if actor.picked then raise exception 'Pasager deja preluat.';end if;
         if sid<>actor.station_id then
           update public.registrations set station_id=sid,name=nm,assigned_driver=null where id=actor.id;
         else
           update public.registrations set name=nm where id=actor.id;
         end if;
       end if;
     else raise exception 'Rol invalid.';end if;
     if op='join' then res=jsonb_build_object('token',t,'event',eid);end if;

   elsif op='cancel' then
     if (actor.picked or exists(select from public.registrations where assigned_driver=actor.id and picked)) then raise exception 'Cursa este în desfășurare. Verifică pasagerii preluați.';end if;
     if actor.role='driver' then
       update public.registrations set assigned_driver=null,finished=false where assigned_driver=actor.id;
     end if;
     delete from public.registrations where id=actor.id;

   elsif op in ('stop','unstop','finish') then
     if actor.role<>'driver' then raise exception 'Doar șoferul poate gestiona traseul.';end if;
     if op='finish' then
       if exists(select from public.registrations where assigned_driver=actor.id and not picked) then raise exception 'Verifică mai întâi pasagerii nepreluați.';end if;
       update public.registrations set finished=true where assigned_driver=actor.id or id=actor.id;
     elsif op='unstop' then
       if exists(select from public.registrations where assigned_driver=actor.id and station_id=sid) then raise exception 'Eliberează întâi rezervările de la această stație.';end if;
       delete from nt_private.stops where driver=actor.id and station=sid;
     else
       if not exists(select from public.stations where active and id=sid) then raise exception 'Această stație nu mai este activă.';end if;
       if coalesce(hr,'') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' or hr::time<actor.pickup_time then raise exception 'Ora de preluare trebuie să fie cel puțin ora plecării.';end if;
       select at_time into oldtime from nt_private.stops where driver=actor.id and station=sid;
       if found and oldtime is distinct from hr::time then
         if exists(select from public.registrations where assigned_driver=actor.id and station_id=sid and picked) then raise exception 'Ai preluat deja pasageri din această stație.';end if;
         update public.registrations set confirmed=false,pair=gen_random_uuid() where assigned_driver=actor.id and station_id=sid;
       end if;
       insert into nt_private.stops(driver,station,at_time) values(actor.id,sid,hr::time) on conflict(driver,station) do update set at_time=excluded.at_time;
     end if;

   elsif op in ('take','assign','release','confirm','accept','pickup','undo') then
     if actor.role='driver' and not admin then
       select * into pax from public.registrations where id=ref and role='passenger' and event_id=eid;
       if pax.id is null or (op<>'take' and pax.assigned_driver is distinct from actor.id) then raise exception 'Verifică lista actualizată.';end if;
     elsif actor.role='passenger' then pax=actor;
     else raise exception 'Selectează pasagerul.';end if;
     if pax.finished or (pax.picked and op<>'undo') then raise exception 'Pasagerul a fost preluat.';end if;
     if op in ('take','assign') then
       if op='take' then
         if actor.role<>'driver' or admin or pax.assigned_driver is not null or sid is distinct from pax.station_id then raise exception 'Pasagerul nu mai așteaptă în această stație.';end if;
         driver_id=actor.id;
       else
         if not admin then raise exception 'Doar administratorul poate repartiza.';end if;
         driver_id=(input->>'driver')::uuid;
         if pax.pair is distinct from (input->>'pair')::uuid then raise exception 'Repartizarea s-a schimbat.';end if;
       end if;
       if driver_id is null or driver_id=pax.assigned_driver then raise exception 'Selectează un alt șofer.';end if;
       select * into dr from public.registrations where id=driver_id and role='driver' and event_id=eid and not finished for update;
       if dr.id is null or not exists(select from nt_private.stops x join public.stations s on s.id=x.station where x.driver=dr.id and x.station=pax.station_id and x.at_time is not null and s.active) then raise exception 'Șoferul nu a selectat această stație.';end if;
       update public.registrations set assigned_driver=dr.id,driver_ok=(op='take'),seat_no=case when op='take' then (input->>'seat')::int else null end where id=pax.id;
     else
       if pax.pair is null or pax.pair is distinct from (input->>'pair')::uuid then raise exception 'Rezervarea s-a schimbat. Verifică din nou ora și șoferul.';end if;
       if op='release' then
         update public.registrations set assigned_driver=null where id=pax.id;
       elsif op='confirm' and not admin and actor.role='passenger' then
         update public.registrations set confirmed=true where id=pax.id;
       elsif op='accept' and not admin and actor.role='driver' then
         update public.registrations set driver_ok=true where id=pax.id;
       elsif op in ('pickup','undo') and (admin or actor.role='driver') and pax.confirmed and pax.driver_ok then
         update public.registrations set picked=(op='pickup') where id=pax.id;
       else raise exception 'Verifică întâi confirmările ambelor persoane.';end if;
     end if;
   else raise exception 'Operațiune necunoscută.';end if;
 end if;
 update public.nt_signal set rev=rev+1 where singleton;
 return res||jsonb_build_object('ok',true);
end $$;

create function public.nt_read(input jsonb) returns jsonb language sql stable security invoker set search_path='' as $$select nt_private.snapshot(input)$$;
create function public.nt_write(input jsonb) returns jsonb language sql volatile security invoker set search_path='' as $$select nt_private.change(input)$$;
revoke all on all functions in schema nt_private from public,anon,authenticated;
revoke all on function public.nt_read(jsonb),public.nt_write(jsonb) from public,anon,authenticated;
grant execute on function nt_private.snapshot(jsonb),nt_private.change(jsonb),public.nt_read(jsonb),public.nt_write(jsonb) to anon,authenticated;
notify pgrst,'reload schema';
