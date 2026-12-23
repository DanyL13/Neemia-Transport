begin;
set local role anon;
do $$
declare
 v jsonb; vals jsonb; s jsonb; d uuid; c uuid; m uuid; q uuid; pp uuid; pp2 uuid;
 a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); w uuid:=gen_random_uuid(); eid int; sid int; n int;
begin
 select id into eid from jsonb_to_recordset(public.nt_read('{}')->'events') as e(id int,title text) where title='Eveniment de test';
 select id into sid from jsonb_to_recordset(public.nt_read('{}')->'stations') as st(id int,pickup text) where pickup='Vitro';
 assert eid is not null and sid is not null;
 begin
   perform public.nt_read('{"admin":true}');raise exception 'Acces admin neprotejat';
 exception when insufficient_privilege then null;end;
 v=jsonb_build_object('op','join','role','driver','event',eid,'name','Șofer QA','vehicle','Mașină Test','kind','van','time','16:00','seats',jsonb_build_array(7),'attempt',a);
 d=(public.nt_write(v)->>'token')::uuid;
 assert d is not null and d=(public.nt_write(v)->>'token')::uuid;
 vals=jsonb_build_object('token',d);
 s=public.nt_read(vals);
 assert s#>>'{me,stops}'='[]' and s#>>'{me,offered,0}'='7' and s#>>'{me,station_id}' is null;
 perform public.nt_write(vals||jsonb_build_object('op','stop','station',sid,'time','16:12'));
 perform public.nt_write(vals||jsonb_build_object('op','stop','station',(select id from jsonb_to_recordset(s->'stations') as st(id int,pickup text) where pickup='Moșnei' limit 1),'time','16:20'));
 assert jsonb_array_length(public.nt_read(vals)#>'{me,stops}')=2;
 v=jsonb_build_object('op','join','role','passenger','event',eid,'name','Pasager QA','station',sid,'attempt',b);
 c=(public.nt_write(v)->>'token')::uuid;
 m=(public.nt_write(v||jsonb_build_object('name','Pasager secund','attempt',w))->>'token')::uuid;
 q=(public.nt_read(jsonb_build_object('token',c))#>>'{me,id}')::uuid;
 pp2=(public.nt_read(jsonb_build_object('token',m))#>>'{me,id}')::uuid;
 assert q is not null and pp2 is not null;
 assert not(public.nt_read(vals)::text like '%'||c::text||'%');
 perform public.nt_write(vals||jsonb_build_object('op','take','station',sid,'person',q,'seat',7));
 s=public.nt_read(jsonb_build_object('token',c));
 assert s#>>'{me,seat_no}'='7' and s#>>'{me,ride,at}'='16:12' and (s#>>'{me,driver_ok}')::boolean;
 begin
   perform public.nt_write(vals||jsonb_build_object('op','take','station',sid,'person',pp2));raise exception 'Capacitate depășită';
 exception when raise_exception then if sqlerrm not like 'Nu mai sunt locuri%' then raise;end if;end;
 pp=(s#>>'{me,pair}')::uuid;
 perform public.nt_write(jsonb_build_object('token',c,'op','confirm','pair',pp));
 perform public.nt_write(vals||jsonb_build_object('op','pickup','person',q,'pair',pp));
 assert (public.nt_read(jsonb_build_object('token',c))#>>'{me,picked}')::boolean;
 perform public.nt_write(vals||jsonb_build_object('op','undo','person',q,'pair',pp));
 perform public.nt_write(vals||jsonb_build_object('op','stop','station',sid,'time','16:15'));
 assert not(public.nt_read(jsonb_build_object('token',c))#>>'{me,confirmed}')::boolean;
 perform public.nt_write(jsonb_build_object('token',c,'op','cancel'));
 assert (public.nt_write(jsonb_build_object('token',c,'op','cancel'))->>'absent')::boolean;
 perform public.nt_write(vals||jsonb_build_object('op','take','station',sid,'person',pp2));
 perform public.nt_write(vals||'{"op":"cancel"}');
 assert public.nt_read(jsonb_build_object('token',m))#>>'{me,assigned_driver}' is null;
 perform public.nt_write(jsonb_build_object('token',m,'op','cancel'));
end $$;
select 'OK' as flow;
rollback;