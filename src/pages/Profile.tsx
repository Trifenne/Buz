import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { Button, Card, Input, Toast, useToast } from '@/components/Layout';
import { Search, Star, UserPlus, UserCheck, Gift, Crown } from 'lucide-react';

interface FoundPlayer {
  id: string;
  pseudo: string;
  total_games_played: number;
  balance: number;
}

export default function Profile() {
  const { t, profile, refreshProfile } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FoundPlayer[]>([]);
  const [favorites, setFavorites] = useState<{ favorite_id: string; profiles: { id: string; pseudo: string } }[]>([]);
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState('');
  const [kind, setKind] = useState<'suggestion' | 'bug'>('suggestion');
  const [toast, showToast] = useToast();

  const loadFavs = useCallback(async () => {
    if (!profile) return;
    const { data: favs } = await supabase.from('favorites').select('favorite_id').eq('player_id', profile.id);
    if (favs && favs.length) {
      const ids = favs.map((f) => f.favorite_id);
      const { data: profs } = await supabase.from('profiles').select('id, pseudo').in('id', ids);
      setFavorites((profs ?? []).map((p) => ({ favorite_id: p.id, profiles: p })));
    } else setFavorites([]);
  }, [profile]);

  useEffect(() => { loadFavs(); }, [loadFavs]);

  const search = async () => {
    if (!query.trim()) return;
    const { data } = await supabase
      .from('profiles')
      .select('id, pseudo, total_games_played, balance')
      .ilike('pseudo', `%${query.trim()}%`)
      .limit(10);
    setResults(data ?? []);
  };

  const addFav = async (id: string) => {
    if (!profile) return;
    await supabase.from('favorites').insert({ player_id: profile.id, favorite_id: id });
    showToast(t('saved'));
    loadFavs();
  };

  const invite = async (id: string) => {
    showToast(t('invite') + ' → ' + id.slice(0, 6));
  };

  const sendReview = async () => {
    if (!profile) return;
    await supabase.from('reviews').insert({
      player_id: profile.id,
      kind: stars > 0 ? 'rating' : kind,
      stars: stars > 0 ? stars : null,
      content: review.trim(),
    });
    setReview('');
    showToast(t('thanks'));
  };

  const sendGiftTo = async (targetId: string) => {
    if (!profile) return;
    const amount = window.confirm('0.50 $ (OK) / 4 $ (Annuler)') ? 0.5 : 4;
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

  const myGifts = (profile?.balance ?? 0);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">{t('profil')}</h1>

      {profile && (
        <Card className="p-6">
          <div className="flex flex-wrap items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center text-2xl font-extrabold">
              {profile.pseudo.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{profile.pseudo}</h2>
              <p className="text-slate-500">{profile.total_games_played} {t('gamesPlayed')}</p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-sm text-slate-500">{t('balance')}</p>
              <p className="text-2xl font-extrabold text-emerald-600">{profile.balance.toFixed(2)} $</p>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-6">
        <h3 className="font-bold text-lg text-slate-900 mb-3">{t('favorites')}</h3>
        <div className="flex gap-2 mb-4">
          <Input value={query} onChange={setQuery} placeholder={t('searchPlayer')} />
          <Button onClick={search}><Search className="w-5 h-5" /></Button>
        </div>
        <div className="space-y-2">
          {results.map((r) => (
            <div key={r.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
              <span className="font-semibold text-slate-800">{r.pseudo}</span>
              <div className="flex gap-2">
                <Button variant="secondary" className="!py-2 !px-3 text-sm" onClick={() => addFav(r.id)}>
                  <UserPlus className="w-4 h-4" /> {t('addFav')}
                </Button>
                <Button variant="secondary" className="!py-2 !px-3 text-sm" onClick={() => invite(r.id)}>{t('invite')}</Button>
              </div>
            </div>
          ))}
          {favorites.map((f) => (
            <div key={f.favorite_id} className="flex items-center justify-between bg-rose-50 rounded-xl px-4 py-3">
              <span className="font-semibold text-slate-800 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-rose-500" /> {f.profiles?.pseudo}
              </span>
              <Button variant="secondary" className="!py-2 !px-3 text-sm" onClick={() => sendGiftTo(f.favorite_id)}>
                <Gift className="w-4 h-4" /> {t('sendGift')}
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-bold text-lg text-slate-900 mb-3 flex items-center gap-2"><Star className="w-5 h-5 text-amber-500" /> {t('rateUs')}</h3>
        <div className="flex gap-1 mb-4">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setStars(n)} aria-label={`${n} étoiles`}>
              <Star className={`w-8 h-8 transition ${n <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
            </button>
          ))}
        </div>
        <div className="flex gap-2 mb-3">
          <button onClick={() => setKind('suggestion')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${kind === 'suggestion' ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-600'}`}>{t('suggest')}</button>
          <button onClick={() => setKind('bug')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${kind === 'bug' ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-600'}`}>{t('reportBug')}</button>
        </div>
        <textarea value={review} onChange={(e) => setReview(e.target.value)} rows={3}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-rose-400" />
        <Button className="mt-3" onClick={sendReview}>{t('send')}</Button>
      </Card>

      <Card className="p-6">
        <h3 className="font-bold text-lg text-slate-900 mb-2 flex items-center gap-2"><Crown className="w-5 h-5 text-amber-500" /> {t('gifts')}</h3>
        <p className="text-slate-500">{t('totalEarned')} : <strong className="text-emerald-600">{myGifts.toFixed(2)} $</strong></p>
        <p className="text-sm text-slate-400 mt-1">{t('minWithdraw')}</p>
      </Card>
      <Toast message={toast} />
    </div>
  );
}
