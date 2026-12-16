-- ============================================================================
-- Family Quest MLN131 - Supabase PostgreSQL Schema, RLS, Realtime & RPCs
-- Paste toàn bộ file này vào Supabase -> SQL Editor -> Run
-- ============================================================================

-- 1. TABLES
create table if not exists public.game_rooms (
  id text primary key,
  status text not null default 'lobby' check (status in ('lobby', 'playing', 'paused', 'finished')),
  duration_seconds int not null default 300,
  remaining_seconds int not null default 300,
  ends_at timestamptz null,
  total_goals int not null default 0,
  total_shots int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.room_secrets (
  room_id text primary key references public.game_rooms(id) on delete cascade,
  host_pin text not null default '123456'
);

create table if not exists public.players (
  id text primary key,
  room_id text not null default 'main' references public.game_rooms(id) on delete cascade,
  name text not null,
  avatar text not null default '⚽',
  jersey_color text not null default '#10b981',
  score int not null default 0,
  goals int not null default 0,
  shots int not null default 0,
  question_order int[] not null default '{}',
  question_index int null,
  pending_award int not null default 0,
  streak int not null default 0,
  max_streak int not null default 0,
  has_shield boolean not null default false,
  double_shots_left int not null default 0,
  connected boolean not null default true,
  last_delta int not null default 0,
  last_event text null,
  updated_at timestamptz not null default now()
);

create table if not exists public.pending_blind_boxes (
  player_id text primary key references public.players(id) on delete cascade,
  boxes jsonb not null,
  base_award int not null default 100,
  created_at timestamptz not null default now()
);

create table if not exists public.game_events (
  id uuid primary key default gen_random_uuid(),
  room_id text not null default 'main' references public.game_rooms(id) on delete cascade,
  player_name text not null,
  avatar text not null,
  message text not null,
  type text not null default 'info',
  created_at timestamptz not null default now()
);

-- Seed default room & host PIN (đổi '123456' thành mã PIN của bạn nếu muốn)
insert into public.game_rooms (id) values ('main') on conflict (id) do nothing;
insert into public.room_secrets (room_id, host_pin) values ('main', '123456') on conflict (room_id) do nothing;

-- 2. ROW LEVEL SECURITY (RLS)
alter table public.game_rooms enable row level security;
alter table public.room_secrets enable row level security;
alter table public.players enable row level security;
alter table public.pending_blind_boxes enable row level security;
alter table public.game_events enable row level security;

drop policy if exists "Public read game_rooms" on public.game_rooms;
create policy "Public read game_rooms" on public.game_rooms for select using (true);

drop policy if exists "Public read players" on public.players;
create policy "Public read players" on public.players for select using (true);

drop policy if exists "Public read game_events" on public.game_events;
create policy "Public read game_events" on public.game_events for select using (true);

-- room_secrets & pending_blind_boxes không có policy SELECT -> client không thể đọc trực tiếp!

-- 3. REALTIME
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'game_rooms'
  ) then
    alter publication supabase_realtime add table public.game_rooms;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'players'
  ) then
    alter publication supabase_realtime add table public.players;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'game_events'
  ) then
    alter publication supabase_realtime add table public.game_events;
  end if;
end $$;

