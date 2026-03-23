import { useCallback } from 'react';
import {
    findBestInsertionPosition,
    findAdjacentTarget,
    calculateBestMove
} from '../utils/aiUtils';

/** @typedef {import('../utils/aiUtils').GameState} GameState */

const CURRENT_PLAYER = 'p2';
const ENEMY_PLAYER = 'p1';

export const useAI = ({
    gameState,
    executeInsertion,
    skipInsertion,
    executeMove,
    executeAttack,
    endTurn,
    addLog
}) => {
    /**
     * Handles the AI insertion phase logic.
     * @returns {boolean} True if an action was taken, false otherwise.
     */
    const handleInsertion = useCallback(() => {
        const availableUnits = gameState.units
            .filter(u => u.owner === CURRENT_PLAYER && u.state === 'AVAILABLE')
            .sort((a, b) => (b.hp + b.atk) - (a.hp + a.atk));

        if (availableUnits.length > 0) {
            for (const unit of availableUnits) {
                const targetPos = findBestInsertionPosition(unit, gameState, ENEMY_PLAYER);
                if (targetPos) {
                    addLog(`IA posicionando ${unit.type}...`);
                    executeInsertion(unit.id, targetPos.r, targetPos.c);
                    return true;
                }
            }
        }
        
        skipInsertion();
        return true;
    }, [gameState.units, addLog, executeInsertion, skipInsertion]);

    /**
     * Handles the AI action phase logic.
     * @returns {boolean} True if an action was taken, false otherwise.
     */
    const handleAction = useCallback(() => {
        const myUnits = gameState.units.filter(u => u.owner === CURRENT_PLAYER && u.state === 'IN_FIELD' && u.hp > 0);
        const enemies = gameState.units.filter(u => u.owner === ENEMY_PLAYER && u.state === 'IN_FIELD' && u.hp > 0);

        // 1. ATACAR
        const attackers = myUnits.filter(u => !u.hasActed && !u.justInserted);
        for (const unit of attackers) {
            const target = findAdjacentTarget(unit, enemies);
            if (target) {
                addLog(`IA agressiva identificou alvo: ${target.type}`);
                executeAttack(unit.id, target.id);
                return true;
            }
        }

        // 2. MOVER
        const movers = myUnits.filter(u => !u.hasActed).sort((a, b) => (b.hp + b.atk) - (a.hp + a.atk));
        for (const unit of movers) {
            const bestMove = calculateBestMove(unit, enemies, gameState.units);
            if (bestMove) {
                addLog(`IA caçando inimigo: ${unit.type} avançando...`);
                executeMove(unit.id, bestMove.r, bestMove.c);
                return true;
            }
        }

        // 3. ENCERRAR
        addLog("IA encerrou operações táticas por este turno.");
        endTurn();
        return true;
    }, [gameState.units, addLog, executeAttack, executeMove, endTurn]);

    /**
     * Main reasoning loop for the AI.
     */
    const processAI = useCallback(() => {
        if (gameState.winner || gameState.turnPlayer !== CURRENT_PLAYER) return;

        if (gameState.phase === 'INSERTION') {
            handleInsertion();
        } else if (gameState.phase === 'ACTION') {
            handleAction();
        }
    }, [gameState.winner, gameState.turnPlayer, gameState.phase, handleInsertion, handleAction]);

    return { processAI };
};
