/*
# Seed the 12 BuzzParty games

1. New Tables: none
2. Modified Tables: `games` — inserts the 12 game catalog rows (idempotent on slug conflict).
3. Security: no policy changes; games are read-only for authenticated users.
*/

INSERT INTO games (slug, name, name_fr, description, icon, sort_order) VALUES
  ('action-ou-verite', 'Truth or Dare', 'Action ou Vérité', 'Spin the wheel, pick Truth or Dare, answer by text or audio.', 'CircleDot', 1),
  ('tribunal', 'The Tribunal', 'Tribunal', 'The room judges a player for a funny made-up charge.', 'Scale', 2),
  ('confession', 'Anonymous Confession', 'Confession anonyme', 'Share a secret anonymously with the room.', 'Lock', 3),
  ('dilemme', 'Impossible Dilemma', 'Dilemme impossible', 'Choose between two impossible options.', 'Split', 4),
  ('mission', 'Secret Mission', 'Mission secrète', 'Receive a hidden mission to complete during the session.', 'UserSecret', 5),
  ('susceptible', 'Who is most likely to…?', 'Qui est le plus susceptible de…?', 'The room votes for the player who fits the prompt best.', 'Vote', 6),
  ('classement', 'Player Ranking', 'Classement des joueurs', 'The room builds a live ranking on a funny topic.', 'Trophy', 7),
  ('defi-chrono', 'Timed Challenge', 'Défi chronométré', 'Complete a challenge before the timer runs out.', 'Timer', 8),
  ('secret-ou-defi', 'Secret or Dare', 'Secret ou Défi', 'Reveal a secret or accept a dare.', 'Key', 9),
  ('vote-majoritaire', 'Majority Vote', 'Vote majoritaire', 'Everyone answers, the majority side wins.', 'Users', 10),
  ('changement-role', 'Role Swap', 'Changement de rôle', 'Swap roles with another player for one round.', 'Repeat', 11),
  ('carte-noire', 'Black Card', 'Carte noire', 'The black card forces an embarrassing answer — or pay to skip.', 'Square', 12)
ON CONFLICT (slug) DO NOTHING;
