import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { Button, Card, Spinner } from '@/components/Layout';
import { Trophy, Crown, Medal } from 'lucide-react';

export default function Leaderboard() {
  const { t } = useAuth();
  const [players, setPlayers] = useState<{ id: string; pseudo: string; total_games_played: number; activity_score: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, pseudo, total_games_played, activity_score')
        .order('activity_score', { ascending: false })
        .limit(20);
      setPlayers(data ?? []);
      setLoading(false);
    })();
  }, []);

  if (loading) return <Spinner label={t('loading')} />;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3"><Trophy className="w-8 h-8 text-amber-500" /> {t('leaderboard')}</h1>
      <Card className="p-4">
        {players.map((p, i) => (
          <div key={p.id} className={`flex items-center gap-4 px-4 py-3.5 rounded-xl ${i < 3 ? 'bg-amber-50' : ''}`}>
            <span className="w-8 text-center font-extrabold text-lg text-slate-500">
              {i === 0 ? <Crown className="w-6 h-6 text-amber-500 inline" /> : i === 1 ? <Medal className="w-6 h-6 text-slate-400 inline" /> : i + 1}
            </span>
            <span className="flex-1 font-bold text-slate-900 text-lg">{p.pseudo}</span>
            <span className="text-slate-500">{p.total_games_played} {t('gamesPlayed')}</span>
            <span className="font-extrabold text-rose-600 text-lg">{p.activity_score} pts</span>
          </div>
        ))}
        {players.length === 0 && <p className="text-center text-slate-400 py-8">{t('noResults')}</p>}
      </Card>
      <div className="text-center">
        <Button variant="secondary" onClick={() => window.history.back()}>{t('backHome')}</Button>
      </div>
    </div>
  );
}
