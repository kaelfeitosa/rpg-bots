import { GRID_SIZE, PLAYERS } from '../constants/gameConstants';
import { createUnit, checkCollision, getUnitCells } from '../utils/unitUtils';

export class BattleEngine {
    constructor(initialState = null) {
        this.gameState = initialState || this.getInitialState();
    }

    getInitialState() {
        return {
            turnPlayer: 'p1',
            phase: 'INSERTION',
            turnCount: 1,
            winner: null,
            battleEvent: null,
            insertionsThisTurn: 0,
            logs: ['Bem-vindo ao Tactical Battle!', 'Turno 1: Jogador 1'],
            units: [
                createUnit('obs_1', 'NEUTRAL', 'OBSTACLE', 5, 0, 'IN_FIELD', { r: Math.floor(GRID_SIZE / 2), c: Math.floor(GRID_SIZE / 2) }),
                createUnit('obs_2', 'NEUTRAL', 'OBSTACLE', 4, 0, 'IN_FIELD', { r: 0, c: GRID_SIZE - 1 }),
                createUnit('obs_3', 'NEUTRAL', 'OBSTACLE', 4, 0, 'IN_FIELD', { r: GRID_SIZE - 1, c: 0 }),

                // Jogador 1 (9 Unidades)
                createUnit('p1_s1', 'p1', 'SOLDIER', 3, 1),
                createUnit('p1_s2', 'p1', 'SOLDIER', 3, 1),
                createUnit('p1_s3', 'p1', 'SOLDIER', 3, 1),
                createUnit('p1_t1', 'p1', 'TANK', 6, 2),
                createUnit('p1_t2', 'p1', 'TANK', 6, 2),
                createUnit('p1_l1', 'p1', 'LANCER', 4, 3),
                createUnit('p1_l2', 'p1', 'LANCER', 4, 3),
                createUnit('p1_c1', 'p1', 'SCOUT', 2, 1),
                createUnit('p1_c2', 'p1', 'SCOUT', 2, 1),

                // Jogador 2 (9 Unidades)
                createUnit('p2_s1', 'p2', 'SOLDIER', 3, 1),
                createUnit('p2_s2', 'p2', 'SOLDIER', 3, 1),
                createUnit('p2_s3', 'p2', 'SOLDIER', 3, 1),
                createUnit('p2_t1', 'p2', 'TANK', 6, 2),
                createUnit('p2_t2', 'p2', 'TANK', 6, 2),
                createUnit('p2_l1', 'p2', 'LANCER', 4, 3),
                createUnit('p2_l2', 'p2', 'LANCER', 4, 3),
                createUnit('p2_c1', 'p2', 'SCOUT', 2, 1),
                createUnit('p2_c2', 'p2', 'SCOUT', 2, 1),
            ]
        };
    }

    getState() {
        return this.gameState;
    }

    setState(newState) {
        this.gameState = { ...this.gameState, ...newState };
        return this.gameState;
    }

    checkWinCondition(currentUnits) {
        const p1Exists = currentUnits.some(u => u.owner === 'p1' && u.state === 'IN_FIELD' && u.hp > 0);
        const p2Exists = currentUnits.some(u => u.owner === 'p2' && u.state === 'IN_FIELD' && u.hp > 0);
        if (!p1Exists) return 'p2';
        if (!p2Exists) return 'p1';
        return null;
    }

    addLog(msg) {
        this.gameState = {
            ...this.gameState,
            logs: [`[T${this.gameState.turnCount}] ${msg}`, ...this.gameState.logs].slice(0, 50)
        };
        return this.gameState;
    }

    endTurn() {
        const nextPlayer = this.gameState.turnPlayer === 'p1' ? 'p2' : 'p1';
        
        // Match feature tests: turnCount increments on every player turn switch
        const nextTurnCount = this.gameState.turnCount + 1;

        this.gameState = {
            ...this.gameState,
            turnPlayer: nextPlayer,
            turnCount: nextTurnCount,
            phase: 'INSERTION', // Reset phase for next player
            insertionsThisTurn: 0,
            units: this.gameState.units.map(u =>
                u.owner === nextPlayer ? { ...u, justInserted: false, hasActed: false } : u
            ),
            logs: [`Vez de ${PLAYERS[nextPlayer].name}`, ...this.gameState.logs].slice(0, 50)
        };
        return this.gameState;
    }

    skipInsertion() {
        this.gameState = {
            ...this.gameState,
            phase: 'ACTION',
            logs: [`${PLAYERS[this.gameState.turnPlayer].name} pulou a inserção`, ...this.gameState.logs].slice(0, 50)
        };
        return this.gameState;
    }

