import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { useUI } from '@/lib/ui';
import { Button, Card, Input, Toast, useToast, AmbianceBadge, Spinner } from '@/components/Layout';
import { pickQuestion, GAME_LABELS, filterBannedWords } from '@/lib/games';
import type { Room, RoomMember, Message, GameTurn } from '@/lib/types';
import { GAME_SLUGS } from '@/lib/games';
import {
  Mic, MicOff, Phone, PhoneOff, Share2, LogOut, Pause, Play, Send, Trophy,
  Dice5, Gift, MessageCircle, CircleDot, PlayCircle, Users, Crown,
} from 'lucide-react';

export default function GameRoom() {
  const { t, profile, refreshProfile, lang } = useAuth();
  const activeRoomId = useUI((s) => s.activeRoomId);
  const setPage = useUI((s) => s.setPage);
  const [room, setRoom] = useState<Room | null>(null);
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [turns, setTurns] = useState<GameTurn[]>([]);
  const [currentGame, setCurrentGame] = useState<string | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [wheelPlayer, setWheelPlayer] = useState<string | null>(null);
  const [choice, setChoice] = useState<'action' | 'verite' | null>(null);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [answer, setAnswer] = useState('');
  const [recording, setRecording] = useState(false);
  const [chatDraft, setChatDraft] = useState('');
  const [paused, setPaused] = useState(false);
  const [queueCount, setQueueCount] = useState(0);
  const [toast, showToast] = useToast();
  const chatEndRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const privateConvoUntil = useRef<number>(0);
  const [mutedByConvo, setMutedByConvo] = useState(false);

  const roomId = activeRoomId;

  const loadAll = useCallback(async () => {
    if (!roomId) return;
    const [r1, r2, r3] = await Promise.all([
      supabase.from('rooms').select('*').eq('id', roomId).maybeSingle(),
      supabase.from('room_members').select('*, profiles(pseudo)').eq('room_id', roomId),
      supabase.from('messages').select('*, profiles(pseudo)').eq('room_id', roomId).order('created_at').limit(100),
    ]);
    if (r1.data) setRoom(r1.data as Room);
    if (r2.data) setMembers(r2.data as RoomMember[]);
    if (r3.data) setMessages(r3.data as Message[]);
    const { data: q } = await supabase.from('waiting_queue').select('id').eq('room_id', roomId);
    setQueueCount(q?.length ?? 0);
    if (r1.data?.current_game) setCurrentGame(r1.data.current_game);
  }, [roomId]);

  useEffect(() => {
    if (!roomId) return;
    loadAll();
    const ch = supabase.channel(`room-${roomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'room_members', filter: `room_id=eq.${roomId}` }, loadAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` }, loadAll)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${roomId}` }, loadAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_turns' }, loadAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [roomId, loadAll]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length]);

  const me = members.find((m) => m.player_id === profile?.id);
  const isHost = room?.host_id === profile?.id;
  const pseudoOf = (pid: string) => members.find((m) => m.player_id === pid)?.profiles?.pseudo ?? '—';

  const startGame = async () => {
    if (!room || !isHost) return;
    const slug = GAME_SLUGS[Math.floor(Math.random() * GAME_SLUGS.length)];
    await supabase.from('rooms').update({ status: 'playing', current_game: slug }).eq('id', room.id);
    setCurrentGame(slug);
    showToast(t('startGame'));
  };

  const spinWheel = async () => {
    if (!room || !members.length || spinning) return;
    setSpinning(true);
    await supabase.from('rooms').update({ last_activity_at: new Date().toISOString() }).eq('id', room.id);
    // spin animation
    let ticks = 0;
    const iv = setInterval(() => {
      setWheelPlayer(members[Math.floor(Math.random() * members.length)].player_id);
      ticks++;
      if (ticks > 12) {
        clearInterval(iv);
        const target = members[Math.floor(Math.random() * members.length)].player_id;
        setWheelPlayer(target);
        setSpinning(false);
        setChoice(null);
        setPrompt(null);
        setAnswer('');
        (async () => {
          await supabase.from('rooms').update({ current_turn_player_id: target }).eq('id', room.id);
          await supabase.from('game_turns').insert({
            session_id: room.id,
            player_id: target,
            wheel_result: currentGame,
            status: 'pending',
          });
        })();
      }
    }, 120);
  };

  const chooseAndPrompt = async (c: 'action' | 'verite') => {
    setChoice(c);
    setPrompt(pickQuestion(currentGame ?? 'action-ou-verite', room?.ambiance ?? 'friends'));
  };

  const submitAnswer = async () => {
    if (!room || !profile) return;
    const cleaned = filterBannedWords(answer.trim());
    if (!cleaned) return;
    await supabase.from('messages').insert({ room_id: room.id, player_id: profile.id, content: `↪ ${cleaned}` });
    setAnswer('');
    showToast(t('saved'));
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => chunksRef.current.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          if (!room || !profile) return;
          const base64 = reader.result as string;
          await supabase.from('voice_notes').insert({
            room_id: room.id, player_id: profile.id, audio_data: base64, duration_seconds: 0,
          });
          await supabase.from('messages').insert({ room_id: room.id, player_id: profile.id, content: '🎙 ' + t('audioAnswer') });
          showToast(t('sent'));
        };
        reader.readAsDataURL(blob);
      };
      rec.start();
      mediaRef.current = rec;
      setRecording(true);
      // auto-stop after 10s
      setTimeout(() => { if (rec.state !== 'inactive') { rec.stop(); setRecording(false); } }, 10_000);
    } catch {
      showToast('Micro indisponible');
    }
  };

  const stopRecording = () => {
    mediaRef.current?.stop();
    setRecording(false);
  };

  const joinCall = async () => {
    if (!me) return;
    await supabase.from('room_members').update({ in_call: !me.in_call }).eq('id', me.id);
  };

  const toggleMute = async () => {
    if (!me) return;
    await supabase.from('room_members').update({ muted: !me.muted }).eq('id', me.id);
  };

  const togglePause = async () => {
    if (!me) return;
    const next = !me.is_paused;
    await supabase.from('room_members').update({ is_paused: next, paused_at: next ? new Date().toISOString() : null }).eq('id', me.id);
    setPaused(next);
  };

  const leaveRoom = async () => {
    if (!me || !profile) return;
    if (!window.confirm(t('confirmLeave'))) return;
    await supabase.from('room_members').delete().eq('id', me.id);
    setPage('home');
  };

  const requestPrivateConvo = async () => {
    if (!room || !profile) return;
    const others = members.filter((m) => m.player_id !== profile.id);
    if (!others.length) return;
    const target = others[Math.floor(Math.random() * others.length)];
    const ok = window.confirm(`${t('privateConvo')} → ${pseudoOf(target.player_id)} ?`);
    if (!ok) return;
    await supabase.from('transactions').insert({
      player_id: profile.id, kind: 'private_convo', amount: 2, room_id: room.id, target_player_id: target.player_id,
    });
    privateConvoUntil.current = Date.now() + 30_000;
    setMutedByConvo(true);
    setTimeout(() => setMutedByConvo(false), 30_000);
    showToast(t('privateRequested'));
  };

  const skipQuestion = async () => {
    if (!room || !profile) return;
    await supabase.from('transactions').insert({ player_id: profile.id, kind: 'skip_question', amount: 1, room_id: room.id });
    setChoice(null); setPrompt(null); setAnswer('');
    showToast(t('skip'));
  };

  const useJoker = async () => {
    if (!profile || !profile.joker_available) return;
    await supabase.from('profiles').update({ joker_available: false }).eq('id', profile.id);
    await refreshProfile();
    setChoice(null); setPrompt(null); setAnswer('');
    showToast(t('jokerUsed'));
  };

  const sendChat = async () => {
    if (!room || !profile || !chatDraft.trim()) return;
    await supabase.from('messages').insert({
      room_id: room.id, player_id: profile.id, content: filterBannedWords(chatDraft.trim()),
    });
    setChatDraft('');
  };

  const sendGift = async (targetId: string) => {
    if (!profile) return;
    const amount = window.confirm('$0.50 OK / $4 Cancel = annuler ?') ? 0.5 : 4;
    await supabase.from('gifts').insert({ sender_id: profile.id, recipient_id: targetId, amount });
    const { data: recipient } = await supabase.from('profiles').select('balance, gifts_received_count').eq('id', targetId).maybeSingle();
    if (recipient) {
      await supabase.from('profiles').update({
        balance: recipient.balance + amount * 0.9,
        gifts_received_count: recipient.gifts_received_count + 1,
      }).eq('id', targetId);
    }
    showToast(t('giftSent'));
  };

  if (!roomId) {
    return (
      <Card className="p-8 text-center">
        <p className="text-white/55">{t('noResults')}</p>
        <Button className="mt-4" onClick={() => setPage('home')}>{t('backHome')}</Button>
      </Card>
    );
  }

  if (!room) return <Spinner label={t('loading')} />;

  const count = members.length;
  const full = count >= room.max_players;

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-white">{room.name}</h1>
            <p className="text-sm text-white/55 flex items-center gap-2 mt-1">
              <Users className="w-4 h-4" /> {count}/{room.max_players} {t('players')}
              {queueCount > 0 && <span className="text-amber-600 font-semibold">· {queueCount} {t('queueCount')}</span>}
            </p>
          </div>
          <AmbianceBadge ambiance={room.ambiance} label={t(room.ambiance)} />
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <Button variant="secondary" onClick={() => {
            const url = `${window.location.origin}/?room=${room.id}`;
            if (navigator.share) { navigator.share({ title: room.name, url }).catch(() => {}); }
            else { navigator.clipboard.writeText(url); showToast(t('shareCopied')); }
          }}><Share2 className="w-5 h-5" /> {t('share')}</Button>
          {isHost && room.status === 'lobby' && (
            <Button onClick={startGame}><PlayCircle className="w-5 h-5" /> {t('startGame')}</Button>
          )}
          {room.status === 'playing' && !currentGame && <p className="text-slate-500 self-center">{t('waiting')}</p>}
          <Button variant="ghost" onClick={togglePause}>
            {me?.is_paused ? <><Play className="w-5 h-5" /> {t('resume')}</> : <><Pause className="w-5 h-5" /> {t('pause')}</>}
          </Button>
          <Button variant="danger" onClick={leaveRoom}><LogOut className="w-5 h-5" /> {t('leave')}</Button>
        </div>
        {me?.is_paused && <p className="mt-3 text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-sm font-medium">{t('pause')} — {t('yourTime')}</p>}
      </Card>

      {full && !me && (
        <Card className="p-6 text-center">
          <p className="font-extrabold text-[#ffd34c]">{t('roomFull')} — {t('waitingRoom')}</p>
          <p className="text-white/55 text-sm mt-1">{count} {t('players')} · {queueCount} {t('queueCount')}</p>
        </Card>
      )}

      {room.status === 'playing' && currentGame && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-black text-white flex items-center gap-2">
              <Dice5 className="w-6 h-6 text-rose-500" />
              {GAME_LABELS[currentGame]?.[lang] ?? GAME_LABELS[currentGame]?.fr ?? currentGame}
            </h2>
            <Button variant="secondary" onClick={() => setPage('leaderboard')}><Trophy className="w-5 h-5" /> {t('classement')}</Button>
          </div>

          {!wheelPlayer ? (
            <div className="text-center py-8 rounded-[32px] bg-[radial-gradient(circle_at_50%_35%,#6520cc_0%,#1a0d3b_42%,#0d061d_100%)] border border-[#772be6]/50 shadow-[inset_0_0_60px_rgba(104,22,217,.25)]">
              <div className="mx-auto mb-6 w-36 h-36 rounded-full border-[10px] border-[#a42cff] bg-[radial-gradient(circle,#ffd21c_0%,#ff8a1c_48%,#7e1de2_50%,#260d58_100%)] shadow-[0_0_35px_rgba(255,194,24,.48)] flex items-center justify-center animate-[bp-float_3s_ease-in-out_infinite]"><Crown className="w-20 h-20 text-white drop-shadow-[0_0_12px_rgba(255,255,255,.7)]" /></div>
              <p className="text-lg font-black text-white/80 mb-5">{spinning ? t('spinned') : t('turn')}</p>
              <Button onClick={spinWheel} disabled={spinning} className="!px-10 !py-5 !text-xl !rounded-full">
                <CircleDot className="w-6 h-6" /> {spinning ? t('spinned') : t('spin')}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-lg text-white/80">
                <strong>{t('wheelResult')} :</strong>{' '}
                <span className="text-[#ff45ec] font-black">{pseudoOf(wheelPlayer)}</span>
              </p>
              {wheelPlayer === profile?.id && !choice && (
                <div className="flex gap-3">
                  <Button className="flex-1" onClick={() => chooseAndPrompt('verite')}>{t('verite')}</Button>
                  <Button className="flex-1" variant="danger" onClick={() => chooseAndPrompt('action')}>{t('action')}</Button>
                </div>
              )}
              {prompt && (
                <div className="bg-[#241043] border border-[#9e36ec]/60 rounded-2xl p-5 shadow-[0_0_24px_rgba(180,30,255,.15)]">
                  <p className="text-lg text-white font-bold">{prompt}</p>
                  {wheelPlayer === profile?.id && (
                    <div className="mt-4 space-y-3">
                      <Input value={answer} onChange={setAnswer} placeholder={t('writeAnswer')} />
                      <div className="flex flex-wrap gap-2">
                        <Button onClick={submitAnswer}>{t('submit')}</Button>
                        {recording ? (
                          <Button variant="danger" onClick={stopRecording}><MicOff className="w-5 h-5" /> {t('stop')}</Button>
                        ) : (
                          <Button variant="secondary" onClick={startRecording}><Mic className="w-5 h-5" /> {t('record')}</Button>
                        )}
                        <Button variant="ghost" onClick={useJoker}>{t('useJoker')}</Button>
                        <Button variant="ghost" onClick={skipQuestion}>{t('skip')}</Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
              {wheelPlayer !== profile?.id && !prompt && (
                <p className="text-white/55">{t('waiting')}</p>
              )}
              <div className="flex justify-end">
                <Button variant="secondary" onClick={() => { setWheelPlayer(null); setChoice(null); setPrompt(null); }}>
                  {t('nextTurn')}
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-2">
          <h3 className="font-black text-lg text-white mb-3">{t('voiceCall')}</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {members.map((m) => (
              <div key={m.id} className={`flex items-center justify-between px-3 py-2.5 rounded-2xl border ${m.player_id === profile?.id ? 'bg-[#3b145f] border-[#d52eff]' : 'bg-[#1a0d35] border-[#542680]'}`}>
                <div>
                  <span className="font-semibold text-slate-800">{m.profiles?.pseudo}{m.player_id === profile?.id ? ` (${t('you')})` : ''}</span>
                  {m.player_id === room.host_id && <span className="ml-2 text-xs font-bold text-rose-500">{t('host')}</span>}
                </div>
                <div className="flex items-center gap-2">
                  {m.in_call ? (
                    <span className="text-emerald-600 text-xs font-bold">{t('inCall')}</span>
                  ) : (
                    <span className="text-slate-400 text-xs">{t('notInCall')}</span>
                  )}
                  {m.muted && <MicOff className="w-4 h-4 text-slate-400" />}
                  <button onClick={() => sendGift(m.player_id)} className="p-1.5 rounded-lg hover:bg-white" title={t('sendGift')}>
                    <Gift className="w-4 h-4 text-rose-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            <Button onClick={joinCall} variant={me?.in_call ? 'danger' : 'success'}>
              {me?.in_call ? <PhoneOff className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
              {me?.in_call ? t('notInCall') : t('joinCall')}
            </Button>
            <Button variant="secondary" onClick={toggleMute}>
              {me?.muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />} {me?.muted ? t('unmute') : t('mute')}
            </Button>
            <Button variant="secondary" onClick={requestPrivateConvo}><MessageCircle className="w-5 h-5" /> {t('privateConvo')}</Button>
          </div>
          {mutedByConvo && (
            <p className="mt-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 font-medium">{t('mutedByConvo')}</p>
          )}
        </Card>

        <Card className="p-5 lg:col-span-3 flex flex-col">
          <h3 className="font-black text-lg text-white mb-3 flex items-center gap-2"><MessageCircle className="w-5 h-5 text-[#ff43e5]" /> Chat</h3>
          <div className="flex-1 max-h-72 overflow-y-auto space-y-2 mb-3 pr-1">
            {messages.map((m) => (
              <div key={m.id} className={`px-3 py-2 rounded-xl text-sm ${m.player_id === profile?.id ? 'bg-rose-100 ml-8' : 'bg-slate-100 mr-8'}`}>
                <span className="font-semibold text-slate-700">{m.profiles?.pseudo}: </span>
                <span className="text-white/85">{m.content}</span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <div className="flex gap-2">
            <input
              value={chatDraft}
              onChange={(e) => setChatDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') sendChat(); }}
              placeholder={t('send') + '…'}
              className="flex-1 min-h-[52px] px-4 py-3 rounded-2xl border border-[#683397] bg-[#1a0d35] text-white outline-none placeholder:text-white/30 focus:border-[#ed38ff]"
            />
            <Button onClick={sendChat}><Send className="w-5 h-5" /></Button>
          </div>
        </Card>
      </div>
      <Toast message={toast} />
    </div>
  );
}
