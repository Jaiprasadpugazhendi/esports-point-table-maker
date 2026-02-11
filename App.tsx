
import React, { useState, useEffect, useMemo } from 'react';
import { Tournament, UserRole, MatchScore, TournamentStatus, Match, ThemeColor, AuthState, User, TournamentAccess, Team, AppView, GameType } from './types';
import { INITIAL_TOURNAMENTS, THEME_PRESETS } from './constants';
import { db } from './utils/database';
import Layout from './components/Layout';
import TournamentForm from './components/TournamentForm';
import MatchEntryForm from './components/MatchEntryForm';
import LeaderboardTable from './components/LeaderboardTable';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import TeamManagement from './components/TeamManagement';
import SuperAdmin from './components/SuperAdmin';
import DatabaseManager from './components/DatabaseManager';
import PeerNetwork from './components/PeerNetwork';
import { Plus, Trophy, CheckCircle2, Trash2, Edit2, PlayCircle, BarChart3, ChevronRight, Clock, Settings, Copy, UserCheck, Shield, Users, UserPlus, X, Globe, MapPin } from 'lucide-react';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>(() => db.getSession());
  const [isRegistering, setIsRegistering] = useState(false);
  const [theme, setTheme] = useState<ThemeColor>(() => {
    // Defaulting to luxury for the premium experience
    return (localStorage.getItem('lh-theme') as ThemeColor) || 'luxury';
  });

  const [tournaments, setTournaments] = useState<Tournament[]>([]); // Start empty
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [showMatchForm, setShowMatchForm] = useState(false);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [joiningTournament, setJoiningTournament] = useState<Tournament | null>(null);

  useEffect(() => {
    const preset = THEME_PRESETS[theme];
    const root = document.documentElement;
    root.style.setProperty('--color-primary', preset.primary);
    root.style.setProperty('--color-primary-hover', preset.hover);
    root.style.setProperty('--color-primary-glow', preset.glow);
    localStorage.setItem('lh-theme', theme);
  }, [theme]);

  // Load tournaments on mount
  useEffect(() => {
    db.getTournaments().then(saved => {
      if (saved.length > 0) {
        setTournaments(saved);
      } else {
        // If no data, populate with initial
        const initial = INITIAL_TOURNAMENTS.map(t => ({
          ...t,
          accessType: TournamentAccess.CLOSED,
          creatorId: 'system',
          region: 'Global',
          prizePool: '$1,000',
          year: 2024
        }) as Tournament);
        setTournaments(initial);
      }
    });
  }, []);

  useEffect(() => {
    if (tournaments.length > 0) {
      db.saveTournaments(tournaments); // Sync to backend
    }
  }, [tournaments]);

  useEffect(() => {
    db.saveSession(auth);
  }, [auth]);

  const handleLogin = (user: User) => {
    setAuth({ user, isAuthenticated: true });
    db.addLog('Login', `User established connection`, user.role, user.email);
  };

  const handleLogout = () => {
    if (auth.user) db.addLog('Logout', `User terminated connection`, auth.user.role, auth.user.email);
    setAuth({ user: null, isAuthenticated: false });
    db.clearSession();
    setActiveView('dashboard');
  };

  const handleCreateTournament = (data: any) => {
    const newTournament: Tournament = {
      ...data,
      id: `t-${Date.now()}`,
      matches: [],
      createdAt: Date.now(),
      creatorId: auth.user!.id
    };
    setTournaments([newTournament, ...tournaments]);
    db.addLog('Create Scrim', `New event initialized: ${newTournament.name}`, auth.user!.role, auth.user!.email);
    setActiveView('dashboard');
  };

  const handleJoinTournament = (teamData: Team) => {
    if (!joiningTournament) return;
    const teamToAdd = {
      ...teamData,
      id: `join-${Date.now()}`,
    };
    const updatedTourney = {
      ...joiningTournament,
      teams: [...joiningTournament.teams, teamToAdd]
    };
    setTournaments(tournaments.map(t => t.id === updatedTourney.id ? updatedTourney : t));
    db.addLog('Join Event', `Registration confirmed for ${teamData.name} in ${joiningTournament.name}`, auth.user!.role, auth.user!.email);
    setJoiningTournament(null);
  };

  const handleMatchSubmit = (scores: MatchScore[]) => {
    if (!selectedTournament) return;
    let updatedTournament: Tournament;
    if (editingMatch) {
      const updatedMatches = selectedTournament.matches.map(m => m.id === editingMatch.id ? { ...m, scores } : m);
      updatedTournament = { ...selectedTournament, matches: updatedMatches };
    } else {
      const newMatch = { id: `m-${Date.now()}`, matchNumber: selectedTournament.matches.length + 1, scores };
      updatedTournament = { ...selectedTournament, matches: [...selectedTournament.matches, newMatch] };
    }
    setTournaments(tournaments.map(t => t.id === updatedTournament.id ? updatedTournament : t));
    setSelectedTournament(updatedTournament);
    setEditingMatch(null);
    setShowMatchForm(false);
  };

  if (!auth.isAuthenticated) {
    if (isRegistering) {
      return <RegisterPage onSuccess={() => setIsRegistering(false)} onBack={() => setIsRegistering(false)} />;
    }
    return <LoginPage onLogin={handleLogin} onNavigateToRegister={() => setIsRegistering(true)} />;
  }

  const StatusBadge = ({ status, access }: { status: TournamentStatus | string, access?: TournamentAccess }) => (
    <div className="flex items-center gap-2">
      <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-[9px] font-bold uppercase border ${status === TournamentStatus.ONGOING ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
        }`}>
        {status === TournamentStatus.ONGOING && <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>}
        <span>{status}</span>
      </div>
    </div>
  );

  return (
    <Layout
      role={auth.user!.role}
      userEmail={auth.user!.email}
      onLogout={handleLogout}
      activeView={activeView}
      setActiveView={setActiveView as any}
      currentTheme={theme}
      onThemeChange={setTheme}
    >
      {activeView === 'dashboard' && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl font-gaming font-bold text-white tracking-tight uppercase">Event Dashboard</h1>
              <div className="flex items-center space-x-3 mt-2">
                <div className="w-8 h-px bg-primary"></div>
                <p className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em]">Platform Operational Overview</p>
              </div>
            </div>
            <button
              onClick={() => setActiveView('create')}
              className="w-full md:w-auto flex items-center justify-center space-x-3 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-2xl font-gaming font-bold uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-95"
            >
              <Plus size={20} />
              <span>Initialize Scrim</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {tournaments.map((tournament) => (
              <div key={tournament.id} className="group relative bg-zinc-900/40 border border-zinc-800/60 backdrop-blur-md rounded-[2.5rem] overflow-hidden hover:border-primary transition-all duration-500 shadow-xl">
                <div className="p-8">
                  <div className="flex justify-between items-start mb-6">
                    <StatusBadge status={tournament.status} />
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest bg-zinc-800/50 px-3 py-1.5 rounded-xl border border-zinc-700/50">
                      {tournament.year}
                    </span>
                  </div>

                  <h3 className="text-2xl font-gaming font-bold text-white mb-4 group-hover:text-primary transition-all uppercase tracking-tight line-clamp-1">
                    {tournament.name}
                  </h3>

                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-zinc-950/40 p-3 rounded-2xl border border-zinc-800/50">
                      <p className="text-[8px] text-zinc-600 font-bold uppercase mb-1">Prize Pool</p>
                      <p className="text-xs font-gaming font-bold text-emerald-400">{tournament.prizePool || 'N/A'}</p>
                    </div>
                    <div className="bg-zinc-950/40 p-3 rounded-2xl border border-zinc-800/50">
                      <p className="text-[8px] text-zinc-600 font-bold uppercase mb-1">Region</p>
                      <p className="text-xs font-gaming font-bold text-primary">{tournament.region || 'Global'}</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <button
                      onClick={() => { setSelectedTournament(tournament); setActiveView('detail'); }}
                      className="w-full py-4 bg-primary/10 hover:bg-primary text-primary hover:text-white border border-primary/20 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all"
                    >
                      View Leaderboard
                    </button>
                    {auth.user!.role === UserRole.PLAYER && tournament.accessType === TournamentAccess.OPEN && (
                      <button
                        onClick={() => setJoiningTournament(tournament)}
                        className="w-full py-4 bg-zinc-800/50 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all"
                      >
                        <UserPlus size={14} /> Join Event
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeView === 'teams' && <TeamManagement role={auth.user!.role} userId={auth.user!.id} />}
      {activeView === 'superadmin' && auth.user!.role === UserRole.SUPER_ADMIN && <SuperAdmin />}
      {activeView === 'database' && auth.user!.role !== UserRole.PLAYER && (
        <DatabaseManager
          role={auth.user!.role}
          userEmail={auth.user!.email}
          onDataUpdate={() => setTournaments(db.getTournaments())}
        />
      )}
      {activeView === 'network' && <PeerNetwork />}

      {activeView === 'create' && <TournamentForm onSubmit={handleCreateTournament} onCancel={() => setActiveView('dashboard')} />}

      {activeView === 'detail' && selectedTournament && (
        <div className="space-y-10 animate-in slide-in-from-bottom-8 duration-700">
          <div className="flex items-center gap-4">
            <button onClick={() => setActiveView('dashboard')} className="p-3 bg-zinc-800/40 rounded-xl hover:bg-primary hover:text-white transition-all">
              <ChevronRight size={20} className="rotate-180" />
            </button>
            <h2 className="text-4xl font-gaming font-bold text-white uppercase">{selectedTournament.name}</h2>
          </div>
          <LeaderboardTable tournament={selectedTournament} role={auth.user!.role} />
        </div>
      )}

      {joiningTournament && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#080808]/95 backdrop-blur-xl p-4">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-[2.5rem] p-10 space-y-8 animate-in zoom-in-95">
            <div>
              <h3 className="text-2xl font-gaming font-bold text-white uppercase mb-2">Registration Confirmation</h3>
              <p className="text-zinc-500 text-sm">You are attempting to register your squad for <b>{joiningTournament.name}</b>.</p>
            </div>
            <div className="p-6 bg-zinc-950/50 rounded-3xl border border-zinc-800 flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/20 text-primary rounded-2xl flex items-center justify-center">
                <Shield size={24} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-zinc-500 uppercase">Verification ID</p>
                <p className="text-sm font-gaming font-bold text-white">{auth.user!.profile.uid}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setJoiningTournament(null)} className="flex-1 py-4 text-zinc-500 font-bold uppercase tracking-widest text-xs">Discard</button>
              <button
                onClick={() => handleJoinTournament({ id: 'mock', name: 'My Squad', members: [], game: joiningTournament.game })}
                className="flex-1 py-4 bg-primary text-white rounded-2xl font-gaming font-bold uppercase tracking-widest"
              >Confirm Entry</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