    executeInsertion(unitId, r, c) {
        const prev = this.gameState;
        if (prev.insertionsThisTurn >= 1) {
            this.addLog("Apenas uma inserção permitida por turno!");
            return prev;
        }

        const unit = prev.units.find(u => u.id === unitId);
        if (!unit || unit.owner !== prev.turnPlayer) return prev;

        const shapeCells = getUnitCells(unit, { r, c });
        if (checkCollision(shapeCells, prev.units)) {
            this.addLog("Posição inválida!");
            return this.gameState;
        }

        const updatedUnits = prev.units.map(u =>
            u.id === unitId ? { ...u, state: 'IN_FIELD', pos: { r, c }, justInserted: true, hasActed: true } : u
        );

        this.gameState = {
            ...prev,
            units: updatedUnits,
            phase: 'ACTION', // Transition to ACTION phase
            insertionsThisTurn: prev.insertionsThisTurn + 1,
            logs: [`${PLAYERS[prev.turnPlayer].name} inseriu ${unit.type}`, ...prev.logs].slice(0, 50)
        };
        return this.gameState;
    }

    executeMove(unitId, r, c) {
        const prev = this.gameState;

        const unit = prev.units.find(u => u.id === unitId);
        if (!unit || unit.owner !== prev.turnPlayer) return prev;

        const originPos = { ...unit.pos };
        const originCells = getUnitCells(unit, originPos);
        const destCells = getUnitCells(unit, { r, c });

        if (unit.hasActed) {
            this.addLog(`${unit.type} já agiu este turno!`);
            return prev;
        }

        if (checkCollision(destCells, prev.units, unitId)) {
            this.addLog("Movimento bloqueado!");
            return this.gameState;
        }

        const updatedUnits = prev.units.map(u => u.id === unitId ? { ...u, pos: { r, c }, hasActed: true } : u);

        this.gameState = {
            ...prev,
            units: updatedUnits,
            battleEvent: {
                type: 'MOVE',
                unitId: unitId,
                originCells,
                destCells,
                timestamp: Date.now()
            },
            logs: [`${unit.type} moveu para ${r},${c}`, ...prev.logs].slice(0, 50)
        };

        // Note: endTurn() is now handled by clearBattleEvent after the animation delay
        return this.gameState;
    }

    executeAttack(attackerId, targetId) {
        const prev = this.gameState;

        const attacker = prev.units.find(u => u.id === attackerId);
        const target = prev.units.find(u => u.id === targetId);

        if (!attacker || !target || attacker.owner !== prev.turnPlayer) return prev;

        if (attacker.justInserted) {
            this.addLog("Unidade em repouso não pode atacar!");
            return this.gameState;
        }

        if (attacker.hasActed) {
            this.addLog(`${attacker.type} já agiu este turno!`);
            return prev;
        }

        const attackerCells = getUnitCells(attacker, attacker.pos);
        const targetCells = getUnitCells(target, target.pos);

        let killed = false;
        const updatedUnits = prev.units.map(u => {
            if (u.id === targetId) {
                const newHp = Math.max(0, u.hp - attacker.atk);
                if (newHp <= 0) killed = true;
                return { ...u, hp: newHp };
            }
            if (u.id === attackerId) {
                return { ...u, hasActed: true };
            }
            return u;
        });

        const battleEvent = {
            type: 'ATTACK',
            attackerId: attacker.id,
            targetId: target.id,
            attackerCells,
            targetCells,
            damage: attacker.atk,
            timestamp: Date.now()
        };

        let msg = `${attacker.type} ataca ${target.type}`;
        if (killed) msg += " -> ELIMINADO!";

        const winner = this.checkWinCondition(updatedUnits);

        this.gameState = {
            ...prev,
            units: updatedUnits,
            winner: winner,
            battleEvent: battleEvent,
            logs: [`[T${prev.turnCount}] ${msg}`, ...prev.logs].slice(0, 50)
        };

        if (winner) return this.gameState;
        // Turno NÃO finaliza aqui. clearBattleEvent cuidará disso após a animação.
        return this.gameState;
    }

    clearBattleEvent() {
        const cleanedUnits = this.gameState.units.map(u => {
            if (u.hp <= 0 && u.owner !== 'NEUTRAL' && u.state === 'IN_FIELD') {
                return { ...u, state: 'REMOVED', pos: null };
            }
            return u;
        });

        const winner = this.checkWinCondition(cleanedUnits);

        this.gameState = {
            ...this.gameState,
            units: cleanedUnits,
            winner,
            battleEvent: null,
            logs: winner
                ? [`VITORIA DO ${PLAYERS[winner].name.toUpperCase()}!`, ...this.gameState.logs].slice(0, 50)
                : this.gameState.logs
        };

        return this.gameState;
    }

    reset() {
        this.gameState = this.getInitialState();
        return this.gameState;
    }
}
