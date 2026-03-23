import { expect } from 'vitest';
import { createUnit } from '../../utils/unitUtils';

/**
 * Creates a DSL wrapper for BattleEngine to simplify test steps.
 * @param {import('../../logic/BattleEngine').BattleEngine} engine 
 */
export const createTestDSL = (engine) => {
    return {
        /**
         * Sets up a unit on the field.
         * @param {string} player 'p1' or 'p2'
         * @param {string} type 'SOLDIER', etc.
         * @param {number} r Row
         * @param {number} c Column
         * @param {Object} attributes Overrides for unit properties (hp, etc.)
         */
        givenUnitInField: (player, type, r, c, attributes = {}) => {
            // Default stats for common types or fallback
            const defaults = {
                hp: type === 'TANK' ? 6 : (type === 'SOLDIER' ? 3 : 2),
                atk: type === 'TANK' ? 2 : 1
            };
            const unit = {
                ...createUnit(`${player}_${type}_${Date.now()}_${Math.random()}`, player, type, defaults.hp, defaults.atk),
                state: 'IN_FIELD',
                pos: { r, c },
                ...attributes
            };
            const currentUnits = engine.getState().units;
            engine.setState({ units: [...currentUnits, unit] });
            return unit;
        },

        /**
         * Expects a unit of a specific player to be at a position.
         * @param {number} r Row
         * @param {number} c Column
         * @param {string} player 'p1' or 'p2'
         */
        expectUnitAt: (r, c, player) => {
            const unit = engine.getState().units.find(u => 
                u.pos && u.pos.r === r && u.pos.c === c && u.owner === player && u.state === 'IN_FIELD'
            );
            expect(unit).toBeDefined();
            return unit;
        },

        /**
         * Ends the turn and checks transition.
         * @param {string} expectedNextPlayer 'p1' or 'p2'
         */
        passTurn: (expectedNextPlayer) => {
            engine.endTurn();
            if (expectedNextPlayer) {
                expect(engine.getState().turnPlayer).toBe(expectedNextPlayer);
            }
        },

        /**
         * Shortcut to get current state.
         */
        getState: () => engine.getState()
    };
};
