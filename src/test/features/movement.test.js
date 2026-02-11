import { expect } from 'vitest';
import { loadFeature, describeFeature } from '@amiceli/vitest-cucumber';
import { BattleEngine } from '../../logic/BattleEngine';

const feature = await loadFeature('src/test/features/movement.feature');

describeFeature(feature, ({ Scenario }) => {
    Scenario('Moving a unit to an empty cell', ({ Given, When, Then, And }) => {
        let engine;

        Given('a battle has started', () => {
            engine = new BattleEngine();
            expect(engine.getState().turnPlayer).toBe('p1');
        });

        And('I have a unit at position 0,0', () => {
            const unit = engine.getState().units.find(u => u.owner === 'p1');
            engine.executeInsertion(unit.id, 0, 0);

            const u = engine.getState().units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
            expect(u).toBeDefined();
        });

        When('I move the unit to position 0,1', () => {
            const unit = engine.getState().units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
            engine.executeMove(unit.id, 0, 1);
        });

        Then('the unit should be at position 0,1', () => {
            const unit = engine.getState().units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 1);
            expect(unit).toBeDefined();
        });

        And('the cell 0,0 should be empty', () => {
            const unitAtOldPos = engine.getState().units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
            expect(unitAtOldPos).toBeUndefined();
        });
    });

    Scenario('Cannot move to an occupied cell', ({ Given, When, Then, And }) => {
        let engine;

        Given('a battle has started', () => {
            engine = new BattleEngine();
            expect(engine.getState().turnPlayer).toBe('p1');
        });

        And('I have a unit at position 0,0', () => {
            const unit = engine.getState().units.find(u => u.owner === 'p1');
            engine.executeInsertion(unit.id, 0, 0);
        });

        And('another unit is at position 1,1', () => {
            // obs_1 is at 1,1 by default
            const unitAtPos = engine.getState().units.find(u => u.pos && u.pos.r === 1 && u.pos.c === 1);
            expect(unitAtPos).toBeDefined();
        });

        When('I try to move the unit from 0,0 to 1,1', () => {
            const unit = engine.getState().units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
            engine.executeMove(unit.id, 1, 1);
        });

        Then('the unit should still be at position 0,0', () => {
            const unit = engine.getState().units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
            expect(unit).toBeDefined();
        });

        And('I should see a message Movimento bloqueado!', () => {
            expect(engine.getState().logs.some(l => l.includes('Movimento bloqueado!'))).toBe(true);
        });
    });
});
