import React, { useMemo } from 'react';
import { GRID_SIZE } from '../../constants/gameConstants';
import { getUnitAt } from '../../utils/unitUtils';
import Cell from './Cell';

const AttackArrow = ({ fromPos, toPos }) => {
    // Coordenadas em porcentagem baseadas na grade
    const cellSize = 100 / GRID_SIZE;
    const startX = (fromPos.c + 0.5) * cellSize;
    const startY = (fromPos.r + 0.5) * cellSize;
    const endX = (toPos.c + 0.5) * cellSize;
    const endY = (toPos.r + 0.5) * cellSize;

    return (
        <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
        >
            <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#f59e0b" />
                </marker>
            </defs>
            <line
                x1={startX} y1={startY}
                x2={endX} y2={endY}
                stroke="#f59e0b"
                strokeWidth="2"
                strokeDasharray="4 2"
                markerEnd="url(#arrowhead)"
                className="animate-pulse"
            />
            <circle cx={startX} cy={startY} r="1.5" fill="#f59e0b" />
        </svg>
    );
};

const Grid = ({ gameState, selectedUnitId, onGridClick, onCellHover, hoveredCell }) => {
    const selectedUnit = useMemo(() =>
        gameState.units.find(u => u.id === selectedUnitId),
        [gameState.units, selectedUnitId]
    );

    const showArrow = useMemo(() => {
        if (!selectedUnit || !selectedUnit.pos || !hoveredCell || gameState.phase !== 'ACTION') return false;

        const targetUnit = getUnitAt(hoveredCell.r, hoveredCell.c, gameState.units);
        // Mostrar seta apenas se for alvo (não-aliado) e não estiver selecionado
        return targetUnit && targetUnit.owner !== selectedUnit.owner;
    }, [selectedUnit, hoveredCell, gameState.units, gameState.phase]);

    return (
        <div className="flex-1 w-full h-full flex items-center justify-center bg-white/40 rounded-2xl shadow-inner border border-slate-200 p-1 relative overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

            <div
                className="relative z-10 grid gap-0 bg-white shadow-2xl rounded-sm border-2 border-white shrink-0"
                style={{
                    gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
                    aspectRatio: '1/1',
                    width: 'min(100%, 100vh - 200px)',
                    height: 'auto',
                    maxWidth: '100%',
                    maxHeight: '100%',
                }}
            >
                {Array.from({ length: GRID_SIZE }).map((_, r) =>
                    Array.from({ length: GRID_SIZE }).map((_, c) => (
                        <Cell
                            key={`${r}-${c}`}
                            r={r}
                            c={c}
                            gameState={gameState}
                            selectedUnitId={selectedUnitId}
                            onGridClick={onGridClick}
                            onMouseEnter={(r, c) => onCellHover && onCellHover({ r, c })}
                            onMouseLeave={() => onCellHover && onCellHover(null)}
                        />
                    ))
                )}

                {showArrow && (
                    <AttackArrow fromPos={selectedUnit.pos} toPos={hoveredCell} />
                )}
            </div>
        </div>
    );
};

export default Grid;
