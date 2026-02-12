import React from 'react';
import { User, Cpu, Shield, Sword, Target } from 'lucide-react';
import { PLAYERS, ICONS } from '../../constants/gameConstants';

const UnitBench = ({ owner, gameState, selectedUnitId, onUnitClick, onSkipInsertion, onEndTurn }) => {
    const availableUnits = gameState.units.filter(u => u.owner === owner && u.state === 'AVAILABLE');
    const isCurrentPlayer = gameState.turnPlayer === owner;
    const insertionLimitReached = isCurrentPlayer && gameState.insertionsThisTurn >= 1;

    availableUnits.sort((a, b) => a.type.localeCompare(b.type));

    return (
        <div className={`p-3 rounded-xl border-2 transition-all duration-300 ${isCurrentPlayer && !insertionLimitReached ? PLAYERS[owner].border + ' bg-white shadow-md' : 'border-transparent bg-transparent opacity-40 grayscale-[0.5]'}`}>
            <h3 className="font-bold mb-2 flex items-center gap-2 text-xs uppercase tracking-wide text-gray-700">
                <div className={`w-2 h-2 rounded-full ${PLAYERS[owner].baseColor}`}></div>
                {PLAYERS[owner].name}
                {isCurrentPlayer && (owner === 'p1' ? <User size={14} className="text-indigo-500" /> : <Cpu size={14} className="animate-spin text-rose-500" />)}
                {insertionLimitReached && <span className="ml-auto text-[9px] font-black text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100 uppercase tracking-tighter">Limite Atingido</span>}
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
                            disabled={owner !== 'p1' || insertionLimitReached}
                            title={insertionLimitReached ? "Limite de inserção atingido" : `${u.type} (ATK: ${u.atk}, HP: ${u.hp})`}
                            className={`
                                relative p-4 rounded-3xl border transition-all duration-200 flex flex-col items-center gap-4 min-w-[140px]
                                ${isSelected ? 'ring-4 ring-yellow-400 scale-105 z-10 shadow-2xl bg-yellow-50/50' : 'border-slate-100 bg-white/80 shadow-md'}
                                ${owner === 'p1' && !insertionLimitReached ? 'hover:bg-white hover:border-slate-200 hover:scale-105 cursor-pointer' : 'cursor-default opacity-50 grayscale'}
                            `}
                        >
                            <div
                                className="grid gap-1.5"
                                style={{
                                    gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                                    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`
                                }}
                            >
                                {Array.from({ length: rows }).map((_, r) => (
                                    Array.from({ length: cols }).map((_, c) => {
                                        const isOccupied = u.shape.some(s => s.r === r && s.c === c);

                                        if (!isOccupied) return <div key={`${r}-${c}`} className="w-10 h-10" />;

                                        const hasNeighbor = (nr, nc) => u.shape.some(s => s.r === nr && s.c === nc);

                                        const borderClasses = [
                                            !hasNeighbor(r - 1, c) ? 'border-t-2 border-white/90' : '',
                                            !hasNeighbor(r + 1, c) ? 'border-b-2 border-white/90' : '',
                                            !hasNeighbor(r, c - 1) ? 'border-l-2 border-white/90' : '',
                                            !hasNeighbor(r, c + 1) ? 'border-r-2 border-white/90' : '',
                                        ].join(' ');

                                        const roundedClasses = [
                                            !hasNeighbor(r - 1, c) && !hasNeighbor(r, c - 1) ? 'rounded-tl-xl' : '',
                                            !hasNeighbor(r - 1, c) && !hasNeighbor(r, c + 1) ? 'rounded-tr-xl' : '',
                                            !hasNeighbor(r + 1, c) && !hasNeighbor(r, c - 1) ? 'rounded-bl-xl' : '',
                                            !hasNeighbor(r + 1, c) && !hasNeighbor(r, c + 1) ? 'rounded-br-xl' : '',
                                        ].join(' ');

                                        return (
                                            <div
                                                key={`${r}-${c}`}
                                                className={`
                                                    w-10 h-10 flex items-center justify-center
                                                    ${unitColor} ${borderClasses} ${roundedClasses}
                                                `}
                                            >
                                                {r === 0 && c === 0 && (
                                                    <UnitIcon size={22} className={`${textColor} opacity-90`} />
                                                )}
                                            </div>
                                        );
                                    })
                                ))}
                            </div>

                            <div className="flex gap-4 bg-slate-900 text-white py-2.5 rounded-2xl w-full justify-center border border-slate-700 shadow-xl overflow-hidden self-stretch">
                                <div className="flex items-center gap-1.5 border-r border-slate-600/50 pr-4">
                                    <Sword size={16} className="text-amber-400 drop-shadow-[0_0_8px_rgba(252,211,77,0.4)]" />
                                    <span className="text-base font-black tracking-tighter">{u.atk}</span>
                                </div>
                                <div className="flex items-center gap-1.5 pl-1">
                                    <Shield size={16} className="text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.4)]" />
                                    <span className="text-base font-black tracking-tighter">{u.hp}</span>
                                </div>
                            </div>
                        </button>
                    );
                })}
                {availableUnits.length === 0 && <span className="text-[10px] text-gray-400">Vazio</span>}
            </div>
        </div>
    );
};

export default UnitBench;
