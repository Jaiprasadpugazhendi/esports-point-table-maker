
import React, { useState, useEffect } from 'react';
import { GameType, TournamentStatus, Tournament, ScoringRules, Team, TournamentAccess } from '../types';
import { DEFAULT_BGMI_SCORING, DEFAULT_FREE_FIRE_SCORING, GAME_OPTIONS } from '../constants';
import { db } from '../utils/database';
import { X, Plus, Trash2, Trophy, Users, LayoutGrid, ClipboardList, Import, ShieldCheck, ShieldAlert, AlertCircle } from 'lucide-react';

interface TournamentFormProps {
  initialData?: Partial<Tournament>;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const TournamentForm: React.FC<TournamentFormProps> = ({ initialData, onSubmit, onCancel }) => {
  const DEFAULT_TEAM_NAME = 'Enter Team Name';
  const [activeTab, setActiveTab] = useState<'general' | 'teams' | 'scoring'>('general');
  const [name, setName] = useState(initialData?.name || '');
  const [game, setGame] = useState<GameType>(initialData?.game || GameType.BGMI);
  const [status, setStatus] = useState<TournamentStatus>(initialData?.status || TournamentStatus.UPCOMING);
  const [accessType, setAccessType] = useState<TournamentAccess>(initialData?.accessType || TournamentAccess.CLOSED);
  const [totalMatches, setTotalMatches] = useState(initialData?.totalMatchesExpected || 5);
  // Fix: Added missing 'game' and 'members' properties to the default Team object
  const [teams, setTeams] = useState<Team[]>(initialData?.teams || [{
    id: '1',
    name: DEFAULT_TEAM_NAME,
    game: initialData?.game || GameType.BGMI,
    captainName: '',
    contactEmail: '',
    members: []
  }]);
  const [scoring, setScoring] = useState<ScoringRules>(initialData?.scoringRules || DEFAULT_BGMI_SCORING);

  const [globalRegistry, setGlobalRegistry] = useState<Team[]>([]);
  const [showRegistryModal, setShowRegistryModal] = useState(false);

  useEffect(() => {
    db.getGlobalTeams().then(setGlobalRegistry);
  }, []);

  const addTeam = () => {
    // Fix: Added missing 'game' and 'members' properties to the new Team object
    setTeams([...teams, {
      id: Math.random().toString(36).substr(2, 9),
      name: DEFAULT_TEAM_NAME,
      game,
      captainName: '',
      contactEmail: '',
      members: []
    }]);
  };

  const removeTeam = (id: string) => {
    setTeams(teams.filter(t => t.id !== id));
  };

  const importTeam = (team: Team) => {
    if (teams.find(t => t.name === team.name)) return;
    const firstDefault = teams.findIndex(t => t.name === DEFAULT_TEAM_NAME);
    if (firstDefault > -1) {
      const newTeams = [...teams];
      newTeams[firstDefault] = { ...team, id: Math.random().toString(36).substr(2, 9) };
      setTeams(newTeams);
    } else {
      setTeams([...teams, { ...team, id: Math.random().toString(36).substr(2, 9) }]);
    }
  };

  const updateTeamField = (id: string, field: keyof Team, value: string) => {
    setTeams(teams.map(t => {
      if (t.id === id) {
        let finalValue = value;
        if (field === 'name' && t.name === DEFAULT_TEAM_NAME && value !== DEFAULT_TEAM_NAME) {
          if (value.includes(DEFAULT_TEAM_NAME)) {
            finalValue = value.replace(DEFAULT_TEAM_NAME, '');
          }
        }
        return { ...t, [field]: finalValue };
      }
      return t;
    }));
  };

  const updatePlacementPoint = (rank: number, points: number) => {
    setScoring({
      ...scoring,
      placementPoints: {
        ...scoring.placementPoints,
        [rank]: points
      }
    });
  };

  const removePlacementPoint = (rank: number) => {
    const newPoints = { ...scoring.placementPoints };
    delete newPoints[rank];
    setScoring({
      ...scoring,
      placementPoints: newPoints
    });
  };

  const addPlacementPoint = () => {
    const existingRanks = Object.keys(scoring.placementPoints).map(Number);
    const nextRank = existingRanks.length > 0 ? Math.max(...existingRanks) + 1 : 1;
    updatePlacementPoint(nextRank, 0);
  };

  const validateEmail = (email: string) => {
    if (!email) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const hasInvalidEmails = teams.some(t => t.contactEmail && !validateEmail(t.contactEmail));
    if (hasInvalidEmails) {
      setActiveTab('teams');
      alert('Please correct the invalid email addresses in the Teams tab.');
      return;
    }

    onSubmit({
      name,
      game,
      status,
      accessType,
      totalMatchesExpected: totalMatches,
      teams: teams.filter(t => t.name.trim() !== '' && t.name !== DEFAULT_TEAM_NAME),
      scoringRules: scoring
    });
  };

  const handleGameChange = (g: GameType) => {
    setGame(g);
    if (g === GameType.BGMI) setScoring(DEFAULT_BGMI_SCORING);
    if (g === GameType.FREE_FIRE) setScoring(DEFAULT_FREE_FIRE_SCORING);
  };

  const TabButton = ({ id, label, icon: Icon }: { id: any, label: string, icon: any }) => (
    <button
      type="button"
      onClick={() => setActiveTab(id)}
      className={`flex-1 flex items-center justify-center space-x-2 py-4 border-b-2 transition-all font-gaming uppercase tracking-wider text-sm ${activeTab === id
        ? 'border-primary text-primary bg-primary/5'
        : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
        }`}
    >
      <Icon size={16} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="max-w-4xl mx-auto bg-slate-900/40 border border-slate-800/60 backdrop-blur-2xl rounded-[2rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)] overflow-hidden animate-in zoom-in-95 duration-300">
      <div className="p-8 pb-0 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-gaming font-bold text-white tracking-tight">
            {initialData ? 'EDIT SCRIM' : 'NEW TOURNAMENT'}
          </h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em] mt-1">Configure your event parameters</p>
        </div>
        <button onClick={onCancel} className="p-3 bg-slate-800/50 hover:bg-slate-800 rounded-2xl text-slate-400 transition-all">
          <X size={20} />
        </button>
      </div>

      <div className="flex border-b border-slate-800/60 mt-8">
        <TabButton id="general" label="General" icon={LayoutGrid} />
        <TabButton id="teams" label="Teams" icon={Users} />
        <TabButton id="scoring" label="Scoring" icon={ClipboardList} />
      </div>

      <form onSubmit={handleSubmit} className="p-8">
        <div className="min-h-[400px]">
          {activeTab === 'general' && (
            <div className="space-y-8 animate-in slide-in-from-left-4 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Event Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Invitational Series 2024"
                    className="w-full bg-slate-950/50 border border-slate-800/80 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/40 focus:border-primary outline-none transition-all text-white placeholder:text-slate-700 font-medium"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Game Platform</label>
                  <select
                    value={game}
                    onChange={(e) => handleGameChange(e.target.value as GameType)}
                    className="w-full bg-slate-950/50 border border-slate-800/80 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/40 outline-none text-white appearance-none cursor-pointer"
                  >
                    {GAME_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Current Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TournamentStatus)}
                    className="w-full bg-slate-950/50 border border-slate-800/80 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/40 outline-none text-white appearance-none cursor-pointer"
                  >
                    {Object.values(TournamentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Access Mode</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setAccessType(TournamentAccess.OPEN)}
                      className={`flex items-center justify-center space-x-2 p-3 rounded-2xl border transition-all ${accessType === TournamentAccess.OPEN
                        ? 'bg-primary/20 border-primary text-primary'
                        : 'bg-slate-950/50 border-slate-800 text-slate-500'
                        }`}
                    >
                      <ShieldCheck size={16} />
                      <span className="font-gaming font-bold text-xs uppercase">Open (Public)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAccessType(TournamentAccess.CLOSED)}
                      className={`flex items-center justify-center space-x-2 p-3 rounded-2xl border transition-all ${accessType === TournamentAccess.CLOSED
                        ? 'bg-primary/20 border-primary text-primary'
                        : 'bg-slate-950/50 border-slate-800 text-slate-500'
                        }`}
                    >
                      <ShieldAlert size={16} />
                      <span className="font-gaming font-bold text-xs uppercase">Closed (Private)</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Total Matches Scheduled</label>
                  <input
                    type="number"
                    min="1"
                    value={totalMatches}
                    onChange={(e) => setTotalMatches(parseInt(e.target.value) || 1)}
                    className="w-full bg-slate-950/50 border border-slate-800/80 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/40 outline-none text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'teams' && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2 text-slate-400">
                  <Users size={18} />
                  <span className="text-sm font-bold uppercase font-gaming">{teams.length} Teams Registered</span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowRegistryModal(true)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center space-x-2 transition-all border border-slate-700"
                  >
                    <Import size={14} />
                    <span>Import</span>
                  </button>
                  <button
                    type="button"
                    onClick={addTeam}
                    className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center space-x-2 transition-all"
                  >
                    <Plus size={14} />
                    <span>Manual Add</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                {teams.map((team, idx) => {
                  const isEmailInvalid = team.contactEmail && !validateEmail(team.contactEmail);
                  return (
                    <div key={team.id} className="group relative bg-slate-950/40 border border-slate-800/80 rounded-[1.5rem] p-5 hover:border-primary/30 transition-all duration-300">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600 font-bold font-gaming group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                          #{idx + 1}
                        </div>
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                          <input
                            type="text"
                            required
                            placeholder="Team Name"
                            value={team.name}
                            onFocus={(e) => { if (team.name === DEFAULT_TEAM_NAME) updateTeamField(team.id, 'name', ''); }}
                            onBlur={(e) => { if (team.name.trim() === '') updateTeamField(team.id, 'name', DEFAULT_TEAM_NAME); }}
                            onChange={(e) => updateTeamField(team.id, 'name', e.target.value)}
                            className={`bg-transparent border-b border-slate-800 py-2 focus:border-primary outline-none text-sm transition-colors ${team.name === DEFAULT_TEAM_NAME ? 'text-slate-600 italic' : 'text-white'}`}
                          />
                          <input
                            type="text"
                            placeholder="Captain Name"
                            value={team.captainName || ''}
                            onChange={(e) => updateTeamField(team.id, 'captainName', e.target.value)}
                            className="bg-transparent border-b border-slate-800 py-2 focus:border-primary outline-none text-white text-sm"
                          />
                          <div className="relative">
                            <input
                              type="email"
                              placeholder="Email Contact"
                              value={team.contactEmail || ''}
                              onChange={(e) => updateTeamField(team.id, 'contactEmail', e.target.value)}
                              className={`bg-transparent border-b py-2 outline-none text-sm transition-all w-full ${isEmailInvalid
                                ? 'border-red-500 text-red-400'
                                : 'border-slate-800 focus:border-primary text-white'
                                }`}
                            />
                            {isEmailInvalid && (
                              <div className="absolute -bottom-5 left-0 flex items-center space-x-1 text-red-500 text-[8px] font-bold uppercase tracking-widest animate-in fade-in slide-in-from-top-1">
                                <AlertCircle size={10} />
                                <span>Invalid Format</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <button type="button" onClick={() => removeTeam(team.id)} className="p-2 text-slate-700 hover:text-red-500 transition-colors self-start"><Trash2 size={18} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'scoring' && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="p-6 bg-slate-950/50 rounded-3xl border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Kills Multiplier</label>
                    </div>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={scoring.pointsPerKill}
                      onChange={(e) => setScoring({ ...scoring, pointsPerKill: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-white focus:border-primary outline-none"
                    />

                    <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                      <span className="text-sm font-bold text-slate-200">Kill-based Tiebreaker</span>
                      <button
                        type="button"
                        onClick={() => setScoring({ ...scoring, tieBreakerByKills: !scoring.tieBreakerByKills })}
                        className={`w-12 h-6 rounded-full transition-all relative ${scoring.tieBreakerByKills ? 'bg-primary' : 'bg-slate-800'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${scoring.tieBreakerByKills ? 'left-7' : 'left-1'}`}></div>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Placement Ranks</label>
                    <button type="button" onClick={addPlacementPoint} className="text-[10px] text-primary font-bold uppercase tracking-widest">+ Add Rank</button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {Object.entries(scoring.placementPoints).sort(([a], [b]) => Number(a) - Number(b)).map(([rank, pts]) => (
                      <div key={rank} className="flex items-center space-x-3 bg-slate-950/40 p-3 rounded-2xl border border-slate-800/80">
                        <div className="w-10 text-center text-xs font-bold text-slate-500">#{rank}</div>
                        <input
                          type="number"
                          value={pts}
                          onChange={(e) => updatePlacementPoint(Number(rank), parseInt(e.target.value) || 0)}
                          className="flex-1 bg-transparent border-none text-white font-bold outline-none"
                        />
                        <button type="button" onClick={() => removePlacementPoint(Number(rank))} className="p-1 text-slate-700 hover:text-red-500"><X size={14} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-12 flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl font-gaming font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-all text-xs"
          >
            Discard
          </button>
          <button
            type="submit"
            className="w-full sm:w-auto flex items-center justify-center space-x-3 px-10 py-4 bg-primary hover:bg-primary-hover text-white rounded-2xl font-gaming font-bold uppercase tracking-widest transition-all shadow-xl shadow-primary-glow active:scale-95 disabled:opacity-50 text-xs"
          >
            <Save size={18} />
            <span>Finalize & Save</span>
          </button>
        </div>
      </form>

      {showRegistryModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#080808]/95 backdrop-blur-xl p-4">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-2xl">
            <div className="p-8 border-b border-zinc-800 flex items-center justify-between">
              <h2 className="text-xl font-gaming font-bold text-white uppercase tracking-widest">Import from Registry</h2>
              <button onClick={() => setShowRegistryModal(false)} className="text-zinc-500 hover:text-white"><X size={20} /></button>
            </div>
            <div className="p-8 max-h-[400px] overflow-y-auto custom-scrollbar space-y-3">
              {globalRegistry.length === 0 ? (
                <p className="text-center text-zinc-600 italic py-10">No squads registered yet.</p>
              ) : (
                globalRegistry.map(regTeam => (
                  <div
                    key={regTeam.id}
                    onClick={() => importTeam(regTeam)}
                    className="flex items-center justify-between p-4 bg-zinc-950/50 rounded-2xl border border-zinc-800 hover:border-primary transition-all cursor-pointer group"
                  >
                    <div>
                      <h4 className="font-gaming font-bold text-white group-hover:text-primary transition-colors">{regTeam.name}</h4>
                      <p className="text-[10px] text-zinc-600 uppercase font-bold">{regTeam.captainName || 'Anonymous'}</p>
                    </div>
                    <Plus size={16} className="text-zinc-600 group-hover:text-primary" />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TournamentForm;
