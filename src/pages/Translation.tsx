import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { useUI } from '@/lib/ui';
import { Button, Card, Toast, useToast } from '@/components/Layout';
import { LANGS, type Lang } from '@/lib/i18n';
import { Languages, Check, Trash2, LogOut } from 'lucide-react';

export default function Translation() {
  const { t, lang, setLang, profile, refreshProfile } = useAuth();
  const setPage = useUI((s) => s.setPage);
  const [toast, showToast] = useToast();

  const pick = async (l: Lang) => {
    setLang(l);
    if (profile) {
      await supabase.from('profiles').update({ language: l }).eq('id', profile.id);
      await refreshProfile();
    }
    showToast(t('saved'));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3"><Languages className="w-8 h-8 text-rose-500" /> {t('traduction')}</h1>
      <p className="text-slate-500 text-lg">{t('chooseLang')}</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LANGS.map((l) => (
          <button key={l.code} onClick={() => pick(l.code)}
            className={`flex items-center justify-between px-5 py-4 rounded-2xl text-lg font-semibold transition shadow-sm ${
              lang === l.code ? 'bg-rose-500 text-white shadow-lg shadow-rose-300/40' : 'bg-white text-slate-800 hover:bg-slate-50 border border-slate-100'
            }`}>
            <span className="flex items-center gap-3"><span className="text-2xl">{l.flag}</span> {l.label}</span>
            {lang === l.code && <Check className="w-6 h-6" />}
          </button>
        ))}
      </div>
      <Toast message={toast} />
    </div>
  );
}

export function Settings() {
  const { t, lang, setLang, profile, signOut, deleteAccount } = useAuth();
  const setPage = useUI((s) => s.setPage);
  const [toast, showToast] = useToast();

  const doDelete = async () => {
    if (!window.confirm(t('deleteConfirm'))) return;
    await deleteAccount();
    setPage('login');
  };

  const doLogout = async () => {
    await signOut();
    setPage('login');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">{t('settings')}</h1>

      <Card className="p-6">
        <h3 className="font-bold text-lg text-slate-900 mb-3">{t('language')}</h3>
        <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}
          className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-base">
          {LANGS.map((l) => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
        </select>
      </Card>

      {profile?.is_admin && (
        <Card className="p-6">
          <h3 className="font-bold text-lg text-slate-900 mb-3">{t('admin')}</h3>
          <Button onClick={() => setPage('admin')}>{t('adminDash')}</Button>
        </Card>
      )}

      <Card className="p-6 space-y-3">
        <h3 className="font-bold text-lg text-red-600">{t('danger')}</h3>
        <Button variant="ghost" onClick={doLogout}><LogOut className="w-5 h-5" /> {t('logout')}</Button>
        <Button variant="danger" onClick={doDelete}><Trash2 className="w-5 h-5" /> {t('deleteAccount')}</Button>
        <p className="text-sm text-slate-400">{t('privacyNote')}</p>
      </Card>
      <Toast message={toast} />
    </div>
  );
}
