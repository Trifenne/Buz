import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useUI } from '@/lib/ui';
import { Button, Card, Input, Toast, useToast } from '@/components/Layout';
import { Crown, ShieldCheck, Languages, ArrowRight } from 'lucide-react';
import { LANGS, type Lang } from '@/lib/i18n';

export default function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const { t, signUp, signIn, lang, setLang } = useAuth();
  const setPage = useUI((s) => s.setPage);
  const [pseudo, setPseudo] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, showToast] = useToast();
  const signup = mode === 'signup';

  const submit = async () => {
    setError(null);
    if (!pseudo.trim() || password.length < 4) { setError(t('badCreds')); return; }
    if (signup && !age) { setError(t('ageRequired')); return; }
    setBusy(true);
    const res = signup ? await signUp(pseudo.trim(), password) : await signIn(pseudo.trim(), password);
    setBusy(false);
    if (res.error) setError(t(res.error) || res.error);
    else { showToast(t('sent')); setPage('home'); }
  };

  return <div className="min-h-screen bg-[radial-gradient(circle_at_50%_0%,#4d0f82_0%,#160622_42%,#08030f_100%)] text-white px-4 py-8 md:py-12 flex items-center justify-center">
    <div className="w-full max-w-[520px]">
      <div className="text-center mb-8">
        <div className="inline-flex w-[70px] h-[70px] rounded-[24px] bg-gradient-to-br from-[#ed35d7] to-[#ff8629] items-center justify-center shadow-[0_0_32px_rgba(237,53,215,.42)] mb-4"><Crown className="w-10 h-10 text-white" /></div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tight bp-gradient-text">BuzzParty</h1>
        <p className="mt-3 text-base md:text-lg text-white/60">Action ou Vérité · Secret Story · Live — 18+</p>
      </div>
      <Card className="p-5 md:p-9 bg-[#160d1d]/90 !border-white/15">
        <div className="grid grid-cols-2 gap-3 mb-8 p-1 rounded-2xl bg-[#211c25]">
          <button onClick={() => setPage('login')} className={`min-h-[56px] rounded-xl font-extrabold text-lg transition ${!signup ? 'bg-[#302c34] text-white shadow-lg' : 'text-white/55 hover:text-white'}`}>{t('login')}</button>
          <button onClick={() => setPage('signup')} className={`min-h-[56px] rounded-xl font-extrabold text-lg transition ${signup ? 'bg-gradient-to-r from-[#e83bf0] to-[#ff7a28] text-white shadow-[0_0_22px_rgba(232,59,240,.28)]' : 'text-white/55 hover:text-white'}`}>{t('signup')}</button>
        </div>
        <div className="space-y-5">
          <Input label={t('pseudo')} value={pseudo} onChange={setPseudo} placeholder="ton_pseudo" />
          <Input label={t('password')} value={password} onChange={setPassword} type="password" placeholder="••••••••" />
          <label className="block"><span className="flex items-center gap-2 text-sm font-semibold text-white/70 mb-2"><Languages className="w-4 h-4 text-[#f143ff]" />{t('language')}</span><select value={lang} onChange={(e) => setLang(e.target.value as Lang)} className="w-full min-h-[54px] px-5 rounded-2xl border border-white/15 bg-[#211a29] text-white outline-none focus:border-[#e930ff]">{LANGS.map((l) => <option key={l.code} value={l.code} className="bg-[#211a29]">{l.label}</option>)}</select></label>
          {signup && <label className="flex items-center gap-3 cursor-pointer select-none"><input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} className="w-5 h-5 accent-[#e938f4]" /><ShieldCheck className="w-5 h-5 text-[#e938f4]" /><span className="text-sm text-white/80">{t('ageConfirm')}</span></label>}
          {error && <p className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200">{error}</p>}
          <Button onClick={submit} disabled={busy} className="w-full min-h-[62px] !text-lg !rounded-2xl">{busy ? t('loading') : signup ? t('signupTitle') : t('loginTitle')}<ArrowRight className="w-5 h-5" /></Button>
          <p className="text-center text-sm text-white/45">{signup ? t('hasAccount') : t('noAccount')} <button onClick={() => setPage(signup ? 'login' : 'signup')} className="font-bold text-[#f13cff] hover:text-[#ff8632]">{signup ? t('login') : t('signup')}</button></p>
        </div>
      </Card>
      <p className="text-center text-sm text-white/35 mt-5">{t('trial8')} · Sans e-mail ni téléphone</p>
      <Toast message={toast} />
    </div>
  </div>;
}
