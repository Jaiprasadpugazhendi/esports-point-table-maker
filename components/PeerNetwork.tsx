
import React from 'react';
import { Globe, Server, Activity, Cpu, ShieldCheck } from 'lucide-react';

const PeerNetwork: React.FC = () => {
  const regions = [
    { name: 'Dubai (Main HQ)', status: 'Online', latency: '12ms', load: '32%', color: 'primary' },
    { name: 'New Delhi (Regional)', status: 'Online', latency: '48ms', load: '64%', color: 'primary' },
    { name: 'Istanbul (Edge)', status: 'Online', latency: '82ms', load: '12%', color: 'emerald-500' },
    { name: 'São Paulo (Edge)', status: 'Standby', latency: '144ms', load: '5%', color: 'slate-500' },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h1 className="text-4xl font-gaming font-bold text-white tracking-tight uppercase">Peer Network Status</h1>
        <div className="flex items-center space-x-3 mt-2">
           <div className="w-8 h-px bg-primary"></div>
           <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em]">Distributed Global Infrastructure</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] flex flex-col items-center text-center">
           <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6 border border-primary/20 animate-pulse">
             <Activity size={32} />
           </div>
           <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Global Health</p>
           <p className="text-3xl font-gaming font-bold text-white">99.99%</p>
        </div>
        <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] flex flex-col items-center text-center">
           <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mb-6 border border-emerald-500/20">
             <Globe size={32} />
           </div>
           <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Active Nodes</p>
           <p className="text-3xl font-gaming font-bold text-white">4 Clusters</p>
        </div>
        <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] flex flex-col items-center text-center">
           <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mb-6 border border-amber-500/20">
             <Cpu size={32} />
           </div>
           <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Compute Capacity</p>
           <p className="text-3xl font-gaming font-bold text-white">1.2 PB</p>
        </div>
        <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] flex flex-col items-center text-center">
           <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mb-6 border border-rose-500/20">
             <ShieldCheck size={32} />
           </div>
           <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Threat Index</p>
           <p className="text-3xl font-gaming font-bold text-white">Minimal</p>
        </div>
      </div>

      <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] overflow-hidden">
        <div className="p-8 border-b border-slate-800 flex items-center justify-between bg-slate-950/20">
           <h3 className="font-gaming font-bold text-white uppercase tracking-widest flex items-center gap-3">
             <Server className="text-primary" size={20} /> Regional Relay Clusters
           </h3>
           <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-ping"></div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Real-time sync</span>
           </div>
        </div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
           {regions.map(region => (
             <div key={region.name} className="flex items-center justify-between p-6 bg-slate-950/40 border border-slate-800/80 rounded-[2rem] hover:border-primary/40 transition-all group">
                <div className="flex items-center gap-5">
                   <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-slate-600 group-hover:text-primary transition-colors border border-slate-800 shadow-inner">
                      <Globe size={24} />
                   </div>
                   <div>
                      <h4 className="font-gaming font-bold text-white uppercase text-lg">{region.name}</h4>
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${region.status === 'Online' ? 'text-emerald-400' : 'text-slate-600'}`}>
                         {region.status}
                      </p>
                   </div>
                </div>
                <div className="flex items-center gap-8">
                   <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-600 uppercase mb-1">Latency</p>
                      <p className="text-sm font-gaming font-bold text-white">{region.latency}</p>
                   </div>
                   <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-600 uppercase mb-1">Load</p>
                      <div className="w-20 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                         <div className="h-full bg-primary rounded-full" style={{ width: region.load }}></div>
                      </div>
                   </div>
                </div>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};

export default PeerNetwork;
