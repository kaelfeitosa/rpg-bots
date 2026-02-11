import { expect } from 'vitest';
import { loadFeature, describeFeature } from '@amiceli/vitest-cucumber';
import { BattleEngine } from '../../logic/BattleEngine';

const feature = await loadFeature('src/test/features/combat.feature');

describeFeature(feature, ({ Scenario }) => {
    Scenario('Attacking an enemy unit', ({ Given, And, When, Then }) => {
        let engine;

        Given('a battle has started', () => {
            engine = new BattleEngine();
            expect(engine.getState().turnPlayer).toBe('p1');
        });

        And('p1 has a unit at 0,0', () => {
            const unit = engine.getState().units.find(u => u.owner === 'p1');
            engine.executeInsertion(unit.id, 0, 0);
            expect(engine.getState().phase).toBe('ACTION');
        });

        And('p2 has a unit at 1,0', () => {
            // End P1 Action -> P2 Insertion
            engine.endTurn();
            expect(engine.getState().turnPlayer).toBe('p2');

            // P2 insertion
            const p2Unit = engine.getState().units.find(u => u.owner === 'p2');
            engine.executeInsertion(p2Unit.id, 1, 0);

            // End P2 Action -> P1 Insertion
            engine.endTurn();
            expect(engine.getState().turnPlayer).toBe('p1');

            // Skip P1 Insertion -> P1 Action
            engine.skipInsertion();
            expect(engine.getState().phase).toBe('ACTION');
            expect(engine.getState().turnPlayer).toBe('p1');
        });

        When('p1 unit at 0,0 attacks p2 unit at 1,0', () => {
            const attacker = engine.getState().units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
            const target = engine.getState().units.find(u => u.pos && u.pos.r === 1 && u.pos.c === 0);

            expect(attacker).toBeDefined();
            expect(target).toBeDefined();

            engine.executeAttack(attacker.id, target.id);
        });

        Then('p2 unit should take damage', () => {
            const p2Unit = engine.getState().units.find(u => u.owner === 'p2' && u.state === 'IN_FIELD');
            expect(p2Unit.hp).toBeLessThan(3);
        });

        And('the turn should pass to p2', () => {
            expect(engine.getState().turnPlayer).toBe('p2');
        });
    });
});