-- 4. HELPERS: 18 BLIND BOXES & SHUFFLE
create or replace function public.blind_box_pool()
returns jsonb
language sql
immutable
as $$
  select '[
    {"id":"x2_question","title":"Nhân Đôi Cú Sút (x2)","shortLabel":"x2 câu này","description":"Cú sút quá hiểm! Nhân 2 điểm của câu vừa trả lời.","emoji":"⚡","rarity":"common","weight":12,"isTrap":false},
    {"id":"x3_question","title":"Siêu Phẩm Góc Chữ A (x3)","shortLabel":"x3 câu này","description":"Bàn thắng để đời! Nhân 3 điểm của câu vừa trả lời.","emoji":"🔥","rarity":"rare","weight":8,"isTrap":false},
    {"id":"x5_golden_goal","title":"Bàn Thắng Vàng (x5)","shortLabel":"x5 cực hiếm!","description":"SIÊU CẤP VIP! Nhân 5 điểm của câu vừa trả lời!","emoji":"👑","rarity":"legendary","weight":3,"isTrap":false},
    {"id":"plus_50","title":"Pha Kiến Tạo Đẹp (+50)","shortLabel":"+50 điểm","description":"Thưởng thêm 50 điểm phong độ ổn định.","emoji":"🎯","rarity":"common","weight":10,"isTrap":false},
    {"id":"plus_150","title":"Cú Sút Sấm Sét (+150)","shortLabel":"+150 điểm","description":"Bóng đi như tên bắn! Thưởng nóng +150 điểm.","emoji":"💥","rarity":"rare","weight":8,"isTrap":false},
    {"id":"plus_250","title":"Cú Đúp Thần Tốc (+250)","shortLabel":"+250 điểm","description":"Quá đỉnh cao! Nhận ngay +250 điểm thưởng.","emoji":"🚀","rarity":"epic","weight":5,"isTrap":false},
    {"id":"plus_400_jackpot","title":"Nổ Hũ Cúp Vàng (+400)","shortLabel":"+400 Jackpot","description":"Trúng giải độc đắc sân cỏ! Cộng thẳng +400 điểm.","emoji":"🏆","rarity":"legendary","weight":3,"isTrap":false},
    {"id":"total_x125","title":"Phong Độ Đỉnh Cao (x1.25 Tổng)","shortLabel":"Tổng x1.25","description":"Tổng điểm hiện tại tăng thêm 25%!","emoji":"📈","rarity":"rare","weight":6,"isTrap":false},
    {"id":"total_x150","title":"Bùng Nổ Khán Đài (x1.5 Tổng)","shortLabel":"Tổng x1.5","description":"Cả sân vận động vỡ òa! Tổng điểm nhân 1.5 lần!","emoji":"🌟","rarity":"epic","weight":4,"isTrap":false},
    {"id":"shield","title":"Khiên Bảo Vệ VAR 🛡️","shortLabel":"Khiên chặn phạt","description":"Tự động chặn 100% lần dính hộp trừ điểm tiếp theo!","emoji":"🛡️","rarity":"rare","weight":7,"isTrap":false},
    {"id":"buff_double_next_2","title":"Giày Vàng Tăng Tốc (2 Câu x2)","shortLabel":"2 câu sau x2","description":"2 câu trả lời đúng tiếp theo tự động nhận x2 điểm gốc!","emoji":"👟","rarity":"epic","weight":6,"isTrap":false},
    {"id":"steal_top1","title":"Siêu Trộm Cướp Top 1 🏴‍☠️","shortLabel":"Cướp 15% Top 1","description":"Cướp 15% tổng điểm từ người đang đứng Top 1 (nếu bạn là Top 1: +120đ)!","emoji":"🏴‍☠️","rarity":"chaos","weight":5,"isTrap":false},
    {"id":"swap_random","title":"Hoán Đổi Điểm Số 🔄","shortLabel":"Đổi điểm ngẫu nhiên","description":"Đổi toàn bộ tổng điểm với 1 người chơi bất kỳ trong phòng!","emoji":"🔄","rarity":"chaos","weight":4,"isTrap":false},
    {"id":"half_total","title":"Thẻ Đỏ Nặng (-50% Tổng)","shortLabel":"Giảm 50% tổng","description":"Ôi không! VAR bắt lỗi — tổng điểm bị giảm đi 50%!","emoji":"🟥","rarity":"trap","weight":5,"isTrap":true},
    {"id":"keep_75_total","title":"Chấn Thương Nhẹ (Còn 0.75 Tổng)","shortLabel":"Còn 0.75 tổng","description":"Mất sức nhẹ — tổng điểm còn 75% so với hiện tại.","emoji":"🩹","rarity":"trap","weight":7,"isTrap":true},
    {"id":"minus_100","title":"Phạt Việt Vị (-100)","shortLabel":"-100 điểm","description":"Trọng tài căng cờ việt vị! Trừ 100 điểm.","emoji":"🚩","rarity":"trap","weight":8,"isTrap":true},
    {"id":"minus_200","title":"Đá Phản Lưới Nhà (-200)","shortLabel":"-200 điểm","description":"Pha xử lý cồng kềnh! Trừ 200 điểm tổng.","emoji":"💀","rarity":"trap","weight":5,"isTrap":true},
    {"id":"empty_box","title":"Hộp Rỗng — Giữ Nguyên Điểm","shortLabel":"Giữ nguyên điểm","description":"Hú hồn! Không cộng cũng không trừ, bảo toàn điểm câu này.","emoji":"📦","rarity":"common","weight":7,"isTrap":false}
  ]'::jsonb;
