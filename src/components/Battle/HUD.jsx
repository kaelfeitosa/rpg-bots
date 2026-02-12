import React from 'react';
import { Target } from 'lucide-react';

const HUD = ({ gameState, onSkipInsertion, onEndTurn }) => {
    if (gameState.winner) return null;

    return (
        <div className="w-full max-w-[800px] bg-white/90 backdrop-blur-md border-2 border-slate-200 shadow-2xl rounded-3xl px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 transform transition-all border-b-8 border-slate-300">
            <div className="flex items-center gap-4 flex-1">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg shrink-0 ${gameState.turnPlayer === 'p1' ? 'bg-indigo-600 text-white' : 'bg-rose-600 text-white'}`}>
                    <Target size={24} className={gameState.turnPlayer === 'p2' ? 'animate-spin-slow' : ''} />
                </div>
                <div className="text-xs font-medium text-slate-700 leading-tight max-w-sm">
                    <span className="font-black text-slate-900 block text-base uppercase tracking-tight mb-0.5">Comando Tático</span>
                    {gameState.turnPlayer === 'p1'
                        ? 'Você pode realizar múltiplas ações! Cada unidade move/ataca uma vez. Uma inserção por turno permitida.'
                        : 'Processando manobras da Inteligência Artificial...'}
                </div>
            </div>

            {gameState.turnPlayer === 'p1' && (
                <div className="flex items-center gap-3 shrink-0 justify-center md:justify-end">
                    <button onClick={onEndTurn} className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black rounded-xl shadow-[0_4px_0_rgb(180,83,9)] border-b-2 border-amber-400 active:shadow-none active:translate-y-1 transition-all shrink-0 whitespace-nowrap uppercase tracking-tighter">Finalizar Turno</button>
                </div>
            )}
        </div>
    );
};

export default HUD;
