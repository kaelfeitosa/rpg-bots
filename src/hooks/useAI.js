import { useEffect } from 'react';
import { GRID_SIZE, AI_DELAY_MS } from '../constants/gameConstants';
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
    useEffect(() => {
        if (gameState.winner || gameState.turnPlayer !== 'p2') return;

        const aiTimer = setTimeout(() => {
            const currentPlayer = 'p2';
            const enemyPlayer = 'p1';

            // 1. FASE DE INSERÇÃO (IA ESTRATÉGICA)
            if (gameState.phase === 'INSERTION') {
                const availableUnits = gameState.units.filter(u => u.owner === currentPlayer && u.state === 'AVAILABLE')
                    .sort((a, b) => (b.hp + b.atk) - (a.hp + a.atk));

                const enemyUnits = gameState.units.filter(u => u.owner === enemyPlayer && u.state === 'IN_FIELD');
                let insertionFound = false;

                for (const unit of availableUnits) {
                    let validPositions = [];
                    for (let r = 0; r < GRID_SIZE; r++) {
                        for (let c = 0; c < GRID_SIZE; c++) {
                            const cells = getUnitCells(unit, { r, c });
                            if (!checkCollision(cells, gameState.units)) {
                                let score = 0;
                                if (enemyUnits.length > 0) {
                                    enemyUnits.forEach(e => {
                                        const dist = Math.abs(e.pos.r - r) + Math.abs(e.pos.c - c);
                                        score += (GRID_SIZE * 2) - dist;
                                    });
                                } else {
                                    score = (currentPlayer === 'p2' ? r : (GRID_SIZE - 1 - r));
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
                        insertionFound = true;
                        break;
                    }
                }

                if (!insertionFound) {
                    addLog("IA sem movimentos de inserção possíveis, pulando...");
                    skipInsertion();
                }
            }

            // 2. FASE DE AÇÃO (IA TÁTICA COM MOVIMENTO)
            else if (gameState.phase === 'ACTION') {
                const myUnits = gameState.units.filter(u => u.owner === currentPlayer && u.state === 'IN_FIELD' && !u.justInserted);
                const enemies = gameState.units.filter(u => u.owner === enemyPlayer && u.state === 'IN_FIELD');

                if (myUnits.length === 0) {
                    endTurn();
                    return;
                }

                for (const attacker of myUnits) {
                    const adjacentEnemies = enemies.filter(e => {
                        const attackerCells = getUnitCells(attacker, attacker.pos);
                        const enemyCells = getUnitCells(e, e.pos);
                        return attackerCells.some(ac =>
                            enemyCells.some(ec => Math.abs(ac.r - ec.r) + Math.abs(ac.c - ec.c) === 1)
                        );
                    });

                    if (adjacentEnemies.length > 0) {
                        const killable = adjacentEnemies.find(e => e.hp <= attacker.atk);
                        const target = killable || adjacentEnemies[0];
                        addLog(`IA identificou alvo: ${target.type}`);
                        executeAttack(attacker.id, target.id);
                        return;
                    }
                }

                if (enemies.length > 0) {
                    const mover = myUnits.sort((a, b) => (b.hp + b.atk) - (a.hp + a.atk))[0];
                    const closestEnemy = enemies.sort((a, b) => {
                        const distA = Math.abs(a.pos.r - mover.pos.r) + Math.abs(a.pos.c - mover.pos.c);
                        const distB = Math.abs(b.pos.r - mover.pos.r) + Math.abs(b.pos.c - mover.pos.c);
                        return distA - distB;
                    })[0];

                    const directions = [
                        { r: 1, c: 0 }, { r: -1, c: 0 }, { r: 0, c: 1 }, { r: 0, c: -1 }
                    ];

                    let bestMove = null;
                    let minDist = Math.abs(closestEnemy.pos.r - mover.pos.r) + Math.abs(closestEnemy.pos.c - mover.pos.c);

                    for (const dir of directions) {
                        const newR = mover.pos.r + dir.r;
                        const newC = mover.pos.c + dir.c;

                        if (newR >= 0 && newR < GRID_SIZE && newC >= 0 && newC < GRID_SIZE) {
                            const newCells = getUnitCells(mover, { r: newR, c: newC });
                            if (!checkCollision(newCells, gameState.units, mover.id)) {
                                const dist = Math.abs(closestEnemy.pos.r - newR) + Math.abs(closestEnemy.pos.c - newC);
                                if (dist < minDist) {
                                    minDist = dist;
                                    bestMove = { r: newR, c: newC };
                                }
                            }
                        }
                    }

                    if (bestMove) {
                        addLog(`IA aproximando ${mover.type} do inimigo...`);
                        executeMove(mover.id, bestMove.r, bestMove.c);
                    } else {
                        addLog("IA aguardando oportunidade melhor.");
                        endTurn();
                    }
                } else {
                    endTurn();
                }
            }

        }, AI_DELAY_MS);

        return () => clearTimeout(aiTimer);
    }, [gameState, executeInsertion, skipInsertion, executeMove, executeAttack, endTurn, addLog]);
};