$$;

create or replace function public.shuffled_question_order(p_limit int default 20)
returns int[]
language sql
volatile
as $$
  select array_agg(i order by random())
  from generate_series(0, p_limit - 1) as i;
$$;

create or replace function public.generate_five_blind_boxes()
returns jsonb
language plpgsql
volatile
as $$
declare
  pool jsonb := public.blind_box_pool();
  picked jsonb[] := '{}';
  used_ids text[] := '{}';
  item jsonb;
  spicy jsonb;
  has_spicy boolean := false;
  replace_idx int;
  total_w numeric;
  r numeric;
  acc numeric;
begin
  while coalesce(array_length(picked, 1), 0) < 5 loop
    select sum((elem->>'weight')::numeric) into total_w
    from jsonb_array_elements(pool) as elem
    where not (elem->>'id' = any(used_ids));

    r := random() * total_w;
    acc := 0;
    for item in
      select elem from jsonb_array_elements(pool) as elem
      where not (elem->>'id' = any(used_ids))
    loop
      acc := acc + (item->>'weight')::numeric;
      if r <= acc then
        picked := array_append(picked, item);
        used_ids := array_append(used_ids, item->>'id');
        if (item->>'rarity') in ('trap', 'chaos') then
          has_spicy := true;
        end if;
        exit;
      end if;
    end loop;
  end loop;

  if not has_spicy then
    select elem into spicy
    from jsonb_array_elements(pool) as elem
    where (elem->>'rarity') in ('trap', 'chaos')
      and not (elem->>'id' = any(used_ids))
    order by random()
    limit 1;

    if spicy is not null then
      replace_idx := 1 + floor(random() * 5)::int;
      picked[replace_idx] := spicy;
    end if;
  end if;

  return (
    select jsonb_agg(elem order by random())
    from unnest(picked) as elem
  );
end;
$$;

create or replace function public.verify_host_pin(p_pin text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.room_secrets
    where room_id = 'main' and host_pin = coalesce(p_pin, '')
  );
$$;

create or replace function public.check_auto_finish(p_question_limit int default 20)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_connected_count int;
  v_unfinished_count int;
begin
  select status into v_status from public.game_rooms where id = 'main';
  if v_status <> 'playing' then return; end if;

  select count(*) into v_connected_count
  from public.players where room_id = 'main' and connected = true;

  if v_connected_count = 0 then return; end if;

  select count(*) into v_unfinished_count
  from public.players p
  where p.room_id = 'main'
    and p.connected = true
    and (
      p.shots < p_question_limit
      or exists (select 1 from public.pending_blind_boxes b where b.player_id = p.id)
    );

  if v_unfinished_count = 0 then
    update public.game_rooms
    set status = 'finished',
        remaining_seconds = 0,
        ends_at = null,
        updated_at = now()
    where id = 'main';
  end if;
end;
$$;

