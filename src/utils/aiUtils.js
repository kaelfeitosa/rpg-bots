import { GRID_SIZE } from '../constants/gameConstants';
import { getUnitCells, checkCollision } from './unitUtils';

/**
 * @typedef {Object} Position
 * @property {number} r Row coordinate
 * @property {number} c Column coordinate
 */

/**
 * @typedef {Object} Unit
 * @property {string} id Unique identifier
 * @property {string} type Unit type
 * @property {string} owner Player ID ('p1' or 'p2')
 * @property {string} state Current state ('AVAILABLE', 'IN_FIELD', etc.)
 * @property {Position} pos Grid position
 * @property {number} hp Health points
 * @property {number} atk Attack power
 * @property {boolean} hasActed True if unit already moved/attacked
 * @property {boolean} justInserted True if unit was inserted this turn
 */

/**
 * @typedef {Object} GameState
 * @property {string} turnPlayer Current player ID
 * @property {string} phase Current phase ('INSERTION', 'ACTION')
 * @property {Unit[]} units All game units
 * @property {string|null} winner Winning player ID
 */

/**
 * Scores a potential insertion position based on distance to enemies.
 * @param {Position} pos Position to score
 * @param {Unit[]} units All current units
 * @param {string} enemyPlayer Enemy player ID
 * @returns {number} The calculated score
 */
export const scoreInsertionPosition = (pos, units, enemyPlayer) => {
    const enemies = units.filter(u => u.owner === enemyPlayer && u.state === 'IN_FIELD' && u.hp > 0);
    if (enemies.length === 0) {
        return pos.r; // Default score if no enemies
    }

    return enemies.reduce((acc, enemy) => {
        const dist = Math.abs(enemy.pos.r - pos.r) + Math.abs(enemy.pos.c - pos.c);
        return acc + (GRID_SIZE * 2) - dist;
    }, 0);
};

/**
 * Finds the best valid insertion position for a unit.
 * @param {Unit} unit Unit to be inserted
 * @param {GameState} gameState Current game state
 * @param {string} enemyPlayer Enemy player ID
 * @returns {Position|null} Best position or null if none valid
 */
export const findBestInsertionPosition = (unit, gameState, enemyPlayer) => {
    let bestPos = null;
    let maxScore = -Infinity;

    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            const cells = getUnitCells(unit, { r, c });
            if (!checkCollision(cells, gameState.units)) {
                const score = scoreInsertionPosition({ r, c }, gameState.units, enemyPlayer);
                if (score > maxScore) {
                    maxScore = score;
                    bestPos = { r, c };
                }
            }
        }
    }
    return bestPos;
};

/**
 * Finds an adjacent enemy to attack.
 * @param {Unit} attacker The attacking unit
 * @param {Unit[]} enemies List of enemy units
 * @returns {Unit|null} The target unit or null
 */
export const findAdjacentTarget = (attacker, enemies) => {
    const attackerCells = getUnitCells(attacker, attacker.pos);
    
    const targets = enemies.filter(enemy => {
        const enemyCells = getUnitCells(enemy, enemy.pos);
        return attackerCells.some(ac =>
            enemyCells.some(ec => Math.abs(ac.r - ec.r) + Math.abs(ac.c - ec.c) === 1)
        );
    });

    if (targets.length === 0) return null;

    // Prioritize units we can kill
    const killable = targets.find(e => e.hp <= attacker.atk);
    return killable || targets.sort((a, b) => a.hp - b.hp)[0];
};

/**
 * Calculates the best move for a unit towards the closest enemy.
 * @param {Unit} mover The moving unit
 * @param {Unit[]} enemies List of enemy units
 * @param {Unit[]} allUnits All game units
 * @returns {Position|null} Best adjacent position or null
 */
export const calculateBestMove = (mover, enemies, allUnits) => {
    if (enemies.length === 0) return null;

    const closestEnemy = enemies.map(e => ({
        enemy: e,
        dist: Math.abs(e.pos.r - mover.pos.r) + Math.abs(e.pos.c - mover.pos.c)
    })).sort((a, b) => a.dist - b.dist)[0].enemy;

    const directions = [
        { r: 1, c: 0 }, { r: -1, c: 0 }, { r: 0, c: 1 }, { r: 0, c: -1 }
    ].sort(() => Math.random() - 0.5);

    const currentDist = Math.abs(closestEnemy.pos.r - mover.pos.r) + Math.abs(closestEnemy.pos.c - mover.pos.c);
    let bestMove = null;

    for (const dir of directions) {
        const targetPos = { r: mover.pos.r + dir.r, c: mover.pos.c + dir.c };

        if (targetPos.r >= 0 && targetPos.r < GRID_SIZE && targetPos.c >= 0 && targetPos.c < GRID_SIZE) {
            const newCells = getUnitCells(mover, targetPos);
            if (!checkCollision(newCells, allUnits, mover.id)) {
                const newDist = Math.abs(closestEnemy.pos.r - targetPos.r) + Math.abs(closestEnemy.pos.c - targetPos.c);
                if (newDist < currentDist) {
                    return targetPos; // Move closer
                } else if (!bestMove && newDist === currentDist) {
                    bestMove = targetPos; // Sideways move as fallback
                }
            }
        }
    }
    return bestMove;
};
