import React from 'react';
import { Target, Shield, Sword } from 'lucide-react';
import { PLAYERS, ICONS } from '../../constants/gameConstants';
import { getUnitAt } from '../../utils/unitUtils';

const Cell = ({ r, c, gameState, selectedUnitId, onGridClick, onMouseEnter, onMouseLeave }) => {
    const units = gameState.units;
    const unit = getUnitAt(r, c, units);

    let cellClass = `w-full h-full aspect-square flex items-center justify-center relative transition-all duration-300 overflow-hidden cursor-pointer`;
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
                cellClass += ` ring-4 ring-yellow-400 z-20`;
            }
        }

        if (unit.pos.r === r && unit.pos.c === c) {
            const UnitIcon = ICONS[unit.type] || Target;

            content = (
                <div className={`flex flex-col items-center justify-center w-full h-full ${playerCfg?.text || 'text-white'}`}>
                    <div className="relative transform transition-transform">
                        <UnitIcon size={28} strokeWidth={2.5} className="drop-shadow-md" />
                    </div>

                    {unit.owner !== 'NEUTRAL' && (
                        <div className="flex gap-1.5 mt-0.5 bg-black/30 px-1.5 py-0.5 rounded-md backdrop-blur-sm">
                            <div className="flex items-center gap-0.5">
                                <Shield size={10} className="text-emerald-300" />
                                <span className="text-[10px] font-bold leading-none">{unit.hp}</span>
                            </div>
                            <div className="w-px h-2.5 bg-white/30"></div>
                            <div className="flex items-center gap-0.5">
                                <Sword size={10} className="text-amber-300" />
                                <span className="text-[10px] font-bold leading-none">{unit.atk}</span>
                            </div>
                        </div>
                    )}
                    {unit.owner === 'NEUTRAL' && (
                        <span className="text-[10px] font-bold mt-1 bg-black/20 px-1 rounded">{unit.hp}</span>
                    )}
                </div>
            );
        }
    } else {
        cellClass += ` bg-white border border-slate-200 hover:bg-slate-50`;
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