-- 5. PLAYER RPCs
create or replace function public.player_join(
  p_id text,
  p_name text,
  p_avatar text default '⚽',
  p_jersey_color text default '#10b981',
  p_question_limit int default 20
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := left(btrim(coalesce(p_name, '')), 24);
  v_id text := coalesce(nullif(btrim(p_id), ''), 'p-' || substr(md5(random()::text || clock_timestamp()::text), 1, 8));
  v_order int[];
  v_existing public.players%rowtype;
begin
  if v_name = '' then
    return jsonb_build_object('ok', false, 'error', 'Vui lòng nhập tên trước khi vào sân!');
  end if;

  select * into v_existing from public.players where id = v_id;

  if found then
    update public.players
    set name = v_name,
        avatar = coalesce(nullif(p_avatar, ''), '⚽'),
        jersey_color = coalesce(nullif(p_jersey_color, ''), '#10b981'),
        connected = true,
        updated_at = now()
    where id = v_id;
  else
    v_order := public.shuffled_question_order(p_question_limit);
    insert into public.players (
      id, room_id, name, avatar, jersey_color, question_order, question_index, connected
    ) values (
      v_id, 'main', v_name,
      coalesce(nullif(p_avatar, ''), '⚽'),
      coalesce(nullif(p_jersey_color, ''), '#10b981'),
      v_order, v_order[1], true
    );

    insert into public.game_events (room_id, player_name, avatar, message, type)
    values ('main', v_name, coalesce(nullif(p_avatar, ''), '⚽'), 'đã vào sân chuẩn bị sút phạt!', 'join');
  end if;

  return jsonb_build_object('ok', true, 'playerId', v_id);
end;
$$;

create or replace function public.player_answer(
  p_player_id text,
  p_question_index int,
  p_correct boolean,
  p_question_limit int default 20
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_p public.players%rowtype;
  v_base_award int := 100;
  v_used_double boolean := false;
  v_boxes jsonb;
  v_next_q int;
begin
  select status into v_status from public.game_rooms where id = 'main';
  if v_status <> 'playing' then
    return jsonb_build_object('ok', false, 'error', 'Trận đấu chưa bắt đầu hoặc đã kết thúc.');
  end if;

  select * into v_p from public.players where id = p_player_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Không tìm thấy người chơi.');
  end if;

  if v_p.shots >= p_question_limit then
    return jsonb_build_object('ok', false, 'error', 'Bạn đã hoàn thành bộ câu hỏi.');
  end if;

  if exists (select 1 from public.pending_blind_boxes where player_id = p_player_id)
     or p_question_index is distinct from v_p.question_order[v_p.shots + 1] then
    return jsonb_build_object('ok', false, 'error', 'Lượt sút không hợp lệ.');
  end if;

  v_p.shots := v_p.shots + 1;
  if v_p.shots < p_question_limit then
    v_next_q := v_p.question_order[v_p.shots + 1];
  else
    v_next_q := null;
  end if;

  if p_correct then
    v_p.goals := v_p.goals + 1;
    v_p.streak := v_p.streak + 1;
    if v_p.streak > v_p.max_streak then v_p.max_streak := v_p.streak; end if;

    if v_p.double_shots_left > 0 then
      v_base_award := 200;
      v_p.double_shots_left := v_p.double_shots_left - 1;
      v_used_double := true;
    end if;

    v_p.score := v_p.score + v_base_award;
    v_boxes := public.generate_five_blind_boxes();

    insert into public.pending_blind_boxes (player_id, boxes, base_award)
    values (p_player_id, v_boxes, v_base_award);

    update public.players
    set shots = v_p.shots,
        question_index = v_next_q,
        goals = v_p.goals,
        streak = v_p.streak,
        max_streak = v_p.max_streak,
        double_shots_left = v_p.double_shots_left,
        score = v_p.score,
        pending_award = v_base_award,
        last_delta = v_base_award,
        last_event = '⚽ +' || v_base_award || 'đ',
        updated_at = now()
    where id = p_player_id;

    update public.game_rooms
    set total_shots = total_shots + 1,
        total_goals = total_goals + 1,
        updated_at = now()
    where id = 'main';

    return jsonb_build_object(
      'ok', true,
      'correct', true,
      'baseAward', v_base_award,
      'usedDoubleBuff', v_used_double,
      'newScore', v_p.score,
      'streak', v_p.streak,
      'blindBoxCount', 5
    );
  else
    update public.players
    set shots = v_p.shots,
        question_index = v_next_q,
        streak = 0,
        pending_award = 0,
        last_delta = 0,
        last_event = '🧤 Thủ môn cản phá',
        updated_at = now()
    where id = p_player_id;

    update public.game_rooms
    set total_shots = total_shots + 1,
        updated_at = now()
    where id = 'main';

    perform public.check_auto_finish(p_question_limit);

    return jsonb_build_object(
      'ok', true,
      'correct', false,
      'baseAward', 0,
      'newScore', v_p.score,
      'streak', 0
    );
  end if;
end;
$$;

create or replace function public.player_pick_blind_box(
  p_player_id text,
  p_box_index int,
  p_question_limit int default 20
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_p public.players%rowtype;
  v_pending public.pending_blind_boxes%rowtype;
  v_box jsonb;
  v_box_id text;
  v_prev_score int;
  v_new_score int;
  v_shield_blocked boolean := false;
  v_summary text := '';
  v_target_name text := null;
  v_event_type text := 'buff';
  v_extra int;
  v_stolen int;
  v_leader public.players%rowtype;
  v_target public.players%rowtype;
  v_delta int;
  v_sanitized_all jsonb;
begin
  select * into v_p from public.players where id = p_player_id for update;
  select * into v_pending from public.pending_blind_boxes where player_id = p_player_id for update;

  if not found or v_p.id is null then
    return jsonb_build_object('ok', false, 'error', 'Không có hộp bí ẩn nào đang chờ mở.');
  end if;

  if p_box_index < 0 or p_box_index >= jsonb_array_length(v_pending.boxes) then
    return jsonb_build_object('ok', false, 'error', 'Ô chọn không hợp lệ.');
  end if;

  v_box := v_pending.boxes->p_box_index;
  v_box_id := v_box->>'id';
  v_prev_score := v_p.score;
  v_new_score := v_prev_score;

  if (v_box->>'isTrap')::boolean and v_p.has_shield then
    v_p.has_shield := false;
    v_shield_blocked := true;
    v_summary := '🛡️ Khiên Bảo Vệ đã chặn đứng "' || (v_box->>'title') || '"! Điểm được bảo toàn nguyên vẹn.';
    v_event_type := 'buff';
  else
    case v_box_id
      when 'x2_question' then
        v_extra := v_pending.base_award;
        v_new_score := v_prev_score + v_extra;
        v_summary := '⚡ x2 điểm câu này! Nhận thêm +' || v_extra || ' điểm.';
      when 'x3_question' then
        v_extra := v_pending.base_award * 2;
        v_new_score := v_prev_score + v_extra;
        v_summary := '🔥 x3 điểm câu này! Nhận thêm +' || v_extra || ' điểm.';
      when 'x5_golden_goal' then
        v_extra := v_pending.base_award * 4;
        v_new_score := v_prev_score + v_extra;
        v_summary := '👑 SIÊU PHẨM x5! Nhận thêm +' || v_extra || ' điểm.';
      when 'plus_50' then
        v_new_score := v_prev_score + 50;
        v_summary := '🎯 +50 điểm thưởng!';
      when 'plus_150' then
        v_new_score := v_prev_score + 150;
        v_summary := '💥 +150 điểm thưởng!';
      when 'plus_250' then
        v_new_score := v_prev_score + 250;
        v_summary := '🚀 +250 điểm thưởng!';
      when 'plus_400_jackpot' then
        v_new_score := v_prev_score + 400;
        v_summary := '🏆 JACKPOT! +400 điểm thưởng!';
      when 'total_x125' then
        v_new_score := round(v_prev_score * 1.25);
        v_summary := '📈 Tổng điểm x1.25 (+' || (v_new_score - v_prev_score) || ' điểm)!';
      when 'total_x150' then
        v_new_score := round(v_prev_score * 1.5);
        v_summary := '🌟 Tổng điểm x1.5 (+' || (v_new_score - v_prev_score) || ' điểm)!';
      when 'shield' then
        v_p.has_shield := true;
        v_summary := '🛡️ Nhận 1 Khiên Bảo Vệ (chặn lần dính hộp phạt tiếp theo)!';
      when 'buff_double_next_2' then
        v_p.double_shots_left := coalesce(v_p.double_shots_left, 0) + 2;
        v_summary := '👟 Kích hoạt Giày Vàng: 2 câu đúng tiếp theo nhận x2 điểm gốc!';
      when 'steal_top1' then
        v_event_type := 'chaos';
        select * into v_leader
        from public.players
        where room_id = 'main' and id <> p_player_id and score > 0
        order by score desc
        limit 1
        for update;

        if not found or v_prev_score >= v_leader.score then
          v_new_score := v_prev_score + 120;
          v_summary := '🏴‍☠️ Bạn đang dẫn đầu! Nhận thưởng bảo vệ ngôi vương +120 điểm.';
        else
          v_stolen := greatest(20, round(v_leader.score * 0.15));
          update public.players
          set score = greatest(0, score - v_stolen),
              last_delta = -v_stolen,
              updated_at = now()
          where id = v_leader.id;
          v_new_score := v_prev_score + v_stolen;
          v_target_name := v_leader.name;
          v_summary := '🏴‍☠️ Cướp nóng ' || v_stolen || ' điểm từ Top 1 (' || v_leader.name || ')!';
        end if;
      when 'swap_random' then
        v_event_type := 'chaos';
        select * into v_target
        from public.players
        where room_id = 'main' and id <> p_player_id
        order by random()
        limit 1
        for update;

        if not found then
          v_new_score := v_prev_score + 100;
          v_summary := '🔄 Chưa có đối thủ để đổi — nhận tạm +100 điểm!';
        else
          update public.players
          set score = v_prev_score,
              last_delta = v_prev_score - v_target.score,
              updated_at = now()
          where id = v_target.id;
          v_new_score := v_target.score;
          v_target_name := v_target.name;
          v_summary := '🔄 Hoán đổi toàn bộ điểm với ' || v_target.name || ' (' || v_prev_score || ' ⇄ ' || v_target.score || ')!';
        end if;
      when 'half_total' then
        v_event_type := 'trap';
        v_new_score := round(v_prev_score * 0.5);
        v_summary := '🟥 Thẻ đỏ VAR! Tổng điểm giảm 50% (-' || (v_prev_score - v_new_score) || ' điểm).';
      when 'keep_75_total' then
        v_event_type := 'trap';
        v_new_score := round(v_prev_score * 0.75);
        v_summary := '🩹 Chấn thương nhẹ! Tổng điểm còn 75% (-' || (v_prev_score - v_new_score) || ' điểm).';
      when 'minus_100' then
        v_event_type := 'trap';
        v_new_score := greatest(0, v_prev_score - 100);
        v_summary := '🚩 Phạt việt vị! Trừ ' || (v_prev_score - v_new_score) || ' điểm.';
      when 'minus_200' then
        v_event_type := 'trap';
        v_new_score := greatest(0, v_prev_score - 200);
        v_summary := '💀 Đá phản lưới nhà! Trừ ' || (v_prev_score - v_new_score) || ' điểm.';
      else
        v_summary := '📦 Hộp rỗng! Giữ nguyên điểm số hiện tại.';
    end case;
  end if;

  v_new_score := greatest(0, v_new_score);
  v_delta := v_new_score - v_prev_score;

  update public.players
  set score = v_new_score,
      has_shield = v_p.has_shield,
      double_shots_left = v_p.double_shots_left,
      pending_award = 0,
      last_delta = v_delta,
      last_event = (v_box->>'emoji') || ' ' || (v_box->>'shortLabel'),
      updated_at = now()
  where id = p_player_id;

  delete from public.pending_blind_boxes where player_id = p_player_id;

  insert into public.game_events (room_id, player_name, avatar, message, type)
  values ('main', v_p.name, v_p.avatar, v_summary, v_event_type);

  perform public.check_auto_finish(p_question_limit);

  select jsonb_agg(
    jsonb_build_object(
      'id', b->>'id',
      'title', b->>'title',
      'shortLabel', b->>'shortLabel',
      'description', b->>'description',
      'emoji', b->>'emoji',
      'rarity', b->>'rarity'
    )
  ) into v_sanitized_all
  from jsonb_array_elements(v_pending.boxes) as b;

  return jsonb_build_object(
    'ok', true,
    'result', jsonb_build_object(
      'chosenIndex', p_box_index,
      'chosen', v_sanitized_all->p_box_index,
      'allBoxes', v_sanitized_all,
      'delta', v_delta,
      'newScore', v_new_score,
      'shieldBlocked', v_shield_blocked,
      'summaryText', v_summary,
      'affectedTargetName', v_target_name
    )
  );
end;
$$;

-- 6. HOST RPCs (yêu cầu p_pin khớp với room_secrets.host_pin)
create or replace function public.host_start(
  p_pin text,
  p_duration_seconds int default 300,
  p_question_limit int default 20
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.game_rooms%rowtype;
  v_dur int := greatest(0, coalesce(p_duration_seconds, 300));
  v_p record;
  v_order int[];
begin
  if not public.verify_host_pin(p_pin) then
    return jsonb_build_object('ok', false, 'error', 'Sai mã PIN chủ phòng.');
  end if;

  select * into v_room from public.game_rooms where id = 'main' for update;

  if v_room.status = 'paused' then
    update public.game_rooms
    set status = 'playing',
        ends_at = case when remaining_seconds > 0 then now() + make_interval(secs => remaining_seconds) else null end,
        updated_at = now()
    where id = 'main';
    return jsonb_build_object('ok', true);
  end if;

  if v_room.status <> 'lobby' then
    return jsonb_build_object('ok', false, 'error', 'Trận đấu đang diễn ra hoặc đã kết thúc.');
  end if;

  delete from public.pending_blind_boxes
  where player_id in (select id from public.players where room_id = 'main');

  for v_p in select id from public.players where room_id = 'main' loop
    v_order := public.shuffled_question_order(p_question_limit);
    update public.players
    set question_order = v_order,
        question_index = v_order[1],
        score = 0, goals = 0, shots = 0, pending_award = 0,
        streak = 0, max_streak = 0, has_shield = false, double_shots_left = 0,
        last_delta = 0, last_event = null, updated_at = now()
    where id = v_p.id;
  end loop;

  update public.game_rooms
  set status = 'playing',
      duration_seconds = v_dur,
      remaining_seconds = v_dur,
      ends_at = case when v_dur > 0 then now() + make_interval(secs => v_dur) else null end,
      total_goals = 0,
      total_shots = 0,
      updated_at = now()
  where id = 'main';

  insert into public.game_events (room_id, player_name, avatar, message, type)
  values ('main', 'Trọng Tài', '📣', 'Tiếng còi khai cuộc vang lên! Bắt đầu loạt sút luân lưu!', 'system');

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.host_pause(p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.game_rooms%rowtype;
  v_rem int;
begin
  if not public.verify_host_pin(p_pin) then
    return jsonb_build_object('ok', false, 'error', 'Sai mã PIN chủ phòng.');
  end if;

  select * into v_room from public.game_rooms where id = 'main' for update;
  if v_room.status = 'playing' then
    if v_room.ends_at is not null then
      v_rem := greatest(0, ceil(extract(epoch from (v_room.ends_at - now())))::int);
    else
      v_rem := v_room.remaining_seconds;
    end if;

    update public.game_rooms
    set status = 'paused',
        remaining_seconds = v_rem,
        ends_at = null,
        updated_at = now()
    where id = 'main';
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.host_finish(p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.verify_host_pin(p_pin) then
    return jsonb_build_object('ok', false, 'error', 'Sai mã PIN chủ phòng.');
  end if;

  update public.game_rooms
  set status = 'finished',
      remaining_seconds = 0,
      ends_at = null,
      updated_at = now()
  where id = 'main';

  insert into public.game_events (room_id, player_name, avatar, message, type)
  values ('main', 'Trọng Tài', '🏁', 'Hết giờ! Trận đấu sút phạt đền kết thúc!', 'system');

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.host_reset_lobby(
  p_pin text,
  p_keep_players boolean default true,
  p_question_limit int default 20
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_p record;
  v_order int[];
begin
  if not public.verify_host_pin(p_pin) then
    return jsonb_build_object('ok', false, 'error', 'Sai mã PIN chủ phòng.');
  end if;

  delete from public.pending_blind_boxes
  where player_id in (select id from public.players where room_id = 'main');

  delete from public.game_events where room_id = 'main';

  if p_keep_players then
    for v_p in select id from public.players where room_id = 'main' loop
      v_order := public.shuffled_question_order(p_question_limit);
      update public.players
      set question_order = v_order,
          question_index = v_order[1],
          score = 0, goals = 0, shots = 0, pending_award = 0,
          streak = 0, max_streak = 0, has_shield = false, double_shots_left = 0,
          last_delta = 0, last_event = null, updated_at = now()
      where id = v_p.id;
    end loop;
  else
    delete from public.players where room_id = 'main';
  end if;

  update public.game_rooms
  set status = 'lobby',
      remaining_seconds = duration_seconds,
      ends_at = null,
      total_goals = 0,
      total_shots = 0,
      updated_at = now()
  where id = 'main';

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.host_kick_player(p_pin text, p_player_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.verify_host_pin(p_pin) then
    return jsonb_build_object('ok', false, 'error', 'Sai mã PIN chủ phòng.');
  end if;

  delete from public.players where id = p_player_id and room_id = 'main';
  return jsonb_build_object('ok', true);
end;
$$;
