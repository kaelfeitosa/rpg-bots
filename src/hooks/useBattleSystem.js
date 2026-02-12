import { useState, useCallback, useMemo } from 'react';
import { BattleEngine } from '../logic/BattleEngine';

export const useBattleSystem = () => {
    // We use a dummy state to trigger re-renders when the engine state changes
    const [engine] = useState(() => new BattleEngine());
    const [gameState, setGameState] = useState(engine.getState());
    const [selectedUnitId, setSelectedUnitId] = useState(null);

    // Helper to update React state from Engine state
    const syncState = useCallback(() => {
        setGameState({ ...engine.getState() });
    }, [engine]);

    const executeInsertion = useCallback((unitId, r, c) => {
        engine.executeInsertion(unitId, r, c);
        syncState();
    }, [engine, syncState]);

    const executeMove = useCallback((unitId, r, c) => {
        engine.executeMove(unitId, r, c);
        syncState();
    }, [engine, syncState]);

    const executeAttack = useCallback((attackerId, targetId) => {
        engine.executeAttack(attackerId, targetId);
        syncState();
    }, [engine, syncState]);

    const resetGame = useCallback(() => {
        engine.reset();
        syncState();
    }, [engine, syncState]);

    const skipInsertion = useCallback(() => {
        engine.skipInsertion();
        syncState();
    }, [engine, syncState]);

    const endTurn = useCallback(() => {
        engine.endTurn();
        syncState();
    }, [engine, syncState]);

    const addLog = useCallback((msg) => {
        engine.addLog(msg);
        syncState();
    }, [engine, syncState]);

    const clearBattleEvent = useCallback(() => {
        engine.clearBattleEvent();
        syncState();
    }, [engine, syncState]);

    return {
        gameState,
        executeInsertion,
        executeMove,
        executeAttack,
        resetGame,
        skipInsertion,
        endTurn,
        addLog,
        clearBattleEvent
    };
};
