import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { useUI } from '@/lib/ui';
import { Button, Card, Input, Toast, useToast, AmbianceBadge } from '@/components/Layout';
import type { Room } from '@/lib/types';
import { Globe, Lock, Plus, Share2, Hourglass, Users } from 'lucide-react';

export default function Rooms() {
  const { t, profile } = useAuth();
  const setPage = useUI((s) => s.setPage);
  const setRoom = useUI((s) => s.setRoom);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filter, setFilter] = useState<'public' | 'private'>('public');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [ambiance, setAmbiance] = useState<'friends' | 'spicy' | 'couple'>('friends');
  const [toast, showToast] = useToast();

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('rooms')
      .select('*, room_members(player_id)')
      .in('status', ['lobby', 'playing'])
      .order('created_at', { ascending: false })
      .limit(60);
    if (data) setRooms(data as Room[]);
  }, []);

  useEffect(() => {
    load();
    const ch = supabase.channel('rooms-page')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'room_members' }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [load]);

  const create = async () => {
    if (!profile || !name.trim()) { showToast(t('roomName')); return; }
    const isPriv = filter === 'private';
    const { data, error } = await supabase.from('rooms').insert({
      name: name.trim(),
      is_public: !isPriv,
      code: isPriv ? String(Math.floor(1000 + Math.random() * 9000)) : null,
      ambiance,
      max_players: maxPlayers,
      host_id: profile.id,
    }).select().maybeSingle();
    if (!error && data) {
      await supabase.from('room_members').insert({ room_id: data.id, player_id: profile.id });
      setRoom(data.id); setPage('room');
    }
  };

  const join = async (r: Room) => {
    if (!profile) return;
    const count = r.room_members?.length ?? 0;
    if (r.code) {
      const entered = window.prompt(t('code4'));
      if (entered !== r.code) { showToast(t('wrongCode')); return; }
    }
    if (count >= r.max_players || r.status === 'playing') {
      await supabase.from('waiting_queue').insert({ room_id: r.id, player_id: profile.id });
      showToast(t('inQueue'));
    } else {
      await supabase.from('room_members').insert({ room_id: r.id, player_id: profile.id });
    }
    setRoom(r.id); setPage('room');
  };

  const share = async (r: Room) => {
    const url = `${window.location.origin}/?room=${r.id}`;
    if (navigator.share) { try { await navigator.share({ title: r.name, url }); return; } catch { /* cancelled */ } }
    await navigator.clipboard.writeText(url);
    showToast(t('shareCopied'));
  };

  const shown = rooms.filter((r) => r.is_public === (filter === 'public'));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">{t('salons')}</h1>

      <div className="flex gap-2">
        {(['public', 'private'] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-5 py-2.5 rounded-xl font-semibold transition ${filter === f ? 'bg-rose-500 text-white shadow' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
            {f === 'public' ? t('publicRooms') : t('privateRooms')}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((r) => {
          const count = r.room_members?.length ?? 0;
          const spots = r.max_players - count;
          const full = spots <= 0;
          return (
            <Card key={r.id} className="p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-lg text-slate-900">{r.name}</h3>
                  <p className="text-sm text-slate-500 flex items-center gap-1.5">
                    {r.is_public ? <Globe className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    {count}/{r.max_players} {t('players')}
                    {r.status === 'playing' && ` · ${t('roomInProgress')}`}
                  </p>
                </div>
                <AmbianceBadge ambiance={r.ambiance} label={t(r.ambiance)} />
              </div>
              {!full && r.is_public && (
                <p className="text-sm font-semibold text-emerald-600">{spots} {t('places')}</p>
              )}
              <div className="flex gap-2 mt-auto">
                <Button className="flex-1" onClick={() => join(r)}>
                  {full ? <><Hourglass className="w-4 h-4" /> {t('joinQueue')}</> : t('enter')}
                </Button>
                <Button variant="secondary" onClick={() => share(r)} aria-label={t('share')}><Share2 className="w-5 h-5" /></Button>
              </div>
            </Card>
          );
        })}
        {shown.length === 0 && (
          <Card className="p-8 col-span-full text-center text-slate-500">{t('noResults')}</Card>
        )}
      </div>

      <Card className="p-6">
        <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2"><Users className="w-6 h-6 text-rose-500" /> {t('createRoom')}</h2>
        <div className="space-y-4 max-w-md">
          <Input label={t('roomName')} value={name} onChange={setName} />
          <div className="flex gap-2">
            {(['friends', 'spicy', 'couple'] as const).map((a) => (
              <button key={a} onClick={() => setAmbiance(a)}
                className={`px-4 py-2.5 rounded-xl font-semibold transition ${ambiance === a ? 'ring-2 ring-rose-400 bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                {t(a)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-medium text-slate-700">{t('maxPlayers')}</span>
            <select value={maxPlayers} onChange={(e) => setMaxPlayers(Number(e.target.value))} className="px-3 py-2 rounded-lg border border-slate-200">
              {[2,3,4,5,6,7,8].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <Input label={t('code4') + ' (' + t('private') + ')'} value={code} onChange={setCode}
            placeholder={t('private') + '? ' + t('code4') + ' — ' + t('or') + ' ' + t('public')} />
          <Button onClick={create}><Plus className="w-5 h-5" /> {t('createRoom')}</Button>
        </div>
      </Card>
      <Toast message={toast} />
    </div>
  );
}
