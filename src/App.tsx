import { useEffect } from 'react';
import { AuthProvider, useAuth } from '@/lib/auth';
import { useUI } from '@/lib/ui';
import { AppShell } from '@/components/Layout';
import AuthPage from '@/pages/Auth';
import Home from '@/pages/Home';
import Games from '@/pages/Games';
import Rooms from '@/pages/Rooms';
import GameRoom from '@/pages/GameRoom';
import Profile from '@/pages/Profile';
import Leaderboard from '@/pages/Leaderboard';
import Translation from '@/pages/Translation';
import { Settings } from '@/pages/Translation';
import Admin from '@/pages/Admin';
import { Spinner } from '@/components/Layout';
import type { Lang } from '@/lib/i18n';

function Router() {
  const { profile, loading } = useAuth();
  const { page } = useUI();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Spinner />
      </div>
    );
  }

  if (!profile) {
    return page === 'signup' ? <AuthPage mode="signup" /> : <AuthPage mode="login" />;
  }

  if (profile.is_banned) {
    return (
      <AppShell>
        <div className="max-w-md mx-auto text-center py-20">
          <h1 className="text-3xl font-extrabold text-red-600 mb-3">Compte suspendu</h1>
          <p className="text-slate-600">Votre compte a été suspendu par la modération.</p>
        </div>
      </AppShell>
    );
  }

  const content = (() => {
    switch (page) {
      case 'games': return <Games />;
      case 'rooms': return <Rooms />;
      case 'room': return <GameRoom />;
      case 'profile': return <Profile />;
      case 'leaderboard': return <Leaderboard />;
      case 'translation': return <Translation />;
      case 'settings': return <Settings />;
      case 'admin': return <Admin />;
      default: return <Home />;
    }
  })();

  return <AppShell>{content}</AppShell>;
}

export default function App() {
  const lang = useLangBridge();
  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <AuthProvider>
        <Router />
      </AuthProvider>
    </div>
  );
}

function useLangBridge(): Lang {
  // kept simple: default ltr; AuthProvider handles live direction via document
  useEffect(() => {
    const saved = localStorage.getItem('bp_lang') ?? 'fr';
    document.documentElement.setAttribute('dir', saved === 'ar' ? 'rtl' : 'ltr');
  }, []);
  return (localStorage.getItem('bp_lang') as Lang) ?? 'fr';
}
