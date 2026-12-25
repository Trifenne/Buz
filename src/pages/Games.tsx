import { useEffect, useState } from 'react';
import { useUI } from '@/lib/ui';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { Card, Button, Input, Toast, useToast } from '@/components/Layout';
import { GAME_LABELS } from '@/lib/games';
import type { Game } from '@/lib/types';
import { Gamepad2, Plus, ListPlus } from 'lucide-react';

const ICONS: Record<string, typeof Gamepad2> = {
  CircleDot: Gamepad2, Scale: Gamepad2, Lock: Gamepad2, Split: Gamepad2,
  UserSecret: Gamepad2, Vote: Gamepad2, Trophy: Gamepad2, Timer: Gamepad2,
  Key: Gamepad2, Users: Gamepad2, Repeat: Gamepad2, Square: Gamepad2,
};

export default function Games() {
  const { t, profile, lang } = useAuth();
  const setPage = useUI((s) => s.setPage);
  const [games, setGames] = useState<Game[]>([]);
  const [content, setContent] = useState('');
  const [isChallenge, setIsChallenge] = useState(false);
  const [toast, showToast] = useToast();

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('games').select('*').order('sort_order');
      if (data) setGames(data);
    })();
  }, []);

  const addFree = async () => {
    if (!profile || !content.trim()) return;
    await supabase.from('custom_questions').insert({
      player_id: profile.id,
      content: content.trim(),
      is_challenge: isChallenge,
    });
    setContent('');
    showToast(t('saved'));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">{t('games')}</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {games.map((g, i) => {
          const Icon = ICONS[g.icon] ?? Gamepad2;
          const label = GAME_LABELS[g.slug]?.[lang] ?? g.name_fr;
          return (
            <Card key={g.id} className="p-6 hover:shadow-xl transition-shadow">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                i % 3 === 0 ? 'bg-amber-100 text-amber-600' : i % 3 === 1 ? 'bg-rose-100 text-rose-600' : 'bg-red-100 text-red-600'
              }`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900">{label}</h3>
              <p className="text-sm text-slate-500 mt-1">{g.description}</p>
            </Card>
          );
        })}
      </div>

      <Card className="p-6">
        <h2 className="text-2xl font-bold text-slate-900 mb-1 flex items-center gap-2"><ListPlus className="w-6 h-6 text-rose-500" /> {t('freeMode')}</h2>
        <p className="text-slate-500 mb-4">{t('addQuestion')}</p>
        <div className="space-y-4">
          <Input value={content} onChange={setContent} placeholder={t('question')} />
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={isChallenge} onChange={(e) => setIsChallenge(e.target.checked)} className="w-5 h-5 accent-rose-500" />
            <span className="font-medium text-slate-700">{t('dare')}</span>
          </label>
          <Button onClick={addFree}><Plus className="w-5 h-5" /> {t('addQuestion')}</Button>
        </div>
      </Card>

      <Button className="w-full" onClick={() => setPage('rooms')}>{t('salons')}</Button>
      <Toast message={toast} />
    </div>
  );
}
