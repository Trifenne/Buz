export type Ambiance = 'friends' | 'spicy' | 'couple';
export type RoomStatus = 'lobby' | 'playing' | 'closed';

export interface Profile {
  id: string;
  pseudo: string;
  is_admin: boolean;
  age_confirmed: boolean;
  language: string;
  balance: number;
  free_trial_used: boolean;
  access_expires_at: string | null;
  joker_available: boolean;
  is_banned: boolean;
  ban_reason: string | null;
  total_games_played: number;
  gifts_received_count: number;
  activity_score: number;
  created_at: string;
  last_active_at: string;
}

export interface Room {
  id: string;
  name: string;
  is_public: boolean;
  code: string | null;
  ambiance: Ambiance;
  status: RoomStatus;
  max_players: number;
  host_id: string;
  current_game: string | null;
  current_turn_player_id: string | null;
  created_at: string;
  last_activity_at: string;
  room_members?: RoomMember[];
}

export interface RoomMember {
  id: string;
  room_id: string;
  player_id: string;
  is_paused: boolean;
  paused_at: string | null;
  joined_at: string;
  in_call: boolean;
  muted: boolean;
  profiles?: { id: string; pseudo: string };
}

export interface Game {
  id: string;
  slug: string;
  name: string;
  name_fr: string;
  description: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
}

export interface GameSession {
  id: string;
  room_id: string;
  game_slug: string;
  ambiance: Ambiance;
  status: 'active' | 'finished';
  created_at: string;
}

export interface GameTurn {
  id: string;
  session_id: string;
  player_id: string;
  wheel_result: string | null;
  turn_choice: 'action' | 'verite' | null;
  prompt: string | null;
  custom_prompt: string | null;
  response_text: string | null;
  response_audio: string | null;
  status: 'pending' | 'answered' | 'validated' | 'skipped';
  used_joker: boolean;
  skip_paid: boolean;
  created_at: string;
  profiles?: { id: string; pseudo: string };
}

export interface Message {
  id: string;
  room_id: string;
  player_id: string;
  content: string;
  created_at: string;
  profiles?: { id: string; pseudo: string };
}

export interface WaitingQueueEntry {
  id: string;
  room_id: string;
  player_id: string;
  joined_queue_at: string;
  profiles?: { id: string; pseudo: string };
}

export interface Gift {
  id: string;
  sender_id: string;
  recipient_id: string;
  amount: number;
  is_loyalty: boolean;
  created_at: string;
}

export interface Withdrawal {
  id: string;
  player_id: string;
  amount: number;
  contact_type: 'phone' | 'email';
  contact_value: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface Review {
  id: string;
  player_id: string;
  stars: number | null;
  kind: 'rating' | 'suggestion' | 'bug';
  content: string;
  created_at: string;
  profiles?: { id: string; pseudo: string };
}

export interface Report {
  id: string;
  reporter_id: string;
  reported_player_id: string | null;
  kind: 'player' | 'room' | 'content';
  reason: string;
  majority_vote_yes: number;
  majority_vote_no: number;
  status: 'open' | 'resolved';
  created_at: string;
}

export interface CustomQuestion {
  id: string;
  player_id: string;
  room_id: string | null;
  game_slug: string;
  ambiance: Ambiance;
  content: string;
  is_challenge: boolean;
  created_at: string;
}
