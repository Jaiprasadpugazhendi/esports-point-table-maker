
import React, { useRef, useState, useMemo } from 'react';
import { Tournament, UserRole, LeaderboardEntry } from '../types';
import { calculateLeaderboard } from '../utils/calculations';
import {
  Download,
  FileText,
  ImageIcon,
  FileSpreadsheet,
  Info,
  ChevronDown,
  ChevronUp,
  User,
  Mail,
  Database,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Share2,
  TableProperties,
  Medal,
  Award,
  FileDown
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface LeaderboardTableProps {
  tournament: Tournament;
  role: UserRole;
}

type SortConfig = {
  key: keyof LeaderboardEntry | null;
  direction: 'asc' | 'desc';
};

const LeaderboardTable: React.FC<LeaderboardTableProps> = ({ tournament, role }) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'desc' });
  const [expandedTeamId, setExpandedTeamId] = useState<string | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  const baseLeaderboard = useMemo(() => calculateLeaderboard(tournament), [tournament]);

  const sortedLeaderboard = useMemo(() => {
    let sortableItems = [...baseLeaderboard];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key!];
        const bValue = b[sortConfig.key!];

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortConfig.direction === 'asc'
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortConfig.direction === 'asc'
            ? aValue - bValue
            : bValue - aValue;
        }

        return 0;
      });
    }
    return sortableItems;
  }, [baseLeaderboard, sortConfig]);

  const requestSort = (key: keyof LeaderboardEntry) => {
    let direction: 'asc' | 'desc' = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: keyof LeaderboardEntry) => {
    if (sortConfig.key !== key) return <ArrowUpDown size={12} className="opacity-20" />;
    return sortConfig.direction === 'asc'
      ? <ArrowUp size={12} className="text-primary" />
      : <ArrowDown size={12} className="text-primary" />;
  };

  const escapeCSV = (val: any) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const exportCSV = () => {
    const headers = ['Rank', 'Team', 'Matches', 'Kills', 'Placement Points', 'Kill Points', 'Total Points'];
    const rows = sortedLeaderboard.map(e => [
      e.rank, e.teamName, e.matchesPlayed, e.totalKills, e.placementPoints, e.killPoints, e.totalPoints
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(escapeCSV).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tournament.name.replace(/\s+/g, '_')}_leaderboard.csv`;
    a.click();
  };

  const exportMatchesCSV = () => {
    const headers = ['Match Number', 'Team Name', 'Rank', 'Kills'];
    const rows: (string | number)[][] = [];

    tournament.matches.forEach(match => {
      match.scores.forEach(score => {
        const team = tournament.teams.find(t => t.id === score.teamId);
        rows.push([
          match.matchNumber,
          team?.name || 'Unknown Team',
          score.rank,
          score.kills
        ]);
      });
    });

    const csvContent = [headers, ...rows].map(row => row.map(escapeCSV).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tournament.name.replace(/\s+/g, '_')}_match_data.csv`;
    a.click();
  };

  const exportImage = async () => {
    if (!tableRef.current) return;
    const canvas = await html2canvas(tableRef.current, {
      backgroundColor: '#0b1120',
      scale: 2,
    });
    const link = document.createElement('a');
    link.download = `${tournament.name}_leaderboard.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const exportPDF = async () => {
    if (!tableRef.current) return;
    const canvas = await html2canvas(tableRef.current, { backgroundColor: '#0b1120' });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${tournament.name}_leaderboard.pdf`);
  };

  const toggleExpand = (teamId: string) => {
    setExpandedTeamId(expandedTeamId === teamId ? null : teamId);
  };

  const HeaderCell = ({ label, sortKey, align = 'left' }: { label: string, sortKey: keyof LeaderboardEntry, align?: 'left' | 'center' }) => (
    <th
      className={`p-5 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-800/40 transition-colors group ${align === 'center' ? 'text-center' : 'text-left'}`}
      onClick={() => requestSort(sortKey)}
    >
      <div className={`flex items-center space-x-1 ${align === 'center' ? 'justify-center' : 'justify-start'}`}>
        <span>{label}</span>
        <span className="opacity-0 group-hover:opacity-100 transition-opacity">
          {getSortIcon(sortKey)}
        </span>
      </div>
    </th>
  );

  const RankBadge = ({ rank }: { rank: number }) => {
    if (rank === 1) return (
      <div className="relative group">
        <div className="absolute inset-0 bg-yellow-400 blur-md opacity-20 group-hover:opacity-40 transition-opacity"></div>
        <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-300 to-yellow-600 flex items-center justify-center shadow-lg border border-yellow-200/20">
          <Medal className="text-white" size={20} strokeWidth={2.5} />
        </div>
      </div>
    );
    if (rank === 2) return (
      <div className="relative">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-200 to-slate-400 flex items-center justify-center shadow-lg border border-slate-100/20">
          <Award className="text-slate-800" size={20} strokeWidth={2.5} />
        </div>
      </div>
    );
    if (rank === 3) return (
      <div className="relative">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center shadow-lg border border-amber-500/20">
          <Award className="text-amber-100" size={20} strokeWidth={2.5} />
        </div>
      </div>
    );
    return (
      <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/50 flex items-center justify-center text-slate-400 font-gaming font-bold">
        {rank}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-700">
      {role !== UserRole.PLAYER && (
        <div className="flex flex-wrap items-center gap-3 bg-slate-900/40 p-3 rounded-[1.5rem] border border-slate-800/60 backdrop-blur-md">
          <div className="flex items-center space-x-2 mr-3 pl-2 border-r border-slate-800 pr-4">
            <Share2 size={16} className="text-primary" />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reports</span>
          </div>

          <button
            onClick={exportCSV}
            className="flex items-center space-x-2 px-5 py-2.5 bg-slate-800/80 hover:bg-slate-800 text-slate-300 rounded-xl text-[10px] font-bold border border-slate-700/50 transition-all uppercase tracking-widest"
          >
            <FileSpreadsheet size={14} className="text-green-500" />
            <span>Leaderboard CSV</span>
          </button>

          <button
            onClick={exportMatchesCSV}
            className="flex items-center space-x-2 px-5 py-2.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl text-[10px] font-bold border border-primary/20 transition-all uppercase tracking-widest"
          >
            <FileDown size={14} />
            <span>Export Match Data</span>
          </button>

          <div className="flex-1"></div>

          <button
            onClick={exportImage}
            className="flex items-center space-x-2 px-5 py-2.5 bg-slate-800/80 hover:bg-slate-800 text-slate-300 rounded-xl text-[10px] font-bold border border-slate-700/50 transition-all uppercase tracking-widest"
          >
            <ImageIcon size={14} className="text-primary" />
            <span>PNG</span>
          </button>

          <button
            onClick={exportPDF}
            className="flex items-center space-x-2 px-5 py-2.5 bg-slate-800/80 hover:bg-slate-800 text-slate-300 rounded-xl text-[10px] font-bold border border-slate-700/50 transition-all uppercase tracking-widest"
          >
            <FileText size={14} className="text-red-400" />
            <span>PDF</span>
          </button>
        </div>
      )}

      <div ref={tableRef} className="overflow-hidden rounded-[2.5rem] border border-slate-800/80 bg-slate-900/40 backdrop-blur-3xl shadow-2xl p-2">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-y-2">
            <thead>
              <tr>
                <HeaderCell label="Rank" sortKey="rank" />
                <HeaderCell label="Squad / Organization" sortKey="teamName" />
                <HeaderCell label="MP" sortKey="matchesPlayed" align="center" />
                <HeaderCell label="Kills" sortKey="totalKills" align="center" />
                <HeaderCell label="Place" sortKey="placementPoints" align="center" />
                <HeaderCell label="Kill" sortKey="killPoints" align="center" />
                <th
                  className="p-5 text-[10px] font-bold text-primary uppercase tracking-[0.2em] text-center cursor-pointer hover:bg-primary/10 transition-colors group rounded-r-2xl"
                  onClick={() => requestSort('totalPoints')}
                >
                  <div className="flex items-center justify-center space-x-2">
                    <span>Total Pts</span>
                    {getSortIcon('totalPoints')}
                  </div>
                </th>
                <th className="p-5"></th>
              </tr>
            </thead>
            <tbody>
              {sortedLeaderboard.map((entry) => {
                const teamDetails = tournament.teams.find(t => t.id === entry.teamId);
                const isExpanded = expandedTeamId === entry.teamId;

                return (
                  <React.Fragment key={entry.teamId}>
                    <tr
                      className={`group transition-all duration-300 cursor-pointer ${isExpanded ? 'bg-primary/5' : 'hover:bg-slate-950/40'}`}
                      onClick={() => toggleExpand(entry.teamId)}
                    >
                      <td className="p-4 pl-6 rounded-l-3xl">
                        <RankBadge rank={entry.rank} />
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="font-gaming font-bold text-lg text-white group-hover:text-primary transition-colors uppercase tracking-tight">{entry.teamName}</span>
                          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Active Squad</span>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <span className="text-sm font-bold text-slate-400 bg-slate-800/50 px-3 py-1.5 rounded-xl border border-slate-700/50">{entry.matchesPlayed}</span>
                      </td>
                      <td className="p-4 text-center">
                        <span className="text-sm font-bold text-white group-hover:text-primary">{entry.totalKills}</span>
                      </td>
                      <td className="p-4 text-center">
                        <span className="text-sm text-slate-500">{entry.placementPoints}</span>
                      </td>
                      <td className="p-4 text-center">
                        <span className="text-sm text-slate-500">{entry.killPoints}</span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="inline-block px-5 py-2 rounded-2xl bg-primary/10 border border-primary/20 group-hover:bg-primary/20 transition-all">
                          <span className="text-2xl font-gaming font-bold text-primary">{entry.totalPoints}</span>
                        </div>
                      </td>
                      <td className="p-4 text-right rounded-r-3xl">
                        {(teamDetails?.captainName || teamDetails?.contactEmail) ? (
                          <div className={`p-2 rounded-xl transition-all ${isExpanded ? 'bg-primary text-white' : 'text-slate-600 hover:text-slate-400'}`}>
                            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                          </div>
                        ) : null}
                      </td>
                    </tr>
                    {isExpanded && (teamDetails?.captainName || teamDetails?.contactEmail) && (
                      <tr className="animate-in slide-in-from-top-4 duration-300">
                        <td colSpan={8} className="p-0">
                          <div className="m-2 bg-slate-950/80 rounded-[2rem] border border-slate-800/80 p-8 flex flex-col md:flex-row gap-12">
                            {teamDetails.captainName && (
                              <div className="flex items-center space-x-5">
                                <div className="p-4 bg-primary/10 rounded-2xl text-primary shadow-inner">
                                  <User size={24} />
                                </div>
                                <div>
                                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Squad Captain</p>
                                  <p className="text-lg font-gaming font-bold text-white uppercase tracking-wider">{teamDetails.captainName}</p>
                                </div>
                              </div>
                            )}
                            {teamDetails.contactEmail && (
                              <div className="flex items-center space-x-5">
                                <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-400 shadow-inner">
                                  <Mail size={24} />
                                </div>
                                <div>
                                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Inquiry / Contact</p>
                                  <p className="text-sm font-medium text-slate-300 italic">{teamDetails.contactEmail}</p>
                                </div>
                              </div>
                            )}
                            <div className="md:ml-auto flex items-center">
                              <div className="flex flex-col items-end">
                                <span className="text-[10px] font-bold text-slate-600 uppercase mb-1">Win Probability</span>
                                <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden">
                                  <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(100, entry.totalPoints * 1.5)}%` }}></div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardTable;
