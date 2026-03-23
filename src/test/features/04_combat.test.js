import { expect } from 'vitest';
import { loadFeature, describeFeature } from '@amiceli/vitest-cucumber';
import { BattleEngine } from '../../logic/BattleEngine';
import { createUnit } from '../../utils/unitUtils';

const feature = await loadFeature('src/test/features/04_combat.feature');

describeFeature(feature, ({ Background, Scenario }) => {
    let engine;
    let attackerId;
    let targetId;

    Background(({ Given, And }) => {
        Given('"Player 1" has an active unit with 3 Power at 0,0', () => {
            engine = new BattleEngine();
            const attacker = createUnit('unit_1', 'p1', 'SOLDIER');
            attacker.state = 'IN_FIELD';
            attacker.pos = { r: 0, c: 0 };
            attacker.hasActed = false;
            attacker.justInserted = false;
            attacker.atk = 3;
            attackerId = attacker.id;
            engine.setState({ units: [attacker], turnPlayer: 'p1', turnCount: 1 });
        });

        And('"Player 2" has an active unit with 10 Health at 1,0', () => {
            const target = createUnit('unit_2', 'p2', 'SOLDIER');
            target.state = 'IN_FIELD';
            target.pos = { r: 1, c: 0 };
            target.hp = 10;
            target.hasActed = false;
            target.justInserted = false;
            targetId = target.id;
            engine.setState({ units: [...engine.getState().units, target] });
        });

        And('it is "Player 1"\'s turn', () => {
            expect(engine.getState().turnPlayer).toBe('p1');
        });
    });

    Scenario('A unit can attack an enemy and deal damage', ({ When, Then, And }) => {
        When('"Player 1" orders their unit at 0,0 to attack the "Player 2" unit at 1,0', () => {
            engine.executeAttack(attackerId, targetId);
        });

        Then('the "Player 2" unit\'s Health should be reduced to 7', () => {
            const target = engine.getState().units.find(u => u.id === targetId);
            expect(target.hp).toBe(7);
        });

        And('the "Player 1" unit should be exhausted for the rest of the turn', () => {
            const attacker = engine.getState().units.find(u => u.id === attackerId);
            expect(attacker.hasActed).toBe(true);
        });

        And('a battle event of type "ATTACK" should be broadcasted', () => {
            const state = engine.getState();
            expect(state.battleEvent).not.toBeNull();
            expect(state.battleEvent.type).toBe('ATTACK');
        });
    });

    Scenario('A unit cannot attack if it has already acted', ({ Given, When, Then, And }) => {
        Given('the "Player 1" unit at 0,0 has already acted this turn', () => {
            const units = engine.getState().units;
            const idx = units.findIndex(u => u.id === attackerId);
            units[idx].hasActed = true;
            engine.setState({ units });
        });

        When('"Player 1" orders their unit at 0,0 to attack the "Player 2" unit at 1,0', () => {
            engine.executeAttack(attackerId, targetId);
        });

        Then('the attack should fail', () => {
            const state = engine.getState();
            expect(state.battleEvent).toBeNull();
        });

        And('the "Player 2" unit\'s Health should remain 10', () => {
            const target = engine.getState().units.find(u => u.id === targetId);
            expect(target.hp).toBe(10);
        });

        And('the game logs should state "já agiu este turno!"', () => {
            expect(engine.getState().logs[0]).toContain("já agiu este turno!");
        });
    });

    Scenario('A unit cannot attack on the turn it was deployed', ({ Given, When, Then, And }) => {
        Given('the "Player 1" unit at 0,0 was just deployed this turn', () => {
            const units = engine.getState().units;
            const idx = units.findIndex(u => u.id === attackerId);
            units[idx].justInserted = true;
            units[idx].hasActed = true; // Deployment causes hasActed in system logic
            engine.setState({ units });
        });

        When('"Player 1" orders their unit at 0,0 to attack the "Player 2" unit at 1,0', () => {
            engine.executeAttack(attackerId, targetId);
        });

        Then('the attack should fail', () => {
            const state = engine.getState();
            expect(state.battleEvent).toBeNull();
        });

        And('the "Player 2" unit\'s Health should remain 10', () => {
            const target = engine.getState().units.find(u => u.id === targetId);
            // Notice: A justInserted unit returns "Unidade em repouso", bypassing the damage logic.
            expect(target.hp).toBe(10);
        });

        And('the game logs should state "Unidade em repouso não pode atacar!"', () => {
            expect(engine.getState().logs[0]).toContain("Unidade em repouso não pode atacar!");
        });
    });

    Scenario('A unit is eliminated when its health reaches zero', ({ Given, When, And, Then }) => {
        Given('the "Player 2" unit at 1,0 currently has exactly 3 Health', () => {
            const units = engine.getState().units;
            const idx = units.findIndex(u => u.id === targetId);
            units[idx].hp = 3;
            engine.setState({ units });
        });

        When('"Player 1" orders their unit at 0,0 to attack the "Player 2" unit at 1,0', () => {
            engine.executeAttack(attackerId, targetId);
        });

        And('the battle event is cleared', () => {
            engine.clearBattleEvent();
        });

        Then('the "Player 2" unit should be eliminated and removed from the field', () => {
            const target = engine.getState().units.find(u => u.id === targetId);
            expect(target.state).toBe('REMOVED');
            expect(target.pos).toBeNull();
        });
    });

    Scenario('A player cannot order an opponent\'s unit to attack', ({ Given, When, Then, And }) => {
        let p2SecondUnitId;

        Given('"Player 2" also has a second unit at 1,1', () => {
            const p2SecondUnit = createUnit('unit_3', 'p2', 'SOLDIER');
            p2SecondUnit.state = 'IN_FIELD';
            p2SecondUnit.pos = { r: 1, c: 1 };
            p2SecondUnit.hp = 10;
            p2SecondUnitId = p2SecondUnit.id;
            engine.setState({ units: [...engine.getState().units, p2SecondUnit] });
        });

        When('"Player 1" orders the "Player 2" unit at 1,0 to attack the "Player 2" unit at 1,1', () => {
            // Player 1 trying to force Player 2 into friendly fire
            expect(engine.getState().turnPlayer).toBe('p1');
            engine.executeAttack(targetId, p2SecondUnitId);
        });

        Then('the attack should fail', () => {
            const state = engine.getState();
            expect(state.battleEvent).toBeNull();
        });

        And('the "Player 2" unit at 1,1\'s Health should remain 10', () => {
            const target = engine.getState().units.find(u => u.id === p2SecondUnitId);
            expect(target.hp).toBe(10);
        });
    });
});
