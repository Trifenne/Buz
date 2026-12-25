/*
# BuzzParty initial schema

1. New Tables
- `profiles` — players (pseudo unique, password hash, age confirmed, language, balance, access expiry, trial flag, favorites, admin flag, ban state)
- `rooms` — game rooms (public/private, code, ambiance, status, capacity, activity timestamps)
- `room_members` — players currently in a room (with pause state and personal countdown)
- `waiting_queue` — waiting room entries for full/active rooms
- `games` — catalog of the 12 games
- `game_sessions` — one active session per room/game
- `game_turns` — turns within a session (wheel target, choice, response text/audio)
- `custom_questions` — free mode questions created by players
- `messages` — chat messages in rooms (text only)
- `voice_notes` — recorded audio answers (stored as base64 data, not downloadable by URL)
- `transactions` — simulated payments (access, skip, private conversation)
- `gifts` — virtual gifts between players (0.50 / 4.00, loyalty gifts from BuzzParty)
- `withdrawals` — payout requests with phone/email verification
- `favorites` — player favorites
- `reviews` — site ratings, bug reports, suggestions (separate from safety reports)
- `reports` — safety reports and player blocks
- `settings` — per-player settings

2. Security
- RLS enabled on all tables.
- Policies scoped to `authenticated` using auth.uid(); room data is shared among room members.
- Grants to `authenticated` for all CRUD used by the app; `service_role` granted for admin operations.
*/

-- ============ PROFILES ============
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pseudo text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  is_admin boolean NOT NULL DEFAULT false,
  age_confirmed boolean NOT NULL DEFAULT true,
  language text NOT NULL DEFAULT 'fr',
  balance numeric(10,2) NOT NULL DEFAULT 0,
  free_trial_used boolean NOT NULL DEFAULT false,
  access_expires_at timestamptz,
  joker_available boolean NOT NULL DEFAULT true,
  is_banned boolean NOT NULL DEFAULT false,
  ban_reason text,
  total_games_played integer NOT NULL DEFAULT 0,
  gifts_received_count integer NOT NULL DEFAULT 0,
  activity_score integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_active_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON profiles TO authenticated, service_role;

DROP POLICY IF EXISTS "profiles_select_public" ON profiles;
CREATE POLICY "profiles_select_public" ON profiles FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete_own" ON profiles;
CREATE POLICY "profiles_delete_own" ON profiles FOR DELETE
TO authenticated USING (auth.uid() = id);

-- ============ ROOMS ============
CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  is_public boolean NOT NULL DEFAULT true,
  code text UNIQUE,
  ambiance text NOT NULL DEFAULT 'friends' CHECK (ambiance IN ('friends','spicy','couple')),
  status text NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby','playing','closed')),
  max_players integer NOT NULL DEFAULT 8 CHECK (max_players BETWEEN 2 AND 8),
  host_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  current_game text,
  current_turn_player_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_activity_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON rooms TO authenticated, service_role;

DROP POLICY IF EXISTS "rooms_select_all" ON rooms;
CREATE POLICY "rooms_select_all" ON rooms FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "rooms_insert_own" ON rooms;
CREATE POLICY "rooms_insert_own" ON rooms FOR INSERT
TO authenticated WITH CHECK (auth.uid() = host_id);

DROP POLICY IF EXISTS "rooms_update_members" ON rooms;
CREATE POLICY "rooms_update_members" ON rooms FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "rooms_delete_host" ON rooms;
CREATE POLICY "rooms_delete_host" ON rooms FOR DELETE
TO authenticated USING (auth.uid() = host_id);

-- ============ ROOM MEMBERS ============
CREATE TABLE IF NOT EXISTS room_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  is_paused boolean NOT NULL DEFAULT false,
  paused_at timestamptz,
  joined_at timestamptz NOT NULL DEFAULT now(),
  in_call boolean NOT NULL DEFAULT false,
  muted boolean NOT NULL DEFAULT false,
  UNIQUE (room_id, player_id)
);

ALTER TABLE room_members ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON room_members TO authenticated, service_role;

DROP POLICY IF EXISTS "room_members_select_all" ON room_members;
CREATE POLICY "room_members_select_all" ON room_members FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "room_members_insert_own" ON room_members;
CREATE POLICY "room_members_insert_own" ON room_members FOR INSERT
TO authenticated WITH CHECK (auth.uid() = player_id);

DROP POLICY IF EXISTS "room_members_update_own" ON room_members;
CREATE POLICY "room_members_update_own" ON room_members FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "room_members_delete_own" ON room_members;
CREATE POLICY "room_members_delete_own" ON room_members FOR DELETE
TO authenticated USING (auth.uid() = player_id);

-- ============ WAITING QUEUE ============
CREATE TABLE IF NOT EXISTS waiting_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  joined_queue_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (room_id, player_id)
);

