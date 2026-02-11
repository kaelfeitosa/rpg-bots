import { useState, useCallback } from 'react';
import { GRID_SIZE, PLAYERS } from '../constants/gameConstants';
import { createUnit, checkCollision, getUnitCells } from '../utils/unitUtils';

const INITIAL_STATE = {
    turnPlayer: 'p1',
    phase: 'INSERTION',
    turnCount: 1,
    winner: null,
    logs: ['Bem-vindo ao Tactical Battle!', 'Turno 1: Jogador 1'],
    units: [
        createUnit('obs_1', 'NEUTRAL', 'OBSTACLE', 5, 0, 'IN_FIELD', { r: Math.floor(GRID_SIZE / 2), c: Math.floor(GRID_SIZE / 2) }),
        createUnit('obs_2', 'NEUTRAL', 'OBSTACLE', 4, 0, 'IN_FIELD', { r: 0, c: GRID_SIZE - 1 }),
        createUnit('obs_3', 'NEUTRAL', 'OBSTACLE', 4, 0, 'IN_FIELD', { r: GRID_SIZE - 1, c: 0 }),
        createUnit('p1_s1', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_s2', 'p1', 'SOLDIER', 3, 1),
        createUnit('p2_s1', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_s2', 'p2', 'SOLDIER', 3, 1),
    ]
};

export const useBattleSystem = () => {
    const [gameState, setGameState] = useState(INITIAL_STATE);
    const [selectedUnitId, setSelectedUnitId] = useState(null);

    const checkWinCondition = (currentUnits) => {
        const p1Exists = currentUnits.some(u => u.owner === 'p1' && u.state !== 'REMOVED');
        const p2Exists = currentUnits.some(u => u.owner === 'p2' && u.state !== 'REMOVED');
        if (!p1Exists) return 'p2';
        if (!p2Exists) return 'p1';
        return null;
    };

    const addLogInternal = (msg, state) => ({
        ...state,
        logs: [`[T${state.turnCount}] ${msg}`, ...state.logs].slice(0, 50)
    });

    const endTurnInternal = (prev) => {
        const nextPlayer = prev.turnPlayer === 'p1' ? 'p2' : 'p1';
        const nextTurnCount = nextPlayer === 'p1' ? prev.turnCount + 1 : prev.turnCount;
        return {
            ...prev,
            turnPlayer: nextPlayer,
            turnCount: nextTurnCount,
            phase: 'INSERTION',
            units: prev.units.map(u => ({ ...u, justInserted: false })),
            logs: [`Vez de ${PLAYERS[nextPlayer].name}`, ...prev.logs].slice(0, 50)
        };
    };

    const executeInsertion = useCallback((unitId, r, c) => {
        setGameState(prev => {
            if (prev.phase !== 'INSERTION') {
                console.warn("[HOOK] Insertion attempted outside INSERTION phase");
                return prev;
            }
            const unit = prev.units.find(u => u.id === unitId);
            if (!unit || unit.owner !== prev.turnPlayer) {
                console.warn("[HOOK] Insertion attempted with invalid unit");
                return prev;
            }
            const shapeCells = getUnitCells(unit, { r, c });
            if (checkCollision(shapeCells, prev.units)) {
                return addLogInternal("Posição inválida!", prev);
            }
            const updatedUnits = prev.units.map(u =>
                u.id === unitId ? { ...u, state: 'IN_FIELD', pos: { r, c }, justInserted: true } : u
            );
            return {
                ...prev,
                units: updatedUnits,
                phase: 'ACTION',
                logs: [`${PLAYERS[prev.turnPlayer].name} inseriu ${unit.type}`, ...prev.logs].slice(0, 50)
            };
        });
    }, []);

    const executeMove = useCallback((unitId, r, c) => {
        setGameState(prev => {
            if (prev.phase !== 'ACTION') {
                console.warn("[HOOK] Move attempted outside ACTION phase");
                return prev;
            }
            const unit = prev.units.find(u => u.id === unitId);
            if (!unit || unit.owner !== prev.turnPlayer) {
                console.warn("[HOOK] Move attempted with invalid unit");
                return prev;
            }
            const shapeCells = getUnitCells(unit, { r, c });
            if (checkCollision(shapeCells, prev.units, unitId)) {
                return addLogInternal("Movimento bloqueado!", prev);
            }
            const updatedUnits = prev.units.map(u => u.id === unitId ? { ...u, pos: { r, c } } : u);
            return endTurnInternal({
                ...prev,
                units: updatedUnits,
                logs: [`${unit.type} moveu para ${r},${c}`, ...prev.logs].slice(0, 50)
            });
        });
    }, []);

    const executeAttack = useCallback((attackerId, targetId) => {
        setGameState(prev => {
            if (prev.phase !== 'ACTION') {
                console.warn("[HOOK] Attack attempted outside ACTION phase");
                return prev;
            }
            const attacker = prev.units.find(u => u.id === attackerId);
            const target = prev.units.find(u => u.id === targetId);
            if (!attacker || !target || attacker.owner !== prev.turnPlayer) {
                console.warn("[HOOK] Attack attempted with invalid units");
                return prev;
            }
            let killed = false;
            const updatedUnits = prev.units.map(u => {
                if (u.id === targetId) {
                    const newHp = u.hp - attacker.atk;
                    if (newHp <= 0) { killed = true; return { ...u, hp: 0, state: 'REMOVED', pos: null }; }
                    return { ...u, hp: newHp };
                }
                return u;
            });
            let msg = `${attacker.type} ataca ${target.type}`;
            if (killed) msg += " -> ELIMINADO!";
            const winner = checkWinCondition(updatedUnits);
            const nextState = {
                ...prev,
                units: updatedUnits,
                winner: winner,
                logs: [`[T${prev.turnCount}] ${msg}`, ...prev.logs].slice(0, 50)
            };
            return winner ? nextState : endTurnInternal(nextState);
        });
    }, []);

    const resetGame = useCallback(() => setGameState(INITIAL_STATE), []);
    const skipInsertion = useCallback(() => setGameState(prev => ({ ...prev, phase: 'ACTION' })), []);
    const endTurn = useCallback(() => setGameState(prev => endTurnInternal(prev)), []);
    const addLog = useCallback((msg) => setGameState(prev => addLogInternal(msg, prev)), []);

    return {
        gameState,
        executeInsertion,
        executeMove,
        executeAttack,
        resetGame,
        skipInsertion,
        endTurn,
        addLog
    };
};
