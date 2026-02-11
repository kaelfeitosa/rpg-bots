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
        // --- CENÁRIO DESTRUTÍVEL ---
        createUnit('obs_1', 'NEUTRAL', 'OBSTACLE', 5, 0, 'IN_FIELD', { r: Math.floor(GRID_SIZE / 2), c: Math.floor(GRID_SIZE / 2) }),
        createUnit('obs_2', 'NEUTRAL', 'OBSTACLE', 4, 0, 'IN_FIELD', { r: 0, c: GRID_SIZE - 1 }),
        createUnit('obs_3', 'NEUTRAL', 'OBSTACLE', 4, 0, 'IN_FIELD', { r: GRID_SIZE - 1, c: 0 }),

        // --- JOGADOR 1 (HUMANO) ---
        createUnit('p1_s1', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_s2', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_s3', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_s4', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_s5', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_s6', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_t1', 'p1', 'TANK', 8, 2),
        createUnit('p1_t2', 'p1', 'TANK', 8, 2),
        createUnit('p1_t3', 'p1', 'TANK', 8, 2),
        createUnit('p1_l1', 'p1', 'LANCER', 5, 2),
        createUnit('p1_l2', 'p1', 'LANCER', 5, 2),
        createUnit('p1_l3', 'p1', 'LANCER', 5, 2),
        createUnit('p1_sc1', 'p1', 'SCOUT', 4, 2),
        createUnit('p1_sc2', 'p1', 'SCOUT', 4, 2),

        // --- JOGADOR 2 (IA) ---
        createUnit('p2_s1', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_s2', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_s3', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_s4', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_s5', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_s6', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_t1', 'p2', 'TANK', 8, 2),
        createUnit('p2_t2', 'p2', 'TANK', 8, 2),
        createUnit('p2_t3', 'p2', 'TANK', 8, 2),
        createUnit('p2_l1', 'p2', 'LANCER', 5, 2),
        createUnit('p2_l2', 'p2', 'LANCER', 5, 2),
        createUnit('p2_l3', 'p2', 'LANCER', 5, 2),
        createUnit('p2_sc1', 'p2', 'SCOUT', 4, 2),
        createUnit('p2_sc2', 'p2', 'SCOUT', 4, 2),
    ]
};

export const useBattleSystem = () => {
    const [gameState, setGameState] = useState(INITIAL_STATE);
    const [selectedUnitId, setSelectedUnitId] = useState(null);

    const addLog = useCallback((msg) => {
        setGameState(prev => ({
            ...prev,
            logs: [`[T${prev.turnCount}] ${msg}`, ...prev.logs].slice(0, 50)
        }));
    }, []);

    const checkWinCondition = useCallback((currentUnits) => {
        const p1Field = currentUnits.some(u => u.owner === 'p1' && u.state === 'IN_FIELD');
        const p1Avail = currentUnits.some(u => u.owner === 'p1' && u.state === 'AVAILABLE');
        const p2Field = currentUnits.some(u => u.owner === 'p2' && u.state === 'IN_FIELD');
        const p2Avail = currentUnits.some(u => u.owner === 'p2' && u.state === 'AVAILABLE');

        if (!p1Field && !p1Avail) return 'p2';
        if (!p2Field && !p2Avail) return 'p1';
        return null;
    }, []);

    const endTurn = useCallback(() => {
        setGameState(prev => {
            const nextPlayer = prev.turnPlayer === 'p1' ? 'p2' : 'p1';
            const nextTurnCount = nextPlayer === 'p1' ? prev.turnCount + 1 : prev.turnCount;
            const updatedUnits = prev.units.map(u => ({ ...u, justInserted: false }));

            return {
                ...prev,
                turnPlayer: nextPlayer,
                turnCount: nextTurnCount,
                phase: 'INSERTION',
                units: updatedUnits,
                logs: [`Vez de ${PLAYERS[nextPlayer].name}`, ...prev.logs].slice(0, 50)
            };
        });
        setSelectedUnitId(null);
    }, []);

    const executeInsertion = useCallback((unitId, r, c) => {
        setGameState(prev => {
            const unit = prev.units.find(u => u.id === unitId);
            const updatedUnits = prev.units.map(u =>
                u.id === unitId
                    ? { ...u, state: 'IN_FIELD', pos: { r, c }, justInserted: true }
                    : u
            );
            return {
                ...prev,
                units: updatedUnits,
                phase: 'ACTION',
                logs: [`${PLAYERS[prev.turnPlayer].name} inseriu ${unit.type}`, ...prev.logs].slice(0, 50)
            };
        });
    }, []);

    const skipInsertion = useCallback(() => {
        setGameState(prev => ({
            ...prev,
            phase: 'ACTION',
            logs: [`${PLAYERS[prev.turnPlayer].name} pulou inserção`, ...prev.logs].slice(0, 50)
        }));
    }, []);

    const executeMove = useCallback((unitId, r, c) => {
        setGameState(prev => {
            const unit = prev.units.find(u => u.id === unitId);
            const updatedUnits = prev.units.map(u =>
                u.id === unitId ? { ...u, pos: { r, c } } : u
            );
            return { ...prev, units: updatedUnits, logs: [`${unit.type} moveu para [${r},${c}]`, ...prev.logs].slice(0, 50) };
        });
        endTurn();
    }, [endTurn]);

    const executeAttack = useCallback((attackerId, targetId) => {
        setGameState(prev => {
            const attacker = prev.units.find(u => u.id === attackerId);
            const target = prev.units.find(u => u.id === targetId);

            let msg = `${attacker.type} ataca ${target.type} (${target.hp} - ${attacker.atk})`;
            let killed = false;

            const updatedUnits = prev.units.map(u => {
                if (u.id === targetId) {
                    const newHp = u.hp - attacker.atk;
                    if (newHp <= 0) {
                        killed = true;
                        return { ...u, hp: 0, state: 'REMOVED', pos: null };
                    }
                    return { ...u, hp: newHp };
                }
                return u;
            });

            if (killed) {
                msg += target.owner === 'NEUTRAL' ? " -> DESTRUÍDO!" : " -> ELIMINADO!";
            }

            const winner = checkWinCondition(updatedUnits);
            if (winner) msg += ` VITÓRIA: ${PLAYERS[winner].name}`;

            return {
                ...prev,
                units: updatedUnits,
                winner: winner,
                logs: [msg, ...prev.logs].slice(0, 50)
            };
        });

        setGameState(currentState => {
            if (!currentState.winner) {
                endTurn();
            }
            return currentState;
        });
    }, [endTurn, checkWinCondition]);

    const resetGame = useCallback(() => {
        setGameState(INITIAL_STATE);
        setSelectedUnitId(null);
    }, []);

    return {
        gameState,
        selectedUnitId,
        setSelectedUnitId,
        executeInsertion,
        skipInsertion,
        executeMove,
        executeAttack,
        endTurn,
        resetGame,
        addLog
    };
};