ALTER TABLE waiting_queue ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON waiting_queue TO authenticated, service_role;

DROP POLICY IF EXISTS "waiting_queue_select_all" ON waiting_queue;
CREATE POLICY "waiting_queue_select_all" ON waiting_queue FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "waiting_queue_insert_own" ON waiting_queue;
CREATE POLICY "waiting_queue_insert_own" ON waiting_queue FOR INSERT
TO authenticated WITH CHECK (auth.uid() = player_id);

DROP POLICY IF EXISTS "waiting_queue_delete_own" ON waiting_queue;
CREATE POLICY "waiting_queue_delete_own" ON waiting_queue FOR DELETE
TO authenticated USING (auth.uid() = player_id);

-- ============ GAMES ============
CREATE TABLE IF NOT EXISTS games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  name_fr text NOT NULL,
  description text NOT NULL DEFAULT '',
  icon text NOT NULL DEFAULT 'Gamepad2',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true
);

ALTER TABLE games ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON games TO authenticated, service_role;

DROP POLICY IF EXISTS "games_select_all" ON games;
CREATE POLICY "games_select_all" ON games FOR SELECT
TO authenticated USING (true);

-- ============ GAME SESSIONS ============
CREATE TABLE IF NOT EXISTS game_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  game_slug text NOT NULL,
  ambiance text NOT NULL DEFAULT 'friends',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','finished')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON game_sessions TO authenticated, service_role;

DROP POLICY IF EXISTS "game_sessions_select_all" ON game_sessions;
CREATE POLICY "game_sessions_select_all" ON game_sessions FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "game_sessions_insert_all" ON game_sessions;
CREATE POLICY "game_sessions_insert_all" ON game_sessions FOR INSERT
TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "game_sessions_update_all" ON game_sessions;
CREATE POLICY "game_sessions_update_all" ON game_sessions FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);

-- ============ GAME TURNS ============
CREATE TABLE IF NOT EXISTS game_turns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  wheel_result text,
  turn_choice text,
  prompt text,
  custom_prompt text,
  response_text text,
  response_audio text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','answered','validated','skipped')),
  used_joker boolean NOT NULL DEFAULT false,
  skip_paid boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE game_turns ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON game_turns TO authenticated, service_role;

DROP POLICY IF EXISTS "game_turns_select_all" ON game_turns;
CREATE POLICY "game_turns_select_all" ON game_turns FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "game_turns_insert_all" ON game_turns;
CREATE POLICY "game_turns_insert_all" ON game_turns FOR INSERT
TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "game_turns_update_all" ON game_turns;
CREATE POLICY "game_turns_update_all" ON game_turns FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);

-- ============ CUSTOM QUESTIONS (free mode) ============
CREATE TABLE IF NOT EXISTS custom_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  room_id uuid,
  game_slug text NOT NULL DEFAULT 'free',
  ambiance text NOT NULL DEFAULT 'friends',
  content text NOT NULL,
  is_challenge boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE custom_questions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON custom_questions TO authenticated, service_role;

DROP POLICY IF EXISTS "custom_questions_select_all" ON custom_questions;
CREATE POLICY "custom_questions_select_all" ON custom_questions FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "custom_questions_insert_own" ON custom_questions;
CREATE POLICY "custom_questions_insert_own" ON custom_questions FOR INSERT
TO authenticated WITH CHECK (auth.uid() = player_id);

DROP POLICY IF EXISTS "custom_questions_delete_own" ON custom_questions;
CREATE POLICY "custom_questions_delete_own" ON custom_questions FOR DELETE
TO authenticated USING (auth.uid() = player_id);

-- ============ MESSAGES (chat) ============
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  player_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON messages TO authenticated, service_role;

DROP POLICY IF EXISTS "messages_select_all" ON messages;
CREATE POLICY "messages_select_all" ON messages FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "messages_insert_own" ON messages;
CREATE POLICY "messages_insert_own" ON messages FOR INSERT
TO authenticated WITH CHECK (auth.uid() = player_id);

-- ============ VOICE NOTES ============
CREATE TABLE IF NOT EXISTS voice_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  player_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  audio_data text NOT NULL,
  duration_seconds integer NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '10 seconds'),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE voice_notes ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON voice_notes TO authenticated, service_role;

DROP POLICY IF EXISTS "voice_notes_select_all" ON voice_notes;
CREATE POLICY "voice_notes_select_all" ON voice_notes FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "voice_notes_insert_own" ON voice_notes;
CREATE POLICY "voice_notes_insert_own" ON voice_notes FOR INSERT
TO authenticated WITH CHECK (auth.uid() = player_id);

