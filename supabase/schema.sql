-- 校园美食街 · Supabase 建表脚本
-- 在 Supabase Dashboard → SQL Editor 中整段执行即可
-- 三张表：shops（商家） / dishes（菜品） / reviews（评价）

begin;

-- 1. 商家表
create table if not exists public.shops (
  id          bigserial primary key,
  name        text        not null,
  category    text        not null,
  location    text,
  phone       text,
  rating      numeric(2,1) default 4.5,
  open_time   text,
  created_at  timestamptz default now()
);

-- 2. 菜品表（关联商家）
create table if not exists public.dishes (
  id          bigserial primary key,
  shop_id     bigint      not null references public.shops(id) on delete cascade,
  name        text        not null,
  price       numeric(6,2) not null,
  spicy       boolean     default false,
  description text,
  created_at  timestamptz default now()
);

-- 3. 评价表（关联商家、菜品）
create table if not exists public.reviews (
  id          bigserial primary key,
  shop_id     bigint      not null references public.shops(id) on delete cascade,
  dish_id     bigint      references public.dishes(id) on delete set null,
  user_name   text        not null,
  rating      smallint    not null check (rating between 1 and 5),
  content     text,
  created_at  timestamptz default now()
);

-- 模拟数据：商家 8 条
insert into public.shops (name, category, location, phone, rating, open_time) values
  ('老碗面馆',   '面食', '一食堂二楼 12 号', '0411-8806-1001', 4.8, '10:30-21:30'),
  ('川味小厨',   '川菜', '二食堂一楼 03 号', '0411-8806-1002', 4.6, '10:30-22:00'),
  ('鲜果茶铺',   '饮品', '生活区步行街 A2', '0411-8806-1003', 4.7, '09:00-22:30'),
  ('晨光轻食',   '轻食', '三食堂一楼 08 号', '0411-8806-1004', 4.5, '07:30-20:00'),
  ('铁板炒饭',   '快餐', '二食堂二楼 15 号', '0411-8806-1005', 4.4, '10:00-21:00'),
  ('东北饺子王', '饺子', '一食堂三楼 06 号', '0411-8806-1006', 4.9, '10:30-21:00'),
  ('深夜烧烤',   '烧烤', '北门夜市 21 号',   '0411-8806-1007', 4.3, '17:00-01:00'),
  ('豆香早餐铺', '早餐', '三食堂一楼 01 号', '0411-8806-1008', 4.6, '06:30-11:00');

-- 模拟数据：菜品 8 条（每家一条代表作）
insert into public.dishes (shop_id, name, price, spicy, description) values
  (1, '招牌牛肉面',     18.00, false, '手工拉面配八小时牛骨汤，牛肉厚切'),
  (2, '水煮鱼片',       32.00, true,  '现片黑鱼，麻辣鲜香，可调辣度'),
  (3, '满杯百香果茶',   12.00, false, '当日鲜果现榨，少冰可备注'),
  (4, '鸡胸牛油果沙拉', 22.00, false, '低卡高蛋白，附油醋汁'),
  (5, '黑椒牛肉炒饭',   16.00, false, '铁板现炒，加蛋加肠可另点'),
  (6, '三鲜虾仁水饺',   20.00, false, '现包现煮，一份 15 只'),
  (7, '烤五花肉串',      3.00, true,  '按串计价，孜然辣椒面自选'),
  (8, '豆浆油条套餐',    8.00, false, '现磨豆浆配现炸油条');

-- 模拟数据：评价 8 条
insert into public.reviews (shop_id, dish_id, user_name, rating, content) values
  (1, 1, '计科2301-小李', 5, '牛肉给得很实在，汤头很浓，排队也值得'),
  (2, 2, '软工2302-小周', 4, '味道够辣，鱼片很嫩，就是等餐稍久'),
  (3, 3, '数媒2301-阿May', 5, '百香果味很足，甜度刚好，夏天必备'),
  (4, 4, '计科2303-老王', 4, '分量适合减脂，酱汁可以再多一点'),
  (5, 5, '软工2301-小赵', 4, '锅气足，牛肉粒不小气，性价比高'),
  (6, 6, '计科2302-小陈', 5, '皮薄馅大，虾仁能吃到整只'),
  (7, 7, '软工2303-阿豪', 4, '晚上人多，肉串烤得焦香，配啤酒不错'),
  (8, 8, '数媒2302-小林', 5, '六点半去刚好赶上刚出锅的油条');

-- 开启 RLS，并只开放匿名读取（写入仅 service_role，service_role 默认绕过 RLS）
alter table public.shops   enable row level security;
alter table public.dishes  enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "允许匿名读取商家" on public.shops;
drop policy if exists "允许匿名读取菜品" on public.dishes;
drop policy if exists "允许匿名读取评价" on public.reviews;

create policy "允许匿名读取商家" on public.shops   for select to anon, authenticated using (true);
create policy "允许匿名读取菜品" on public.dishes  for select to anon, authenticated using (true);
create policy "允许匿名读取评价" on public.reviews for select to anon, authenticated using (true);

grant usage on schema public to anon, authenticated;
grant select on public.shops, public.dishes, public.reviews to anon, authenticated;

commit;
