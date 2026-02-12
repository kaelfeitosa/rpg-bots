import { Target, Shield, Sword, Moon, Zap } from 'lucide-react';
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

    const getHighlightColor = () => {
        if (!battleEvent) {
            if (unit && selectedUnitId === unit.id) return 'var(--hl-selection)';
            return null;
        }

        if (battleEvent.type === 'ATTACK') {
            if (unit?.id === battleEvent.attackerId) return 'var(--hl-attack-from)';
            if (unit?.id === battleEvent.targetId) return 'var(--hl-attack-to)';
        } else if (battleEvent.type === 'MOVE') {
            if (unit?.id === battleEvent.unitId) return 'var(--hl-move-to)';
            const isOrigin = battleEvent.originCells?.some(oc => oc.r === r && oc.c === c);
            if (isOrigin) return 'var(--hl-move-from)';
        }
        return null;
    };

    const hlColor = getHighlightColor();

    const isHighlightNeighbor = (nr, nc) => {
        if (!hlColor) return false;
        if (battleEvent?.type === 'MOVE' && hlColor === 'var(--hl-move-from)') {
            return battleEvent.originCells?.some(oc => oc.r === nr && oc.c === nc);
        }
        const neighbor = getUnitAt(nr, nc, units);
        if (!neighbor) return false;

        const targetId = (hlColor === 'var(--hl-selection)') ? unit?.id :
            (hlColor === 'var(--hl-attack-from)') ? battleEvent.attackerId :
                (hlColor === 'var(--hl-attack-to)') ? battleEvent.targetId :
                    (hlColor === 'var(--hl-move-to)') ? battleEvent.unitId : null;

        return neighbor.id === targetId;
    };

    const hlBorderStyles = hlColor ? {
        borderTopWidth: !isHighlightNeighbor(r - 1, c) ? '4px' : '0',
        borderBottomWidth: !isHighlightNeighbor(r + 1, c) ? '4px' : '0',
        borderLeftWidth: !isHighlightNeighbor(r, c - 1) ? '4px' : '0',
        borderRightWidth: !isHighlightNeighbor(r, c + 1) ? '4px' : '0',
        borderColor: hlColor,
        borderStyle: 'solid',
        zIndex: 50
    } : {};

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
        }

        if (unit.pos.r === r && unit.pos.c === c) {
            const UnitIcon = ICONS[unit.type] || Target;

            content = (
                <div className={`flex flex-col items-center justify-center w-full h-full ${playerCfg?.text || 'text-white'}`}>
                    <div className="relative transform transition-transform">
                        <UnitIcon size={28} strokeWidth={2.5} className="drop-shadow-md" />
                    </div>

                    {unit.owner !== 'NEUTRAL' && (
                        <div className="flex gap-2.5 mt-1 bg-black/50 px-2.5 py-1 rounded-lg backdrop-blur-md shadow-lg border border-white/20">
                            <div className="flex items-center gap-1">
                                <Sword size={14} className="text-amber-300 drop-shadow-[0_0_8px_rgba(252,211,77,0.5)]" />
                                <span className="text-sm font-black leading-none">{unit.atk}</span>
                            </div>
                            <div className="w-px h-4 bg-white/40"></div>
                            <div className="flex items-center gap-1">
                                <Shield size={14} className="text-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
                                <span className="text-sm font-black leading-none">{unit.hp}</span>
                            </div>
                        </div>
                    )}
                    {unit.owner === 'NEUTRAL' && (
                        <span className="text-sm font-black mt-1.5 bg-black/40 px-2 rounded-md border border-white/10">{unit.hp}</span>
                    )}

                    {unit.owner === gameState.turnPlayer && !unit.hasActed && !unit.justInserted && (
                        <div className="absolute top-1 left-1 bg-amber-500 text-white p-1 rounded-full shadow-lg border border-white/30 animate-pulse z-20">
                            <Zap size={12} fill="currentColor" />
                        </div>
                    )}

                    {unit.justInserted && (
                        <div className="absolute top-1 right-1 bg-indigo-600/90 text-white p-1 rounded-full shadow-lg border border-white/30 animate-pulse">
                            <Moon size={12} strokeWidth={3} />
                        </div>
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
            style={hlBorderStyles}
            onClick={() => onGridClick(r, c)}
            onMouseEnter={() => onMouseEnter && onMouseEnter(r, c)}
            onMouseLeave={() => onMouseLeave && onMouseLeave(r, c)}
        >
            {content}
        </div>
    );
};

export default Cell;
