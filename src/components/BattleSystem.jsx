import React, { useState, useEffect } from 'react';
import { useBattleSystem } from '../hooks/useBattleSystem';
import { useAI } from '../hooks/useAI';
import Header from './Battle/Header';
import Grid from './Battle/Grid';
import UnitBench from './Battle/UnitBench';
import HUD from './Battle/HUD';
import CombatLog from './Battle/CombatLog';

export default function BattleSystem() {
    const {
        gameState,
        executeInsertion,
        executeMove,
        executeAttack,
        resetGame,
        skipInsertion,
        endTurn,
        addLog,
        clearBattleEvent
    } = useBattleSystem();

    const [selectedUnitId, setSelectedUnitId] = useState(null);
    const [hoveredCell, setHoveredCell] = useState(null);

    // Efeito para limpar animações de combate
    useEffect(() => {
        if (gameState.battleEvent) {
            const timer = setTimeout(() => {
                clearBattleEvent();
            }, 1600); // Sincronizado com animação de 1.5s
            return () => clearTimeout(timer);
        }
    }, [gameState.battleEvent, clearBattleEvent]);

    // AI Logic integration
    const { processAI } = useAI({
        gameState,
        executeInsertion,
        executeMove,
        executeAttack,
        skipInsertion,
        endTurn,
        addLog
    });

    useEffect(() => {
        if (gameState.turnPlayer === 'p2' && !gameState.winner) {
            const timer = setTimeout(() => processAI(), 1000);
            return () => clearTimeout(timer);
        }
    }, [gameState.turnPlayer, gameState.winner, processAI]);

    const handleBankClick = (unit) => {
        if (gameState.turnPlayer !== 'p1' || gameState.phase !== 'INSERTION') return;
        setSelectedUnitId(selectedUnitId === unit.id ? null : unit.id);
    };

    const handleGridClick = (r, c) => {
        if (gameState.turnPlayer !== 'p1' || gameState.battleEvent) return;

        if (gameState.phase === 'INSERTION' && selectedUnitId) {
            executeInsertion(selectedUnitId, r, c);
            setSelectedUnitId(null);
        } else if (gameState.phase === 'ACTION') {
            const unitAtCoord = gameState.units.find(u => u.pos &&
                u.shape.some(s => u.pos.r + s.r === r && u.pos.c + s.c === c)
            );

            if (unitAtCoord) {
                if (unitAtCoord.owner === 'p1') {
                    // Select own unit
                    setSelectedUnitId(selectedUnitId === unitAtCoord.id ? null : unitAtCoord.id);
                } else if (selectedUnitId) {
                    // Try to attack enemy with selected unit
                    executeAttack(selectedUnitId, unitAtCoord.id);
                    setSelectedUnitId(null);
                }
            } else if (selectedUnitId) {
                // Try to move to empty cell
                executeMove(selectedUnitId, r, c);
                setSelectedUnitId(null);
            }
        }
    };

    return (
        <div className="flex flex-col h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden select-none">
            <Header gameState={gameState} onReset={resetGame} />

            <div className="flex-1 flex flex-col md:flex-row p-10 gap-12 overflow-hidden bg-slate-100/50">
                {/* LEFT Column: P1 Bench */}
                <aside className="w-full md:w-[500px] flex flex-col gap-6 shrink-0">
                    <div className="bg-indigo-600 border-2 border-indigo-700 rounded-3xl p-5 text-center shadow-xl transform -rotate-1">
                        <p className="text-sm text-indigo-50 font-black uppercase tracking-[0.2em]">Hangar Aliado</p>
                    </div>
                    <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                        <UnitBench
                            owner="p1"
                            gameState={gameState}
                            selectedUnitId={selectedUnitId}
                            onUnitClick={handleBankClick}
                            onSkipInsertion={skipInsertion}
                            onEndTurn={endTurn}
                        />
                    </div>
                </aside>

                {/* CENTER: Battle Grid */}
                <main className="flex-1 flex flex-col items-center justify-between gap-8 min-w-0 py-2">
                    <div className="flex-1 flex items-center justify-center w-full">
                        <Grid
                            gameState={gameState}
                            selectedUnitId={selectedUnitId}
                            onGridClick={handleGridClick}
                            onCellHover={setHoveredCell}
                            hoveredCell={hoveredCell}
                        />
                    </div>
                    <div className="w-full flex justify-center pb-4">
                        <HUD gameState={gameState} onSkipInsertion={skipInsertion} onEndTurn={endTurn} />
                    </div>
                </main>

                {/* RIGHT Column: IA Bench + Logs */}
                <aside className="w-full md:w-[500px] flex flex-col gap-6 min-w-0">
                    <div className="flex-1 flex flex-col gap-6 overflow-hidden">
                        <div className="bg-rose-600 border-2 border-rose-700 rounded-3xl p-5 text-center shadow-xl transform rotate-1">
                            <p className="text-sm text-rose-50 font-black uppercase tracking-[0.2em]">Divisão Tática Inimiga</p>
                        </div>
                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                            <UnitBench owner="p2" gameState={gameState} selectedUnitId={null} onUnitClick={() => { }} />
                        </div>
                    </div>
                    <CombatLog logs={gameState.logs} />
                </aside>
            </div>
        </div>
    );
}
