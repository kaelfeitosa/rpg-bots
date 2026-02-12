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
        if (gameState.turnPlayer !== 'p1') return;
        // Allow selection from bank only if turn limit not reached
        if (gameState.insertionsThisTurn >= 1 && unit.state === 'AVAILABLE') {
            addLog("Apenas uma inserção permitida por turno!");
            return;
        }
        setSelectedUnitId(selectedUnitId === unit.id ? null : unit.id);
    };

    const handleGridClick = (r, c) => {
        if (gameState.turnPlayer !== 'p1' || gameState.battleEvent || gameState.winner) return;

        const unitAtCoord = gameState.units.find(u => u.pos && u.state === 'IN_FIELD' &&
            u.shape.some(s => u.pos.r + s.r === r && u.pos.c + s.c === c)
        );

        if (unitAtCoord) {
            if (unitAtCoord.owner === 'p1') {
                // Select own unit
                setSelectedUnitId(selectedUnitId === unitAtCoord.id ? null : unitAtCoord.id);
            } else if (selectedUnitId) {
                // Try to attack enemy with selected unit (if it's in field)
                const selectedUnit = gameState.units.find(u => u.id === selectedUnitId);
                if (selectedUnit?.state === 'IN_FIELD') {
                    executeAttack(selectedUnitId, unitAtCoord.id);
                    setSelectedUnitId(null);
                }
            }
        } else if (selectedUnitId) {
            const selectedUnit = gameState.units.find(u => u.id === selectedUnitId);
            if (selectedUnit?.state === 'AVAILABLE') {
                // Try to insert
                executeInsertion(selectedUnitId, r, c);
                setSelectedUnitId(null);
            } else if (selectedUnit?.state === 'IN_FIELD') {
                // Try to move
                executeMove(selectedUnitId, r, c);
                setSelectedUnitId(null);
            }
        }
    };

    return (
        <div className="flex flex-col h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden select-none">
            <Header gameState={gameState} onReset={resetGame} />

            <div className="flex-1 flex flex-col md:flex-row p-6 lg:p-10 gap-6 lg:gap-12 overflow-hidden bg-slate-100/50">
                {/* LEFT Column: P1 Bench */}
                <aside className="w-full md:w-[340px] flex flex-col gap-6 shrink-0">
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
                <main className="flex-1 flex flex-col items-center justify-between gap-4 min-w-0 py-2 overflow-hidden">
                    <div className="flex-1 flex items-center justify-center w-full min-h-0">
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
                <aside className="w-full md:w-[340px] flex flex-col gap-6 min-w-0">
                    <div className="flex-1 flex flex-col gap-6 overflow-hidden">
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
