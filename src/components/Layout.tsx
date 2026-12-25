import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Menu, X, Crown, AudioLines, Clock, Home as HomeIcon, Gamepad2, Users, Languages, Trophy, Heart, Settings, LogOut, Search, Bell } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useUI, type Page } from '@/lib/ui';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`bp-panel rounded-3xl ${className}`}>{children}</div>;
}

export function Button({ children, onClick, variant = 'primary', className = '', disabled, type = 'button' }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'success'; className?: string; disabled?: boolean; type?: 'button' | 'submit';
}) {
  const variants: Record<string, string> = {
    primary: 'bg-gradient-to-r from-[#e726ff] via-[#b51cff] to-[#ff6a28] text-white shadow-[0_0_28px_rgba(221,28,255,.34)] hover:brightness-110',
    secondary: 'bg-[#241342] text-white border border-[#8b3be9] hover:bg-[#36145c] shadow-[0_0_18px_rgba(117,42,222,.2)]',
    danger: 'bg-gradient-to-r from-[#ef245f] to-[#ff6b2c] text-white shadow-[0_0_22px_rgba(239,36,95,.3)] hover:brightness-110',
    success: 'bg-gradient-to-r from-[#09c987] to-[#30ef9c] text-[#081b20] shadow-[0_0_22px_rgba(9,201,135,.25)] hover:brightness-110',
    ghost: 'bg-transparent text-white/75 hover:text-white hover:bg-white/10',
  };
  return <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-2xl font-extrabold text-base transition-all duration-200 active:scale-[.97] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${variants[variant]} ${className}`}>{children}</button>;
}

export function Input({ value, onChange, placeholder, type = 'text', className = '', label }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string; className?: string; label?: string }) {
  return <label className={`block ${className}`}>
    {label && <span className="block text-sm font-semibold text-white/70 mb-2">{label}</span>}
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full min-h-[54px] px-5 py-3 rounded-2xl border border-white/15 bg-[#211a29] text-white text-base outline-none placeholder:text-white/30 focus:border-[#e930ff] focus:ring-2 focus:ring-[#e930ff]/25 transition" />
  </label>;
}

const AMBIANCE_STYLES: Record<string, { bg: string; emoji: string }> = {
  friends: { bg: 'from-[#ffc21c] to-[#ff6b25]', emoji: 'FUN' },
  spicy: { bg: 'from-[#f7257d] to-[#a30df1]', emoji: 'LIVE' },
  couple: { bg: 'from-[#ff3d54] to-[#8d15e7]', emoji: 'HOT' },
};

export function AmbianceBadge({ ambiance, label }: { ambiance: string; label: string }) {
  const s = AMBIANCE_STYLES[ambiance] ?? AMBIANCE_STYLES.friends;
  return <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black bg-gradient-to-r ${s.bg} text-white shadow-[0_0_16px_rgba(226,35,255,.25)]`}><span className="opacity-80">{s.emoji}</span>{label}</span>;
}

export function Spinner({ label }: { label?: string }) {
  return <div className="flex flex-col items-center justify-center py-16 gap-3 text-white/60"><div className="w-10 h-10 border-4 border-[#5b2b9e] border-t-[#ef35ff] rounded-full animate-spin" />{label && <p>{label}</p>}</div>;
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return <div className="fixed bottom-24 inset-x-0 flex justify-center z-[60] px-4"><div className="bg-[#2e0b51] text-white border border-[#ed38ff]/60 px-5 py-3 rounded-2xl shadow-[0_0_28px_rgba(226,35,255,.35)] text-base font-semibold animate-[fadeUp_.25s_ease]">{message}</div></div>;
}

export function useToast(): [string | null, (m: string) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = (m: string) => { setMsg(m); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(null), 2500); };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return [msg, show];
}

const MENU_ITEMS: { page: Page; key: string; icon: typeof HomeIcon }[] = [
  { page: 'home', key: 'home', icon: HomeIcon }, { page: 'games', key: 'games', icon: Gamepad2 }, { page: 'rooms', key: 'salons', icon: Users }, { page: 'translation', key: 'traduction', icon: Languages }, { page: 'leaderboard', key: 'classement', icon: Trophy }, { page: 'profile', key: 'profil', icon: Heart }, { page: 'settings', key: 'parametres', icon: Settings },
];

function Logo() {
  return <button onClick={() => useUI.getState().setPage('home')} className="flex items-center gap-2.5 shrink-0"><span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#ff3fcf] to-[#ff8e2c] flex items-center justify-center shadow-[0_0_22px_rgba(244,38,255,.35)]"><Crown className="w-6 h-6 text-white" /></span><span className="text-2xl font-black tracking-tight bp-gradient-text">BuzzParty</span></button>;
}

