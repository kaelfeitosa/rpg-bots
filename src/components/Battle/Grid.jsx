import React from 'react';
import { GRID_SIZE } from '../../constants/gameConstants';
import Cell from './Cell';

const Grid = ({ gameState, selectedUnitId, onGridClick }) => {
    return (
        <div className="flex-1 w-full h-full flex items-center justify-center bg-white/40 rounded-2xl shadow-inner border border-slate-200 p-1 relative overflow-hidden">
            {/* Grid Background Decoration */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', size: '20px 20px' }}></div>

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
                        />
                    ))
                )}
            </div>
        </div>
    );
};

export default Grid;
