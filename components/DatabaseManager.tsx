
import React, { useState } from 'react';
import { db } from '../utils/database';
import { Database, Download, Upload, Trash2, AlertTriangle, ShieldAlert, CheckCircle2, Server, Save } from 'lucide-react';
import { UserRole } from '../types';

interface DatabaseManagerProps {
  role: UserRole;
  userEmail: string;
  onDataUpdate: () => void;
}

const DatabaseManager: React.FC<DatabaseManagerProps> = ({ role, userEmail, onDataUpdate }) => {
  // Initialize with null or default values, then fetch
  const [stats, setStats] = useState({ tournaments: 0, teams: 0, users: 0, logs: 0 });
  const [isExporting, setIsExporting] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  React.useEffect(() => {
    db.getStats().then(setStats);
  }, []);

  const handleExport = async () => {
    setIsExporting(true);
    const data = await db.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scrimhub_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setIsExporting(false);
    db.addLog('DB Export', 'User exported a full database backup', role, userEmail);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      const success = await db.importData(content);
      if (success) {
        setImportStatus('success');
        db.getStats().then(setStats);

        db.addLog('DB Import', 'User restored data from a backup file', role, userEmail);
        onDataUpdate();
        setTimeout(() => setImportStatus('idle'), 3000);
      } else {
        setImportStatus('error');
        setTimeout(() => setImportStatus('idle'), 3000);
      }
    };
    reader.readAsText(file);
  };

  const handleNuke = async () => {
    if (confirm('CRITICAL WARNING: This will permanently delete all tournaments, teams, and users. Are you absolutely sure?')) {
      await db.clearAllData();
      db.addLog('DB Nuke', 'User triggered a complete database wipe', role, userEmail);
      window.location.reload();
    }
  };

  const StatCard = ({ label, value, icon: Icon }: { label: string, value: number, icon: any }) => (
    <div className="bg-slate-950/40 border border-slate-800/80 p-6 rounded-[2rem] flex items-center space-x-5">
      <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-primary border border-slate-800 shadow-inner">
        <Icon size={24} />
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
        <p className="text-2xl font-gaming font-bold text-white leading-none mt-1">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h1 className="text-4xl font-gaming font-bold text-white tracking-tight uppercase">Database Management</h1>
        <div className="flex items-center space-x-3 mt-2">
          <div className="w-8 h-px bg-primary"></div>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em]">Application Storage & Data Persistence</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Tournaments" value={stats.tournaments} icon={Database} />
        <StatCard label="Registered Teams" value={stats.teams} icon={Server} />
        <StatCard label="User Accounts" value={stats.users} icon={Save} />
        <StatCard label="Audit Entries" value={stats.logs} icon={ShieldAlert} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-slate-900/40 border border-slate-800/60 backdrop-blur-md rounded-[2.5rem] p-10 space-y-8 shadow-xl">
          <div>
            <h3 className="text-xl font-gaming font-bold text-white uppercase tracking-widest mb-2">Backups & Restore</h3>
            <p className="text-slate-500 text-sm leading-relaxed">Secure your data by exporting a JSON snapshot or restore previous sessions from a local file.</p>
          </div>

          <div className="space-y-4">
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="w-full flex items-center justify-center space-x-3 bg-slate-800 hover:bg-slate-750 text-white py-4 rounded-2xl font-gaming font-bold uppercase tracking-widest transition-all border border-slate-700"
            >
              <Download size={18} className={isExporting ? 'animate-bounce' : ''} />
              <span>{isExporting ? 'Packaging Data...' : 'Download Full Backup'}</span>
            </button>

            <div className="relative group">
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
              />
              <div className={`w-full flex items-center justify-center space-x-3 py-4 rounded-2xl font-gaming font-bold uppercase tracking-widest transition-all border border-dashed ${importStatus === 'success' ? 'bg-green-500/10 border-green-500 text-green-500' :
                  importStatus === 'error' ? 'bg-red-500/10 border-red-500 text-red-500' :
                    'bg-slate-950/30 border-slate-800 text-slate-500 group-hover:border-primary group-hover:text-primary'
                }`}>
                {importStatus === 'success' ? <CheckCircle2 size={18} /> :
                  importStatus === 'error' ? <ShieldAlert size={18} /> :
                    <Upload size={18} />}
                <span>
                  {importStatus === 'success' ? 'Data Restored!' :
                    importStatus === 'error' ? 'Import Failed' :
                      'Restore from File'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-red-500/5 border border-red-500/20 rounded-[2.5rem] p-10 space-y-8 shadow-xl">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-red-500/10 rounded-2xl text-red-500">
              <AlertTriangle size={24} />
            </div>
            <div>
              <h3 className="text-xl font-gaming font-bold text-red-500 uppercase tracking-widest mb-2">Danger Zone</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Destructive operations that cannot be undone. Please use with extreme caution.</p>
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={handleNuke}
              className="w-full flex items-center justify-center space-x-3 bg-red-600/10 hover:bg-red-600 text-red-600 hover:text-white py-4 rounded-2xl font-gaming font-bold uppercase tracking-widest transition-all border border-red-600/20"
            >
              <Trash2 size={18} />
              <span>Wipe Local Database</span>
            </button>
            <p className="text-[10px] text-center text-slate-600 font-bold uppercase tracking-widest mt-4">This action reloads the application</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DatabaseManager;
