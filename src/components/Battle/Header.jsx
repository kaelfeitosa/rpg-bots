import React from 'react';
import { User, Cpu } from 'lucide-react';
import { PLAYERS } from '../../constants/gameConstants';

const Header = ({ gameState, onReset }) => {
    return (
        <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm z-20">
            <div className="flex items-center gap-4">
                <h1 className="text-xl font-black text-slate-800 tracking-tighter">TACTICAL BATTLE</h1>
                <div className="h-4 w-px bg-slate-300 hidden md:block"></div>
                <div className="hidden md:flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Status do Turno:</span>
                    <div className={`px-3 py-0.5 rounded-full text-[11px] font-black text-white shadow-sm transition-colors duration-500 ${PLAYERS[gameState.turnPlayer].baseColor}`}>
                        {gameState.winner ? 'Batalha Encerrada' : (gameState.phase === 'INSERTION' ? 'INSERÇÃO' : 'AÇÃO')}
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-6">
                {gameState.winner ? (
                    <div className="flex items-center gap-3 animate-pulse">
                        <span className="font-bold text-amber-600">🏆 {PLAYERS[gameState.winner].name} VENCEU!</span>
                        <button onClick={onReset} className="bg-slate-800 text-white px-3 py-1 rounded text-xs font-bold hover:bg-slate-700 transition-colors">Reiniciar</button>
                    </div>
                ) : (
                    <>
                        <div className="flex flex-col items-end">
                            <span className="text-[9px] font-bold text-slate-400 leading-none">RODADA</span>
                            <span className="text-lg font-black text-slate-700 tabular-nums">{gameState.turnCount}</span>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-[9px] font-bold text-slate-400 leading-none">JOGANDO AGORA</span>
                            <span className="text-sm font-black text-slate-700 flex items-center gap-2">
                                {PLAYERS[gameState.turnPlayer].name}
                                {gameState.turnPlayer === 'p1' ? <User size={16} className="text-indigo-500" /> : <Cpu size={16} className="text-rose-500 animate-pulse" />}
                            </span>
                        </div>
                    </>
                )}
            </div>
        </header>
    );
};

export default Header;
