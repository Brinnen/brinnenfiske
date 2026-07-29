-- Seed historical Krångtjärn trips from uncle notes
-- Owner: 8ed5ea99-dc34-40bd-851a-c4f33ecf4409

update public.events set
  description = 'Ej Per och David. Handla ICA Färila 5.000:-.',
  status = 'active'
where id = 'd0277b42-a54e-42f8-add7-03df5d2c2bda';


insert into public.diary_posts (event_id, user_id, title, content)
select 'd0277b42-a54e-42f8-add7-03df5d2c2bda', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2026-07-29 – 1/8', 'Ej Per och David.
Handla ICA Färila 5.000:-.'
where not exists (
  select 1 from public.diary_posts where event_id = 'd0277b42-a54e-42f8-add7-03df5d2c2bda' and title = '2026-07-29 – 1/8'
);


insert into public.shopping_items (event_id, name, category, created_by)
select v.event_id, v.name, v.category, v.created_by::uuid
from (values
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Gravningskryddor', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Huvudlampa', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Vantar', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Diskhandduk', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Flergångskassar', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Kylväskor', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Mössa', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Foppa-tofflor', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Sittunderlag (till båtarna)', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Flytväst', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Ekolod', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Sängkläder', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Medicin', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Simfötter', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Ipren', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Sockor', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Kockmössa', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Batterier', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Öskar', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Davids fiske', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Plåster', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Knivar (file)', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Vedkorg', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Håvar', 'pack', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409')
) as v(event_id, name, category, created_by)
where not exists (
  select 1 from public.shopping_items s where s.event_id = 'd0277b42-a54e-42f8-add7-03df5d2c2bda' and s.category = 'pack'
);


