
import React from 'react';
import { UserRole, ThemeColor, AppView } from '../types';
import { Shield, Users, Trophy, LogOut, Menu, X, LayoutDashboard, Palette, UserCog, Group, ShieldCheck, User as UserIcon, Database, Network } from 'lucide-react';
import { THEME_PRESETS } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  role: UserRole;
  userEmail: string;
  onLogout: () => void;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  currentTheme: ThemeColor;
  onThemeChange: (theme: ThemeColor) => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, role, userEmail, onLogout, activeView, setActiveView, currentTheme, onThemeChange 
}) => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const NavItem = ({ id, icon: Icon, label }: { id: AppView, icon: any, label: string }) => (
    <button
      onClick={() => { setActiveView(id); setIsMenuOpen(false); }}
      className={`group flex items-center space-x-3 w-full px-4 py-3 rounded-xl transition-all duration-200 ${
        activeView === id 
          ? 'bg-primary/10 text-primary border border-primary/20 nav-active' 
          : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-white border border-transparent'
      }`}
    >
      <Icon size={18} className={activeView === id ? 'text-primary' : 'group-hover:text-white'} />
      <span className="font-semibold text-xs tracking-wider uppercase font-gaming">{label}</span>
      {activeView === id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--color-primary-glow)]"></div>}
    </button>
  );

  return (
    <div className="min-h-screen flex bg-[#080808] text-zinc-200">
      <aside className="hidden lg:flex flex-col w-72 bg-zinc-900/40 border-r border-zinc-800/50 backdrop-blur-xl p-8 sticky top-0 h-screen">
        <div className="flex items-center space-x-3 mb-12 px-2">
            <div className="bg-gradient-to-br from-primary to-primary-hover p-2.5 rounded-xl shadow-lg shadow-primary/20">
              <Trophy className="text-white" size={24} />
            </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-gaming font-bold tracking-tighter text-white leading-none">LIDOMA HUB</h1>
            <span className="text-[10px] text-primary font-bold tracking-[0.2em] uppercase">Enterprise</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto custom-scrollbar pr-2">
          <div className="px-4 mb-4">
            <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest">Global Navigation</span>
          </div>
          <NavItem id="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem id="teams" icon={Group} label="Squad Registry" />
          
          {(role === UserRole.CREATOR || role === UserRole.SUPER_ADMIN) && (
            <>
              <div className="px-4 mt-8 mb-4">
                <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest">Event Ops</span>
              </div>
              <NavItem id="create" icon={Users} label="New Scrim" />
              <NavItem id="database" icon={Database} label="Asset Mgmt" />
            </>
          )}

          {role === UserRole.SUPER_ADMIN && (
            <>
              <div className="px-4 mt-8 mb-4">
                <span className="text-[9px] font-bold text-rose-500 uppercase tracking-widest">System Master</span>
              </div>
              <NavItem id="superadmin" icon={Shield} label="Control Center" />
              <NavItem id="network" icon={Network} label="Peer Network" />
            </>
          )}

          <div className="px-4 mt-12 mb-4">
            <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest">Interface</span>
          </div>
          <div className="px-4 py-3 bg-zinc-900/50 rounded-2xl border border-zinc-800/50">
             <div className="grid grid-cols-3 gap-3">
               {(Object.keys(THEME_PRESETS) as ThemeColor[]).map((t) => (
                 <div 
                   key={t}
                   onClick={() => onThemeChange(t)}
                   className={`theme-dot ${currentTheme === t ? 'active' : ''}`}
                   style={{ backgroundColor: THEME_PRESETS[t].primary }}
                   title={t}
                 />
               ))}
             </div>
          </div>
        </nav>

        <div className="pt-8 border-t border-zinc-800/50 mt-6">
          <div className="px-4 mb-6">
             <p className="text-[10px] text-zinc-500 font-bold truncate mb-1">{userEmail}</p>
             <p className="text-[9px] text-primary font-bold uppercase tracking-widest">{role}</p>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center space-x-3 w-full px-4 py-3 rounded-xl bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 transition-all text-red-500 font-gaming font-bold uppercase text-xs"
          >
            <LogOut size={16} />
            <span>Terminate Session</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen custom-scrollbar">
        <header className="h-20 border-b border-zinc-800/50 bg-[#080808]/80 backdrop-blur-xl flex items-center justify-between px-6 lg:px-12 sticky top-0 z-40">
          <div className="flex items-center space-x-4 lg:hidden">
            <button className="p-2 text-zinc-400" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              <Menu size={24} />
            </button>
            <span className="font-gaming font-bold text-white tracking-tighter">LIDOMA HUB</span>
          </div>
          
          <div className="hidden lg:flex items-center space-x-6">
             <div className="flex items-center space-x-3 bg-zinc-900/60 px-4 py-2 rounded-full border border-zinc-800">
                <div className={`w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]`}></div>
                <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest">System Nominal</span>
             </div>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary border border-primary/20">
                <UserIcon size={18} />
             </div>
          </div>
        </header>

        <div className="flex-1 p-6 lg:p-12 max-w-[1400px] mx-auto w-full">
          {children}
        </div>
      </main>

      {isMenuOpen && (
        <div className="fixed inset-0 z-[100] bg-[#080808]/95 lg:hidden animate-in fade-in duration-300" onClick={() => setIsMenuOpen(false)}>
          <div className="w-72 h-full bg-zinc-900 shadow-2xl p-8 flex flex-col border-r border-zinc-800" onClick={e => e.stopPropagation()}>
             <div className="flex items-center justify-between mb-12">
                <h1 className="font-gaming font-bold text-white text-xl">LIDOMA HUB</h1>
                <button onClick={() => setIsMenuOpen(false)} className="text-zinc-500"><X size={24} /></button>
             </div>
             <nav className="flex-1 space-y-2">
                <NavItem id="dashboard" icon={LayoutDashboard} label="Dashboard" />
                <NavItem id="teams" icon={Group} label="Squads" />
                {role !== UserRole.PLAYER && (
                   <>
                      <NavItem id="create" icon={Users} label="New Scrim" />
                   </>
                )}
                {role === UserRole.SUPER_ADMIN && (
                   <NavItem id="superadmin" icon={Shield} label="Control" />
                )}
             </nav>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
