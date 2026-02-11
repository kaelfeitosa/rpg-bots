import React from 'react';

const CombatLog = ({ logs }) => {
    return (
        <div className="h-[250px] flex flex-col gap-2">
            <div className="flex items-center justify-between px-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Relatório de Combate</span>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            </div>
            <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-3 font-mono text-[10px] text-emerald-400 overflow-y-auto shadow-inner">
                {logs.length === 0 ? (
                    <div className="text-slate-600 italic">Iniciando sistemas táticos...</div>
                ) : (
                    logs.map((log, i) => (
                        <div key={i} className="mb-1 border-b border-slate-800/50 pb-1 last:border-0 opacity-80">
                            <span className="inline-block w-3 opacity-30 tracking-tighter">❯</span> {log}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default CombatLog;