insert into public.shopping_items (event_id, name, category, created_by)
select v.event_id, v.name, v.category, v.created_by::uuid
from (values
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Potatisnål', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Plastfolie', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Toa', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Hushållspapper', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Choklad', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Flingor', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Mjölk', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Bröd (mjukt, hårt)', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Oxfilé', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Potatis', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Hamburgare', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Köttfärs', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Spaghetti', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Korv', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Dill', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Tomat', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Lök', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Vitlök', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Kaffe', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Ost', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Skinka', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Ris', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Majonnäs', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Sprutgrädde', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Grädde', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Tomatpuré', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Senap', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Ketchup', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Bregott', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Vitlökssmör', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Bea', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Öl', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Cola', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Chokladdryck', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Juice', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Fårfiol eller motsvarande', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Tändstickor', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Ägg', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Soppåsar', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Diskborste', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Disktrasor', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Scotch-svamp', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Kaviar', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Handtvål', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'),
  ('d0277b42-a54e-42f8-add7-03df5d2c2bda', 'Grillkol', 'buy', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409')
) as v(event_id, name, category, created_by)
where not exists (
  select 1 from public.shopping_items s where s.event_id = 'd0277b42-a54e-42f8-add7-03df5d2c2bda' and s.category = 'buy'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  '1177556a-8853-581e-997e-72f2aac227a6',
  'Krångtjärn 2012',
  'Owe, Uno och Per. Ca 3 nätter.',
  'Krångtjärn',
  '2012-07-01',
  '2012-07-04',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select '1177556a-8853-581e-997e-72f2aac227a6', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = '1177556a-8853-581e-997e-72f2aac227a6' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select '1177556a-8853-581e-997e-72f2aac227a6', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2012 – Owe, Uno och Per', 'Vi blev där 3 nätter, ett minimum, som vanligt kanon dagar. Ca 20 kg rensad fisk med oss hem, frysen full + ¾ kylväska färsk fisk.
Störst blev Uno och Owe, 1.5 kg. Lite för mycket mat, det fanns inte utrymme för ett rejält mål med fisk. Så skippa korvpaketet, eller kan vara bra att ha. Och glöm inte soporna.'
where not exists (
  select 1 from public.diary_posts where event_id = '1177556a-8853-581e-997e-72f2aac227a6' and title = '2012 – Owe, Uno och Per'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  '38df595f-2558-5569-9e66-f837d904ac54',
  'Krångtjärn 2013',
  'Owe, Uno, Per, David, Mikael och Jan.',
  'Krångtjärn',
  '2013-07-05',
  '2013-07-08',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select '38df595f-2558-5569-9e66-f837d904ac54', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = '38df595f-2558-5569-9e66-f837d904ac54' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select '38df595f-2558-5569-9e66-f837d904ac54', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2013-07-05 – 08', 'Owe, Uno, Per, David, Mikael och Jan.
44 öringar, ca 25 kg orensade öringar för första gången. Janne störst på 1.15 kg. Uno med 3 osannolika Yatzy-omgångar i rad, 306, 322 och 317.
Maten perfekt timad denna gång. Kaffepanna saknades.'
where not exists (
  select 1 from public.diary_posts where event_id = '38df595f-2558-5569-9e66-f837d904ac54' and title = '2013-07-05 – 08'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  '57d35d52-3d14-535e-af57-31de618e23c3',
  'Krångtjärn 2014',
  'Owe, Uno, Per, David, Jan, Adam och Jonathan.',
  'Krångtjärn',
  '2014-07-24',
  '2014-07-28',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select '57d35d52-3d14-535e-af57-31de618e23c3', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = '57d35d52-3d14-535e-af57-31de618e23c3' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select '57d35d52-3d14-535e-af57-31de618e23c3', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2014-07-24 – 28', 'Owe, Uno, Per, David, Jan, Adam och Jonathan.
Ca 60 öringar med hem, ca 40 kg fisk.
David störst på 1.29 kg. Gott om öring som inte var så välnärda.
Vi badade varje dag.
Jonathan fick sin första öring på kast, Äggsjön, 0.88 kg. Adam fick första och sista fisken.'
where not exists (
  select 1 from public.diary_posts where event_id = '57d35d52-3d14-535e-af57-31de618e23c3' and title = '2014-07-24 – 28'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  '54559c91-876f-5121-8dc5-d5a534ba48f3',
  'Krångtjärn 2015',
  'Owe, Uno, Per och David.',
  'Krångtjärn',
  '2015-07-29',
  '2015-07-31',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select '54559c91-876f-5121-8dc5-d5a534ba48f3', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = '54559c91-876f-5121-8dc5-d5a534ba48f3' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select '54559c91-876f-5121-8dc5-d5a534ba48f3', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2015-07-29 – 31', 'Owe, Uno, Per och David.
41 frysta och 19 färska öringar och 1 fryst röding med hem, ca 40 kg fisk.
Uno störst på 1.3 kg.
Owe en röding på 1.29 kg.
Ca 10 grader, blåsigt men kanonfiske.'
where not exists (
  select 1 from public.diary_posts where event_id = '54559c91-876f-5121-8dc5-d5a534ba48f3' and title = '2015-07-29 – 31'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  '73719fd4-9249-57e6-ae4d-0145ac4114d0',
  'Krångtjärn 2016',
  'Owe, Uno, Per, Mikael och Axel.',
  'Krångtjärn',
  '2016-07-21',
  '2016-07-24',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select '73719fd4-9249-57e6-ae4d-0145ac4114d0', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = '73719fd4-9249-57e6-ae4d-0145ac4114d0' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select '73719fd4-9249-57e6-ae4d-0145ac4114d0', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2016-07-21 – 24', 'Owe, Uno, Per, Mikael och Axel.
45 frysta och 19 färska öringar och 1 fryst albino öring (Axel på 4 hg) med hem, ca 45 kg fisk.
Uno störst på 1.4 kg.
Bra väder, ca 20 grader på dagarna. Vi kom in i ett riktigt åskväder, stod och väntade på regn vid bommen.
Owe Yatzy-kung, men ensam om att vara över 300, och det 3 gånger.'
where not exists (
  select 1 from public.diary_posts where event_id = '73719fd4-9249-57e6-ae4d-0145ac4114d0' and title = '2016-07-21 – 24'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  'fed9c988-8bd7-5e54-a5d7-73291e716128',
  'Krångtjärn 2017',
  'Owe, Uno, Per, Jan, Adam och Jonathan.',
  'Krångtjärn',
  '2017-08-03',
  '2017-08-06',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select 'fed9c988-8bd7-5e54-a5d7-73291e716128', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = 'fed9c988-8bd7-5e54-a5d7-73291e716128' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select 'fed9c988-8bd7-5e54-a5d7-73291e716128', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2017-08-03 – 06', 'Owe, Uno, Per, Jan, Adam och Jonathan.
52–55 kg fryst fisk med hem (6 kg i gasolfrysen över natten).
Jonathan störst på 1.08 kg, Owe 1.07.
Owe sumpade 3 mörkgrå muddlers på grund av amatörbeteende, dålig tafs och dåliga knutar.
Jonathan Yatzy-kung på 315.'
where not exists (
  select 1 from public.diary_posts where event_id = 'fed9c988-8bd7-5e54-a5d7-73291e716128' and title = '2017-08-03 – 06'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  'd5239a76-4908-53ae-a979-64dcdfc89ca9',
  'Krångtjärn 2018',
  'Owe (käken), Uno, David, Mikael, Jan, Axel och Jonathan.',
  'Krångtjärn',
  '2018-07-29',
  '2018-08-01',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select 'd5239a76-4908-53ae-a979-64dcdfc89ca9', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = 'd5239a76-4908-53ae-a979-64dcdfc89ca9' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select 'd5239a76-4908-53ae-a979-64dcdfc89ca9', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2018-07-29 – 08-01', 'Owe (käken), Uno, David, Mikael, Jan, Axel och Jonathan.
Ca 56 kg fisk hem. Owe en kasse på 20 kg, Janne en kasse på 16 kg, som Owe tog pga trasig frys, Uno 20 kg färsk fisk i Årefrysen. David var med ca 24 timmar, tåg hem från Duved. Janne störst på 1,17 kg, Uno och Mikael 1,14 kg. Uno en röding på ca 0,8 kg. Axel Yatzy-kung på 312.
Mikael rodde 3 gånger i rad med 1:a på Yatzy-tärning.
Inte en regndroppe – vi vadade i kalingarna och badade varje dag.
Mikael missade sin första flugfisk, på en muddler med silverkropp.'
where not exists (
  select 1 from public.diary_posts where event_id = 'd5239a76-4908-53ae-a979-64dcdfc89ca9' and title = '2018-07-29 – 08-01'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  '30069da7-dddc-5f6c-b277-c545ee9c6cff',
  'Gaundalen 2019',
  'Present till Owe – Owe, Uno, Jan, Mikael och Adam. Övernattning i Åre på uppresan.',
  'Gaundalen',
  '2019-07-27',
  '2019-08-01',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select '30069da7-dddc-5f6c-b277-c545ee9c6cff', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = '30069da7-dddc-5f6c-b277-c545ee9c6cff' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select '30069da7-dddc-5f6c-b277-c545ee9c6cff', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2019-07-27 – 08-01 Gaundalen', 'Present till Owe – Owe, Uno, Jan, Mikael och Adam.
112 öringar tog vi upp, vi åt ca 20 st och tog hem resterande.
På uppresan övernattade vi i Åre.
Adam störst på 1.05 i Stigån.
Mikael badade i Torrön i väntan på Stienar, många badade även i Grönli.'
where not exists (
  select 1 from public.diary_posts where event_id = '30069da7-dddc-5f6c-b277-c545ee9c6cff' and title = '2019-07-27 – 08-01 Gaundalen'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  '6dc80ad0-c0fd-588e-8d3d-9af2bfdf3ac9',
  'Krångtjärn 2020',
  'Nytt rekord 8 st: Uno, Owe, Jan, David (tåg hem lördag), Axel, Mikael, Adam och Jonathan.',
  'Krångtjärn',
  '2020-07-16',
  '2020-07-19',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select '6dc80ad0-c0fd-588e-8d3d-9af2bfdf3ac9', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = '6dc80ad0-c0fd-588e-8d3d-9af2bfdf3ac9' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select '6dc80ad0-c0fd-588e-8d3d-9af2bfdf3ac9', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2020-07-16 – 19', 'Nytt rekord 8 st.
Uno, Owe, Jan, David (tåg hem lördag), Axel, Mikael, Adam och Jonathan.
40 kg fisk med hem, varav ca 10 kg ofrysta (de stannade i Åre).
Numera nya åror i bägge båtarna.
Största 0.95 – Jan, Mikael och Jonathan.
Mikael 2 från Ankan.
David och Adam vandrade till Äggsjön.'
where not exists (
  select 1 from public.diary_posts where event_id = '6dc80ad0-c0fd-588e-8d3d-9af2bfdf3ac9' and title = '2020-07-16 – 19'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  '3e780fa2-dcf6-5cc4-ad51-c9ab69b533dd',
  'Krångtjärn 2021',
  'Uno, Owe, Jan, Axel, Per, David, Mikael och Jonathan. Första året med elmotorer.',
  'Krångtjärn',
  '2021-08-02',
  '2021-08-05',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select '3e780fa2-dcf6-5cc4-ad51-c9ab69b533dd', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = '3e780fa2-dcf6-5cc4-ad51-c9ab69b533dd' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select '3e780fa2-dcf6-5cc4-ad51-c9ab69b533dd', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2021-08-02 – 05', 'Uno, Owe, Jan, Axel, Per, David, Mikael och Jonathan.
Första året med elmotorer.
Axel störst på 1.15 kg.
Draget för turen: Jan och Jonathans rosa Turbo.
59,25 kg fisk hem.
24 kg i frysen första dagen.
24 kg fisk i frysen 3:e dagen.
11,25 kg 4:e dagen.'
where not exists (
  select 1 from public.diary_posts where event_id = '3e780fa2-dcf6-5cc4-ad51-c9ab69b533dd' and title = '2021-08-02 – 05'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  'f9ac5e18-3411-5bed-8b8d-99c958fe36f2',
  'Krångtjärn 2022',
  'Alla 9. ICA Centrum Åre 5.357:-, totalt 11.330:- (ej bensin och el).',
  'Krångtjärn',
  '2022-07-25',
  '2022-07-28',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select 'f9ac5e18-3411-5bed-8b8d-99c958fe36f2', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = 'f9ac5e18-3411-5bed-8b8d-99c958fe36f2' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select 'f9ac5e18-3411-5bed-8b8d-99c958fe36f2', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2022-07-25 – 28', 'Alla 9.
ICA Centrum Åre 5.357:-, totalt 11.330:-, ej bensin och el med.
52 frysta + 14 färska öringar hem.
43 kg, snittvikt 0,65.
Owe störst på 1,48 – dynamit.
Ingen över 300 på Yatzy.
Ny form av Yatzy, då 3 gick till final, utslagning av de 6 första.
Mikael gick ner i ett myrhål, svårt att få av stövlarna, det skedde när David, Adam och Mikael gick till Stenbäcksstugan.'
where not exists (
  select 1 from public.diary_posts where event_id = 'f9ac5e18-3411-5bed-8b8d-99c958fe36f2' and title = '2022-07-25 – 28'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  'ea99f91e-8cbf-5ed8-b123-3be981b3a32b',
  'Krångtjärn 2023',
  'Uno, Owe, Janne, Micke och Jonathan.',
  'Krångtjärn',
  '2023-07-31',
  '2023-08-03',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select 'ea99f91e-8cbf-5ed8-b123-3be981b3a32b', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = 'ea99f91e-8cbf-5ed8-b123-3be981b3a32b' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select 'ea99f91e-8cbf-5ed8-b123-3be981b3a32b', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2023-07-31 – 3/8', 'Uno, Owe, Janne, Micke och Jonathan.
48 kg fisk hem, 32 kg fryst + 16 kg färsk.
Owe störst på rosa med ögat fel, 1.225 kg.
Janne 2 rödingar ca 7 hg.
Owe mest på Yatzy, 316.
Råttan var årets dyraste drag, 180:-.'
where not exists (
  select 1 from public.diary_posts where event_id = 'ea99f91e-8cbf-5ed8-b123-3be981b3a32b' and title = '2023-07-31 – 3/8'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  'd225692a-992a-5520-a799-35ef4f82c481',
  'Krångtjärn 2024',
  'Alla 8 utom David. Totalkostnad 9.140:- (bensin och el ej med).',
  'Krångtjärn',
  '2024-07-25',
  '2024-07-28',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select 'd225692a-992a-5520-a799-35ef4f82c481', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = 'd225692a-992a-5520-a799-35ef4f82c481' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select 'd225692a-992a-5520-a799-35ef4f82c481', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2024-07-25 – 28', 'Alla 8 utom David.
54 kilo fisk hem (40 frysta och 14 sista kvällen).
Totalkostnad: 9.140:-. Bensin och el ej med.
Axel Yatzy bäst på 320.
Jonte störst på 1,14 kg.
Per 0,96 efter utloppsbäcken.
Potatisen fick vi hämta i Njarka sameläger.
Uno första åvandring, mha Adam och Mikael som båda fick fisk.
Nytt batteri installerat i stugan.'
where not exists (
  select 1 from public.diary_posts where event_id = 'd225692a-992a-5520-a799-35ef4f82c481' and title = '2024-07-25 – 28'
);


insert into public.events (id, title, description, location, start_date, end_date, status, created_by)
values (
  '791efdd7-11eb-5027-8efb-78aec1714aed',
  'Krångtjärn 2025',
  'Alla 9. Maten perfekt (Per och Axel).',
  'Krångtjärn',
  '2025-07-18',
  '2025-07-21',
  'completed',
  '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  status = excluded.status;

insert into public.event_participants (event_id, email, user_id, display_name, role, joined_at)
select '791efdd7-11eb-5027-8efb-78aec1714aed', 'axel.brinnen@gmail.com', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', 'Axel Brinnen', 'owner', now()
where not exists (
  select 1 from public.event_participants where event_id = '791efdd7-11eb-5027-8efb-78aec1714aed' and user_id = '8ed5ea99-dc34-40bd-851a-c4f33ecf4409'
);

insert into public.diary_posts (event_id, user_id, title, content)
select '791efdd7-11eb-5027-8efb-78aec1714aed', '8ed5ea99-dc34-40bd-851a-c4f33ecf4409', '2025-07-18 – 21', 'Alla 9.
53 kg fryst + 5 kg färsk fisk.
Jonte störst 1.12.
Porla var med.
David några timmar på trassel.
Maten perfekt (Per och Axel).'
where not exists (
  select 1 from public.diary_posts where event_id = '791efdd7-11eb-5027-8efb-78aec1714aed' and title = '2025-07-18 – 21'
);
