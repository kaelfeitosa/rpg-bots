import React from 'react';
import { Target, Shield, Sword } from 'lucide-react';
import { PLAYERS, ICONS } from '../../constants/gameConstants';
import { getUnitAt } from '../../utils/unitUtils';

const Cell = ({ r, c, gameState, selectedUnitId, onGridClick, onMouseEnter, onMouseLeave, battleEvent }) => {
    const units = gameState.units;
    const unit = getUnitAt(r, c, units);

    const isAttacker = battleEvent?.type === 'ATTACK' && battleEvent.attackerId === unit?.id;
    const isTarget = battleEvent?.type === 'ATTACK' && battleEvent.targetId === unit?.id;

    let cellClass = `w-full h-full aspect-square flex items-center justify-center relative transition-all duration-300 cursor-pointer`;

    // Animações
    if (isAttacker) cellClass += ` animate-lunge z-50`;
    if (isTarget) cellClass += ` animate-shake animate-flash-red z-40`;

    let content = null;

    if (unit) {
        const playerCfg = PLAYERS[unit.owner];
        if (playerCfg) {
            const unitColor = playerCfg.classColors?.[unit.type] || playerCfg.baseColor;
            cellClass += ` ${unitColor} ${unit.justInserted ? 'opacity-80' : ''} shadow-md z-10`;

            const isNeighborSameUnit = (nr, nc) => {
                const neighbor = getUnitAt(nr, nc, units);
                return neighbor && neighbor.id === unit.id;
            };

            const borderClasses = [
                !isNeighborSameUnit(r - 1, c) ? 'border-t-2 border-white/90' : '',
                !isNeighborSameUnit(r + 1, c) ? 'border-b-2 border-white/90' : '',
                !isNeighborSameUnit(r, c - 1) ? 'border-l-2 border-white/90' : '',
                !isNeighborSameUnit(r, c + 1) ? 'border-r-2 border-white/90' : '',
            ].join(' ');

            cellClass += ` ${borderClasses}`;

            if (selectedUnitId === unit.id) {
                cellClass += ` hl-selection`;
            }
        }

        if (unit.pos.r === r && unit.pos.c === c) {
            const UnitIcon = ICONS[unit.type] || Target;

            // Battle event highlights for units
            if (battleEvent) {
                if (battleEvent.type === 'ATTACK') {
                    if (battleEvent.attackerId === unit.id) cellClass += ` hl-attack-from`;
                    if (battleEvent.targetId === unit.id) cellClass += ` hl-attack-to`;
                } else if (battleEvent.type === 'MOVE') {
                    if (battleEvent.unitId === unit.id) cellClass += ` hl-move-to`;
                }
            }

            content = (
                <div className={`flex flex-col items-center justify-center w-full h-full ${playerCfg?.text || 'text-white'}`}>
                    <div className="relative transform transition-transform">
                        <UnitIcon size={28} strokeWidth={2.5} className="drop-shadow-md" />
                    </div>

                    {unit.owner !== 'NEUTRAL' && (
                        <div className="flex gap-2.5 mt-1 bg-black/50 px-2.5 py-1 rounded-lg backdrop-blur-md shadow-lg border border-white/20">
                            <div className="flex items-center gap-1">
                                <Shield size={14} className="text-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
                                <span className="text-sm font-black leading-none">{unit.hp}</span>
                            </div>
                            <div className="w-px h-4 bg-white/40"></div>
                            <div className="flex items-center gap-1">
                                <Sword size={14} className="text-amber-300 drop-shadow-[0_0_8px_rgba(252,211,77,0.5)]" />
                                <span className="text-sm font-black leading-none">{unit.atk}</span>
                            </div>
                        </div>
                    )}
                    {unit.owner === 'NEUTRAL' && (
                        <span className="text-sm font-black mt-1.5 bg-black/40 px-2 rounded-md border border-white/10">{unit.hp}</span>
                    )}
                </div>
            );
        }
    } else {
        cellClass += ` bg-white border border-slate-200 hover:bg-slate-50`;

        // Highlight move origin (empty cell now)
        if (battleEvent?.type === 'MOVE' && battleEvent.originCells?.some(oc => oc.r === r && oc.c === c)) {
            cellClass += ` hl-move-from`;
        }
    }

    return (
        <div
            className={cellClass}
            onClick={() => onGridClick(r, c)}
            onMouseEnter={() => onMouseEnter && onMouseEnter(r, c)}
            onMouseLeave={() => onMouseLeave && onMouseLeave(r, c)}
        >
            {content}
        </div>
    );
};

export default Cell;
