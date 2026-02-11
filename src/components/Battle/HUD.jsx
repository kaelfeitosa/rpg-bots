import React from 'react';
import { Target } from 'lucide-react';

const HUD = ({ gameState, onSkipInsertion, onEndTurn }) => {
    if (gameState.winner) return null;

    return (
        <div className="w-full max-w-[700px] bg-white border border-slate-200 shadow-sm rounded-xl px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${gameState.turnPlayer === 'p1' ? 'bg-indigo-100 text-indigo-600' : 'bg-rose-100 text-rose-600'}`}>
                    <Target size={18} />
                </div>
                <div className="text-xs font-medium text-slate-600 leading-tight">
                    <span className="font-bold text-slate-800 block">Instrução:</span>
                    {gameState.turnPlayer === 'p1'
                        ? (gameState.phase === 'INSERTION' ? 'Selecione uma unidade do banco para inserir na grade.' : 'Clique em uma unidade para mover ou atacar inimigos adjacentes.')
                        : 'Aguarde o processamento tático da Inteligência Artificial...'}
                </div>
            </div>
            {gameState.turnPlayer === 'p1' && (
                <div className="flex gap-2">
                    {gameState.phase === 'INSERTION' && (
                        <button onClick={onSkipInsertion} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-bold rounded-lg transition-colors">Pular Inserção</button>
                    )}
                    <button onClick={onEndTurn} className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold rounded-lg shadow-sm transition-colors">Passar Vez</button>
                </div>
            )}
        </div>
    );
};

export default HUD;