function NavItem({ item, active, onClick }: { item: typeof MENU_ITEMS[number]; active: boolean; onClick: () => void }) {
  const Icon = item.icon;
  const { t } = useAuth();
  return <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-base font-bold transition ${active ? 'bg-gradient-to-r from-[#7518e8] to-[#c61bff] text-white shadow-[0_0_22px_rgba(154,27,255,.35)]' : 'text-white/65 hover:text-white hover:bg-white/10'}`}><Icon className="w-5 h-5" />{t(item.key)}</button>;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t, profile } = useAuth();
  const { page, setPage, menuOpen, setMenuOpen } = useUI();
  return <div className="bp-page text-white">
    <aside className="hidden md:flex fixed inset-y-0 left-0 z-40 w-[240px] flex-col border-r border-[#5a248a]/50 bg-[#0d061e]/95 px-4 py-7">
      <div className="px-2 mb-10"><Logo /></div>
      <nav className="space-y-2">{MENU_ITEMS.map((item) => <NavItem key={item.page} item={item} active={page === item.page} onClick={() => setPage(item.page)} />)}{profile?.is_admin && <button onClick={() => setPage('admin')} className="w-full text-left px-4 py-3.5 rounded-2xl text-base font-bold text-white/65 hover:text-white hover:bg-white/10">{t('adminDash')}</button>}</nav>
      <div className="mt-auto px-3 text-xs text-white/45 leading-relaxed">Joue · Discute · Partage<br /><span className="text-[#ff31e8]">dans la bonne humeur.</span></div>
    </aside>
    <header className="md:ml-[240px] sticky top-0 z-30 border-b border-[#5a248a]/35 bg-[#0d061e]/90 backdrop-blur-xl">
      <div className="h-[76px] px-4 md:px-8 flex items-center gap-4">
        <button className="md:hidden p-2 rounded-xl hover:bg-white/10" onClick={() => setMenuOpen(true)}><Menu className="w-7 h-7" /></button>
        <div className="md:hidden"><Logo /></div>
        <div className="hidden md:flex flex-1 max-w-[540px] items-center gap-3 h-12 px-5 rounded-full bg-[#1a0b35] border border-[#6530a1]/60 text-white/45"><Search className="w-5 h-5" /><span>{t('search')}…</span></div>
        <div className="ml-auto flex items-center gap-3"><div className="hidden sm:flex items-center gap-2 px-4 h-11 rounded-full bg-[#1a0b35] border border-[#6530a1]/60 text-sm font-semibold"><Languages className="w-4 h-4 text-[#ff42ec]" />{t('language')}</div><button className="w-11 h-11 rounded-full bg-[#241043] border border-[#7433ba] flex items-center justify-center"><Bell className="w-5 h-5" /></button>{profile && <AccessTimer compact />}</div>
      </div>
    </header>
    {menuOpen && <div className="md:hidden fixed inset-0 z-[70]" onClick={() => setMenuOpen(false)}><div className="absolute inset-0 bg-black/70" /><nav className="absolute top-0 left-0 h-full w-[286px] bg-[#110622] border-r border-[#7224b8] p-5 flex flex-col animate-[slideIn_.2s_ease]" onClick={(e) => e.stopPropagation()}><div className="flex items-center justify-between mb-8"><Logo /><button onClick={() => setMenuOpen(false)} className="p-2 rounded-xl hover:bg-white/10"><X className="w-5 h-5" /></button></div>{MENU_ITEMS.map((item) => <NavItem key={item.page} item={item} active={page === item.page} onClick={() => setPage(item.page)} />)}{profile?.is_admin && <button onClick={() => setPage('admin')} className="text-left px-4 py-3.5 rounded-2xl text-base font-bold text-white/65">{t('adminDash')}</button>}</nav></div>}
    <main className="md:ml-[240px] max-w-[1540px] mx-auto px-4 md:px-8 py-6 md:py-8 pb-8">{children}</main>
  </div>;
}

export function AccessTimer({ compact = false }: { compact?: boolean }) {
  const { profile, t } = useAuth(); const [, force] = useState(0);
  useEffect(() => { const i = setInterval(() => force((n) => n + 1), 1000); return () => clearInterval(i); }, []);
  if (!profile?.access_expires_at) return null;
  const ms = new Date(profile.access_expires_at).getTime() - Date.now(); if (ms <= 0) return null;
  const h = Math.floor(ms / 3_600_000); const m = Math.floor((ms % 3_600_000) / 60_000); const s = Math.floor((ms % 60_000) / 1000);
  const label = h > 0 ? `${h}${t('hours')[0]} ${m}${t('minutes')[0]}` : m > 0 ? `${m}${t('minutes')[0]} ${s}s` : `${s}s`;
  return <div className={`flex items-center gap-1.5 font-extrabold text-[#38efa4] ${compact ? 'text-sm' : 'text-lg'}`}><Clock className="w-4 h-4" />{label}</div>;
}
