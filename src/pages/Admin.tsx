import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { useUI } from '@/lib/ui';
import { Button, Card, Input, Toast, useToast, Spinner } from '@/components/Layout';
import type { Profile, Room, Review, Report, Gift, Withdrawal } from '@/lib/types';
import { BarChart3, Ban, Check, X, Trash2, Star, ShieldAlert, Users, DollarSign } from 'lucide-react';

type Tab = 'users' | 'rooms' | 'reviews' | 'reports' | 'gifts' | 'withdrawals' | 'stats';

export default function Admin() {
  const { t, profile } = useAuth();
  const setPage = useUI((s) => s.setPage);
  const [tab, setTab] = useState<Tab>('users');
  const [users, setUsers] = useState<Profile[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, showToast] = useToast();

  const load = useCallback(async () => {
    const [u, r, rv, rp, g, w] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('rooms').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('reviews').select('*, profiles(pseudo)').order('created_at', { ascending: false }).limit(50),
      supabase.from('reports').select('*, profiles(pseudo)').order('created_at', { ascending: false }).limit(50),
      supabase.from('gifts').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('withdrawals').select('*').order('created_at', { ascending: false }).limit(50),
    ]);
    setUsers((u.data ?? []) as Profile[]);
    setRooms((r.data ?? []) as Room[]);
    setReviews((rv.data ?? []) as Review[]);
    setReports((rp.data ?? []) as Report[]);
    setGifts((g.data ?? []) as Gift[]);
    setWithdrawals((w.data ?? []) as Withdrawal[]);
    setLoading(false);
  }, []);

  useEffect(() => { if (profile?.is_admin) load(); }, [profile, load]);

  if (!profile?.is_admin) {
    return (
      <Card className="p-8 text-center">
        <p className="text-slate-600">{t('bannedDesc')}</p>
        <Button className="mt-4" onClick={() => setPage('home')}>{t('backHome')}</Button>
      </Card>
    );
  }

  const banUser = async (u: Profile) => {
    await supabase.from('profiles').update({ is_banned: !u.is_banned }).eq('id', u.id);
    load();
  };

  const closeRoom = async (r: Room) => {
    await supabase.from('rooms').update({ status: 'closed' }).eq('id', r.id);
    load();
  };

  const resolveReport = async (rp: Report) => {
    await supabase.from('reports').update({ status: 'resolved' }).eq('id', rp.id);
    load();
  };

  const approveWithdrawal = async (w: Withdrawal, ok: boolean) => {
    await supabase.from('withdrawals').update({ status: ok ? 'approved' : 'rejected' }).eq('id', w.id);
    load();
  };

  if (loading) return <Spinner label={t('loading')} />;

  const totalRevenue = users.length * 1;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">{t('adminDash')}</h1>

      <div className="flex flex-wrap gap-2">
        {([
          ['users', t('users')], ['rooms', t('rooms')], ['reviews', t('avis')],
          ['reports', t('signalements')], ['gifts', t('gains')],
          ['withdrawals', t('withdrawals')], ['stats', t('stats')],
        ] as [Tab, string][]).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-2.5 rounded-xl font-semibold transition ${tab === key ? 'bg-rose-500 text-white shadow' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <Card className="p-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-slate-500 border-b">
              <th className="py-2 px-3">Pseudo</th><th className="px-3">Balance</th><th className="px-3">Parties</th><th className="px-3">Statut</th><th className="px-3">Action</th>
            </tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-semibold">{u.pseudo}{u.is_admin && <span className="ml-2 text-xs text-rose-500 font-bold">ADMIN</span>}</td>
                  <td className="px-3">{u.balance.toFixed(2)} $</td>
                  <td className="px-3">{u.total_games_played}</td>
                  <td className="px-3">{u.is_banned ? <span className="text-red-600 font-bold">{t('banned')}</span> : <span className="text-emerald-600">OK</span>}</td>
                  <td className="px-3">
                    <Button variant={u.is_banned ? 'success' : 'danger'} className="!py-1.5 !px-3 text-sm" onClick={() => banUser(u)}>
                      <Ban className="w-4 h-4" /> {u.is_banned ? 'Débloquer' : 'Bannir'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'rooms' && (
        <Card className="p-4">
          {rooms.map((r) => (
            <div key={r.id} className="flex items-center justify-between border-b last:border-0 py-3 px-2">
              <div>
                <p className="font-semibold text-slate-900">{r.name} {r.is_public ? '(publique)' : '(privée)'}</p>
                <p className="text-sm text-slate-500">{r.ambiance} · {r.status}</p>
              </div>
              {r.status !== 'closed' && (
                <Button variant="danger" className="!py-1.5 !px-3 text-sm" onClick={() => closeRoom(r)}>
                  <Trash2 className="w-4 h-4" /> Fermer
                </Button>
              )}
            </div>
          ))}
          {rooms.length === 0 && <p className="text-slate-400 text-center py-8">{t('noResults')}</p>}
        </Card>
      )}

      {tab === 'reviews' && (
        <Card className="p-4 space-y-3">
          {reviews.map((rv) => (
            <div key={rv.id} className="border-b last:border-0 pb-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold">{rv.profiles?.pseudo ?? '—'}</span>
                {rv.stars && <span className="flex">{Array.from({ length: rv.stars }).map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}</span>}
                <span className="text-xs text-slate-400 ml-auto">{rv.kind}</span>
              </div>
              <p className="text-slate-700 mt-1">{rv.content || '—'}</p>
            </div>
          ))}
          {reviews.length === 0 && <p className="text-slate-400 text-center py-8">{t('noResults')}</p>}
        </Card>
      )}

      {tab === 'reports' && (
        <Card className="p-4 space-y-3">
          {reports.map((rp) => (
            <div key={rp.id} className="flex items-start justify-between border-b last:border-0 pb-3 gap-3">
              <div>
                <p className="font-semibold text-slate-900 flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-red-500" /> {rp.kind}</p>
                <p className="text-slate-600 text-sm">{rp.reason}</p>
              </div>
              {rp.status === 'open' && <Button variant="success" className="!py-1.5 !px-3 text-sm" onClick={() => resolveReport(rp)}><Check className="w-4 h-4" /></Button>}
            </div>
          ))}
          {reports.length === 0 && <p className="text-slate-400 text-center py-8">{t('noResults')}</p>}
        </Card>
      )}

      {tab === 'gifts' && (
        <Card className="p-4">
          {gifts.map((g) => (
            <div key={g.id} className="flex justify-between py-2 border-b last:border-0 text-sm">
              <span>{g.is_loyalty ? '🎁 BuzzParty' : 'Gift'} {g.amount.toFixed(2)} $</span>
              <span className="text-slate-400">{new Date(g.created_at).toLocaleDateString()}</span>
            </div>
          ))}
          {gifts.length === 0 && <p className="text-slate-400 text-center py-8">{t('noResults')}</p>}
        </Card>
      )}

      {tab === 'withdrawals' && (
        <Card className="p-4 space-y-2">
          {withdrawals.map((w) => (
            <div key={w.id} className="flex items-center justify-between border-b last:border-0 py-3">
              <div>
                <p className="font-semibold">{w.amount.toFixed(2)} $ <span className={`ml-2 text-xs font-bold ${w.status === 'approved' ? 'text-emerald-600' : w.status === 'rejected' ? 'text-red-600' : 'text-amber-600'}`}>{w.status}</span></p>
                <p className="text-sm text-slate-500">{w.contact_type}: {w.contact_value}</p>
              </div>
              {w.status === 'pending' && (
                <div className="flex gap-2">
                  <Button variant="success" className="!py-1.5 !px-3" onClick={() => approveWithdrawal(w, true)}><Check className="w-4 h-4" /></Button>
                  <Button variant="danger" className="!py-1.5 !px-3" onClick={() => approveWithdrawal(w, false)}><X className="w-4 h-4" /></Button>
                </div>
              )}
            </div>
          ))}
          {withdrawals.length === 0 && <p className="text-slate-400 text-center py-8">{t('noResults')}</p>}
        </Card>
      )}

      {tab === 'stats' && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-6 text-center"><Users className="w-8 h-8 text-rose-500 mx-auto mb-2" /><p className="text-3xl font-extrabold">{users.length}</p><p className="text-slate-500">{t('users')}</p></Card>
          <Card className="p-6 text-center"><BarChart3 className="w-8 h-8 text-amber-500 mx-auto mb-2" /><p className="text-3xl font-extrabold">{rooms.length}</p><p className="text-slate-500">{t('rooms')}</p></Card>
          <Card className="p-6 text-center"><DollarSign className="w-8 h-8 text-emerald-500 mx-auto mb-2" /><p className="text-3xl font-extrabold">{totalRevenue.toFixed(2)} $</p><p className="text-slate-500">{t('gains')}</p></Card>
        </div>
      )}
      <Toast message={toast} />
    </div>
  );
}
