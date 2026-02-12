import React from 'react';
import { Target } from 'lucide-react';

const HUD = ({ gameState, onSkipInsertion, onEndTurn }) => {
    if (gameState.winner) return null;

    return (
        <div className="w-full max-w-[900px] bg-white/90 backdrop-blur-md border-2 border-slate-200 shadow-2xl rounded-3xl px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-6 transform transition-all border-b-8 border-slate-300">
            <div className="flex items-center gap-5 flex-1">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${gameState.turnPlayer === 'p1' ? 'bg-indigo-600 text-white' : 'bg-rose-600 text-white'}`}>
                    <Target size={28} className={gameState.turnPlayer === 'p2' ? 'animate-spin-slow' : ''} />
                </div>
                <div className="text-sm font-medium text-slate-700 leading-relaxed max-w-sm">
                    <span className="font-black text-slate-900 block text-lg uppercase tracking-tight mb-0.5">Comando Tático</span>
                    {gameState.turnPlayer === 'p1'
                        ? (gameState.phase === 'INSERTION' ? 'Escolha uma unidade para entrar no campo de batalha.' : 'Comande suas tropas para derrotar a divisão inimiga.')
                        : 'Processando manobras da Inteligência Artificial...'}
                </div>
            </div>

            {gameState.turnPlayer === 'p1' && (
                <div className="flex items-center gap-4 flex-1 justify-center md:justify-end">
                    {gameState.phase === 'INSERTION' && (
                        <button onClick={onSkipInsertion} className="px-8 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black rounded-2xl border-2 border-slate-300 transition-all active:scale-95 shadow-md">PULAR INSERÇÃO</button>
                    )}
                    <button onClick={onEndTurn} className="px-10 py-4 bg-amber-500 hover:bg-amber-600 text-white text-sm font-black rounded-2xl shadow-[0_8px_0_rgb(180,83,9)] border-b-2 border-amber-400 active:shadow-none active:translate-y-2 transition-all">FINALIZAR TURNO</button>
                </div>
            )}
        </div>
    );
};

export default HUD;