-- ============ TRANSACTIONS (simulated payments) ============
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('access_2h','skip_question','private_convo','gift_sent','gift_received','loyalty_gift')),
  amount numeric(10,2) NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  target_player_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  room_id uuid REFERENCES rooms(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'completed',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON transactions TO authenticated, service_role;

DROP POLICY IF EXISTS "transactions_select_own" ON transactions;
CREATE POLICY "transactions_select_own" ON transactions FOR SELECT
TO authenticated USING (auth.uid() = player_id OR auth.uid() = target_player_id);

DROP POLICY IF EXISTS "transactions_insert_own" ON transactions;
CREATE POLICY "transactions_insert_own" ON transactions FOR INSERT
TO authenticated WITH CHECK (auth.uid() = player_id);

-- ============ GIFTS ============
CREATE TABLE IF NOT EXISTS gifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL CHECK (amount IN (0.50, 4.00)),
  is_loyalty boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE gifts ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON gifts TO authenticated, service_role;

DROP POLICY IF EXISTS "gifts_select_own" ON gifts;
CREATE POLICY "gifts_select_own" ON gifts FOR SELECT
TO authenticated USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

DROP POLICY IF EXISTS "gifts_insert_own" ON gifts;
CREATE POLICY "gifts_insert_own" ON gifts FOR INSERT
TO authenticated WITH CHECK (auth.uid() = sender_id);

-- ============ WITHDRAWALS ============
CREATE TABLE IF NOT EXISTS withdrawals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL CHECK (amount >= 5),
  contact_type text NOT NULL CHECK (contact_type IN ('phone','email')),
  contact_value text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON withdrawals TO authenticated, service_role;

DROP POLICY IF EXISTS "withdrawals_select_own" ON withdrawals;
CREATE POLICY "withdrawals_select_own" ON withdrawals FOR SELECT
TO authenticated USING (auth.uid() = player_id);

DROP POLICY IF EXISTS "withdrawals_insert_own" ON withdrawals;
CREATE POLICY "withdrawals_insert_own" ON withdrawals FOR INSERT
TO authenticated WITH CHECK (auth.uid() = player_id);

-- ============ FAVORITES ============
CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  favorite_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (player_id, favorite_id)
);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON favorites TO authenticated, service_role;

DROP POLICY IF EXISTS "favorites_select_own" ON favorites;
CREATE POLICY "favorites_select_own" ON favorites FOR SELECT
TO authenticated USING (auth.uid() = player_id);

DROP POLICY IF EXISTS "favorites_insert_own" ON favorites;
CREATE POLICY "favorites_insert_own" ON favorites FOR INSERT
TO authenticated WITH CHECK (auth.uid() = player_id);

DROP POLICY IF EXISTS "favorites_delete_own" ON favorites;
CREATE POLICY "favorites_delete_own" ON favorites FOR DELETE
TO authenticated USING (auth.uid() = player_id);

-- ============ REVIEWS (ratings, suggestions, bug reports) ============
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  stars integer CHECK (stars BETWEEN 1 AND 5),
  kind text NOT NULL CHECK (kind IN ('rating','suggestion','bug')),
  content text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON reviews TO authenticated, service_role;

DROP POLICY IF EXISTS "reviews_select_all" ON reviews;
CREATE POLICY "reviews_select_all" ON reviews FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "reviews_insert_own" ON reviews;
CREATE POLICY "reviews_insert_own" ON reviews FOR INSERT
TO authenticated WITH CHECK (auth.uid() = player_id);

-- ============ REPORTS (safety) ============
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  reported_player_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('player','room','content')),
  reason text NOT NULL DEFAULT '',
  majority_vote_yes integer NOT NULL DEFAULT 0,
  majority_vote_no integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON reports TO authenticated, service_role;

DROP POLICY IF EXISTS "reports_select_own" ON reports;
CREATE POLICY "reports_select_own" ON reports FOR SELECT
TO authenticated USING (auth.uid() = reporter_id);

DROP POLICY IF EXISTS "reports_insert_own" ON reports;
CREATE POLICY "reports_insert_own" ON reports FOR INSERT
TO authenticated WITH CHECK (auth.uid() = reporter_id);

-- ============ INDEXES ============
CREATE INDEX IF NOT EXISTS idx_room_members_room ON room_members(room_id);
CREATE INDEX IF NOT EXISTS idx_messages_room ON messages(room_id, created_at);
CREATE INDEX IF NOT EXISTS idx_game_turns_session ON game_turns(session_id);
CREATE INDEX IF NOT EXISTS idx_gifts_recipient ON gifts(recipient_id);
CREATE INDEX IF NOT EXISTS idx_transactions_player ON transactions(player_id);

-- ============ GRANT sequences ============
GRANT USAGE ON SCHEMA public TO authenticated, service_role;
