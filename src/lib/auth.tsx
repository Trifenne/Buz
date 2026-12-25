import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { supabase } from './supabase';
import type { Profile } from './types';
import { hashPseudoPassword } from './games';
import type { Lang } from './i18n';
import { t as translate, isRTL } from './i18n';

interface AuthCtx {
  profile: Profile | null;
  loading: boolean;
  lang: Lang;
  t: (key: string) => string;
  rtl: boolean;
  setLang: (l: Lang) => void;
  signUp: (pseudo: string, password: string, isAdmin?: boolean) => Promise<{ error: string | null }>;
  signIn: (pseudo: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

// Admin pseudo reserved for the administration access (same pseudo/password flow).
export const ADMIN_PSEUDO = 'BuzzAdmin';

function getLangFromStorage(): Lang {
  const v = localStorage.getItem('bp_lang');
  if (v && ['fr','en','es','pt','zh','hi','ar','de','ru','it'].includes(v)) return v as Lang;
  return 'fr';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState<Lang>(getLangFromStorage());

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem('bp_lang', l);
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { setProfile(null); return; }
    const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
    setProfile(data ?? null);
    if (data?.language && ['fr','en','es','pt','zh','hi','ar','de','ru','it'].includes(data.language)) {
      setLangState(data.language as Lang);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await refreshProfile();
      setLoading(false);
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      if (!session) { setProfile(null); return; }
      (async () => {
        const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
        setProfile(data ?? null);
      })();
    });
    return () => sub.subscription.unsubscribe();
  }, [refreshProfile]);

  const signUp = useCallback(async (pseudo: string, password: string, isAdmin = false) => {
    // unique pseudo check
    const { data: existing } = await supabase.from('profiles').select('id').eq('pseudo', pseudo).maybeSingle();
    if (existing) return { error: 'pseudoTaken' };
    // Use pseudo as a synthetic email — the app never asks for email (requirement).
    const syntheticEmail = `${pseudo.toLowerCase().replace(/[^a-z0-9_]/g, '')}_${Date.now()}@buzzparty.local`;
    const { data: authData, error: authErr } = await supabase.auth.signUp({
      email: syntheticEmail,
      password,
    });
    if (authErr || !authData.user) return { error: authErr?.message || 'signup_failed' };
    const syntheticEmailSafe = syntheticEmail;
    const insert = {
      id: authData.user.id,
      pseudo,
      password_hash: `${hashPseudoPassword(pseudo, password)}#${syntheticEmailSafe}`,
      is_admin: isAdmin,
      language: lang,
    };
    const { error: pErr } = await supabase.from('profiles').insert(insert);
    if (pErr) return { error: pErr.message };
    await refreshProfile();
    return { error: null };
  }, [lang, refreshProfile]);

  const signIn = useCallback(async (pseudo: string, password: string): Promise<{ error: string | null }> => {
    const { data: prof } = await supabase
      .from('profiles')
      .select('id, is_banned, password_hash')
      .eq('pseudo', pseudo)
      .maybeSingle();
    if (!prof) return { error: 'badCreds' };
    if (prof.is_banned) return { error: 'banned' };
    const [hashPart, emailPart] = prof.password_hash.split('#');
    if (hashPart !== hashPseudoPassword(pseudo, password)) return { error: 'badCreds' };
    const email = emailPart || `${pseudo.toLowerCase().replace(/[^a-z0-9_]/g, '')}_${Date.now()}@buzzparty.local`;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: 'badCreds' };
    await refreshProfile();
    await supabase.from('profiles').update({ last_active_at: new Date().toISOString() }).eq('id', prof.id);
    return { error: null };
  }, [refreshProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const deleteAccount = useCallback(async () => {
    if (!profile) return;
    await supabase.from('profiles').delete().eq('id', profile.id);
    await supabase.auth.signOut();
    setProfile(null);
  }, [profile]);

  const value: AuthCtx = {
    profile,
    loading,
    lang,
    t: (key: string) => translate(lang, key),
    rtl: isRTL(lang),
    setLang,
    signUp,
    signIn,
    signOut,
    deleteAccount,
    refreshProfile,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth outside provider');
  return v;
}
