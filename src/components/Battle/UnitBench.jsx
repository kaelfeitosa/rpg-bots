import React from 'react';
import { User, Cpu, Shield, Sword, Target } from 'lucide-react';
import { PLAYERS, ICONS } from '../../constants/gameConstants';

const UnitBench = ({ owner, gameState, selectedUnitId, onUnitClick, onSkipInsertion, onEndTurn }) => {
    const availableUnits = gameState.units.filter(u => u.owner === owner && u.state === 'AVAILABLE');
    const isCurrentPlayer = gameState.turnPlayer === owner;

    availableUnits.sort((a, b) => a.type.localeCompare(b.type));

    return (
        <div className={`p-3 rounded-xl border-2 transition-all duration-300 ${isCurrentPlayer ? PLAYERS[owner].border + ' bg-white shadow-md' : 'border-transparent bg-transparent opacity-40'}`}>
            <h3 className="font-bold mb-2 flex items-center gap-2 text-xs uppercase tracking-wide text-gray-700">
                <div className={`w-2 h-2 rounded-full ${PLAYERS[owner].baseColor}`}></div>
                {PLAYERS[owner].name}
                {isCurrentPlayer && (owner === 'p1' ? <User size={14} className="text-indigo-500" /> : <Cpu size={14} className="animate-spin text-rose-500" />)}
            </h3>
            <div className="flex flex-wrap gap-1">
                {availableUnits.map(u => {
                    const UnitIcon = ICONS[u.type] || Target;
                    const unitColor = PLAYERS[owner].classColors?.[u.type] || 'bg-gray-100';
                    const textColor = PLAYERS[owner].classColors ? 'text-white' : 'text-gray-600';
                    const isSelected = selectedUnitId === u.id;

                    const maxR = Math.max(...u.shape.map(s => s.r));
                    const maxC = Math.max(...u.shape.map(s => s.c));
                    const rows = maxR + 1;
                    const cols = maxC + 1;

                    return (
                        <button
                            key={u.id}
                            onClick={() => onUnitClick(u)}
                            disabled={owner !== 'p1'}
                            title={`${u.type} (HP: ${u.hp}, ATK: ${u.atk})`}
                            className={`
                                relative p-2 rounded-lg border transition-all duration-200 flex flex-col items-center gap-2 min-w-[64px]
                                ${isSelected ? 'ring-2 ring-yellow-400 scale-105 z-10 shadow-lg bg-yellow-50/10' : 'border-slate-100 bg-slate-50/30'}
                                ${owner === 'p1' ? 'hover:bg-white hover:border-slate-200 hover:scale-105 cursor-pointer' : 'cursor-default opacity-80'}
                            `}
                        >
                            <div
                                className="grid gap-0.5"
                                style={{
                                    gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                                    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`
                                }}
                            >
                                {Array.from({ length: rows }).map((_, r) => (
                                    Array.from({ length: cols }).map((_, c) => {
                                        const isOccupied = u.shape.some(s => s.r === r && s.c === c);
                                        return (
                                            <div
                                                key={`${r}-${c}`}
                                                className={`
                                                    w-8 h-8 rounded-md flex items-center justify-center
                                                    ${isOccupied ? unitColor : 'bg-transparent'}
                                                `}
                                            >
                                                {isOccupied && r === 0 && c === 0 && (
                                                    <UnitIcon size={18} className={`${textColor} opacity-90`} />
                                                )}
                                            </div>
                                        );
                                    })
                                ))}
                            </div>

                            <div className="flex gap-2 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-inner w-full justify-center">
                                <div className="flex items-center gap-1 border-r border-slate-600 pr-1.5">
                                    <Shield size={10} className="text-emerald-400" />
                                    <span>{u.hp}</span>
                                </div>
                                <div className="flex items-center gap-1 pl-0.5">
                                    <Sword size={10} className="text-amber-400" />
                                    <span>{u.atk}</span>
                                </div>
                            </div>
                        </button>
                    );
                })}
                {availableUnits.length === 0 && <span className="text-[10px] text-gray-400">Vazio</span>}
            </div>

            {isCurrentPlayer && owner === 'p1' && gameState.phase === 'INSERTION' && (
                <button
                    onClick={onSkipInsertion}
                    className="mt-2 w-full text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 py-1 rounded border border-slate-300"
                >
                    Pular Inserção
                </button>
            )}

            {isCurrentPlayer && owner === 'p1' && gameState.phase === 'ACTION' && (
                <button
                    onClick={onEndTurn}
                    className="mt-2 w-full text-[10px] bg-amber-100 hover:bg-amber-200 text-amber-800 py-1 rounded border border-amber-300 font-bold"
                >
                    Passar Vez (Finalizar)
                </button>
            )}
        </div>
    );
};

export default UnitBench;
