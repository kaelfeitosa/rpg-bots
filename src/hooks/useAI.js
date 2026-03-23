import { useCallback } from 'react';
import { GRID_SIZE } from '../constants/gameConstants';
import { getUnitCells, checkCollision } from '../utils/unitUtils';

export const useAI = ({
    gameState,
    executeInsertion,
    skipInsertion,
    executeMove,
    executeAttack,
    endTurn,
    addLog
}) => {
    const processAI = useCallback(() => {
        if (gameState.winner || gameState.turnPlayer !== 'p2') return;

        const currentPlayer = 'p2';
        const enemyPlayer = 'p1';

        // 1. PHASE: INSERTION
        if (gameState.phase === 'INSERTION') {
            const availableUnits = gameState.units.filter(u => u.owner === currentPlayer && u.state === 'AVAILABLE')
                .sort((a, b) => (b.hp + b.atk) - (a.hp + a.atk));

            if (availableUnits.length > 0) {
                for (const unit of availableUnits) {
                    let validPositions = [];
                    for (let r = 0; r < GRID_SIZE; r++) {
                        for (let c = 0; c < GRID_SIZE; c++) {
                            const cells = getUnitCells(unit, { r, c });
                            if (!checkCollision(cells, gameState.units)) {
                                let score = 0;
                                const enemies = gameState.units.filter(u => u.owner === enemyPlayer && u.state === 'IN_FIELD' && u.hp > 0);
                                if (enemies.length > 0) {
                                    enemies.forEach(e => {
                                        const dist = Math.abs(e.pos.r - r) + Math.abs(e.pos.c - c);
                                        score += (GRID_SIZE * 2) - dist;
                                    });
                                } else {
                                    score = r;
                                }
                                validPositions.push({ r, c, score });
                            }
                        }
                    }

                    if (validPositions.length > 0) {
                        validPositions.sort((a, b) => b.score - a.score);
                        const targetPos = validPositions[0];
                        addLog(`IA posicionando ${unit.type}...`);
                        executeInsertion(unit.id, targetPos.r, targetPos.c);
                        return;
                    }
                }
            }
            // If we reach here, no insertion was possible or planned
            skipInsertion();
            return;
        }

        // 2. PHASE: ACTION
        if (gameState.phase === 'ACTION') {
            const myUnits = gameState.units.filter(u => u.owner === currentPlayer && u.state === 'IN_FIELD' && u.hp > 0);
            const enemies = gameState.units.filter(u => u.owner === enemyPlayer && u.state === 'IN_FIELD' && u.hp > 0);

            // TENTA ATACAR
            const attackers = myUnits.filter(u => !u.hasActed && !u.justInserted);
            for (const attacker of attackers) {
                const adjacentEnemies = enemies.filter(e => {
                    const attackerCells = getUnitCells(attacker, attacker.pos);
                    const enemyCells = getUnitCells(e, e.pos);
                    return attackerCells.some(ac =>
                        enemyCells.some(ec => Math.abs(ac.r - ec.r) + Math.abs(ac.c - ec.c) === 1)
                    );
                });

                if (adjacentEnemies.length > 0) {
                    const killable = adjacentEnemies.find(e => e.hp <= attacker.atk);
                    const target = killable || adjacentEnemies.sort((a, b) => a.hp - b.hp)[0];
                    addLog(`IA agressiva identificou alvo: ${target.type}`);
                    executeAttack(attacker.id, target.id);
                    return;
                }
            }

            // TENTA MOVER
            const movers = myUnits.filter(u => !u.hasActed).sort((a, b) => (b.hp + b.atk) - (a.hp + a.atk));
            for (const mover of movers) {
                if (enemies.length === 0) break;

                const closestEnemy = enemies.sort((a, b) => {
                    const distA = Math.abs(a.pos.r - mover.pos.r) + Math.abs(a.pos.c - mover.pos.c);
                    const distB = Math.abs(b.pos.r - mover.pos.r) + Math.abs(b.pos.c - mover.pos.c);
                    return distA - distB;
                })[0];

                const directions = [
                    { r: 1, c: 0 }, { r: -1, c: 0 }, { r: 0, c: 1 }, { r: 0, c: -1 }
                ].sort(() => Math.random() - 0.5);

                let bestMove = null;
                const currentDist = Math.abs(closestEnemy.pos.r - mover.pos.r) + Math.abs(closestEnemy.pos.c - mover.pos.c);

                for (const dir of directions) {
                    const newR = mover.pos.r + dir.r;
                    const newC = mover.pos.c + dir.c;

                    if (newR >= 0 && newR < GRID_SIZE && newC >= 0 && newC < GRID_SIZE) {
                        const newCells = getUnitCells(mover, { r: newR, c: newC });
                        if (!checkCollision(newCells, gameState.units, mover.id)) {
                            const newDist = Math.abs(closestEnemy.pos.r - newR) + Math.abs(closestEnemy.pos.c - newC);
                            if (newDist < currentDist) {
                                bestMove = { r: newR, c: newC };
                                break;
                            } else if (!bestMove && newDist === currentDist) {
                                bestMove = { r: newR, c: newC };
                            }
                        }
                    }
                }

                if (bestMove) {
                    addLog(`IA caçando inimigo: ${mover.type} avançando...`);
                    executeMove(mover.id, bestMove.r, bestMove.c);
                    return;
                }
            }

            // Fim de operações
            addLog("IA encerrou operações táticas por este turno.");
            endTurn();
        }
    }, [gameState, executeInsertion, skipInsertion, executeMove, executeAttack, endTurn, addLog]);

    return { processAI };
};
