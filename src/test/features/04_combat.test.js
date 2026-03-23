import { expect } from 'vitest';
import { loadFeature, describeFeature } from '@amiceli/vitest-cucumber';
import { BattleEngine } from '../../logic/BattleEngine';
import { createTestDSL } from '../utils/testHelpers';

const feature = await loadFeature('src/test/features/04_combat.feature');

describeFeature(feature, ({ Background, Scenario }) => {
    let engine;
    let dsl;
    let attackerId;
    let targetId;

    Background(({ Given, And }) => {
        Given('"Player 1" has an active unit with 3 Power at 0,0', () => {
            engine = new BattleEngine();
            dsl = createTestDSL(engine);
            const attacker = dsl.givenUnitInField('p1', 'SOLDIER', 0, 0, { atk: 3, hasActed: false, justInserted: false });
            attackerId = attacker.id;
            engine.setState({ turnPlayer: 'p1', turnCount: 1 });
        });

        And('"Player 2" has an active unit with 10 Health at 1,0', () => {
            const target = dsl.givenUnitInField('p2', 'SOLDIER', 1, 0, { hp: 10, hasActed: false, justInserted: false });
            targetId = target.id;
        });

        And('it is "Player 1"\'s turn', () => {
            expect(dsl.getState().turnPlayer).toBe('p1');
        });
    });

    Scenario('A unit can attack an enemy and deal damage', ({ When, Then, And }) => {
        When('"Player 1" orders their unit at 0,0 to attack the "Player 2" unit at 1,0', () => {
            engine.executeAttack(attackerId, targetId);
        });

        Then('the "Player 2" unit\'s Health should be reduced to 7', () => {
            const target = dsl.getState().units.find(u => u.id === targetId);
            expect(target.hp).toBe(7);
        });

        And('the "Player 1" unit should be exhausted for the rest of the turn', () => {
            const attacker = dsl.getState().units.find(u => u.id === attackerId);
            expect(attacker.hasActed).toBe(true);
        });

        And('a battle event of type "ATTACK" should be broadcasted', () => {
            const state = dsl.getState();
            expect(state.battleEvent).not.toBeNull();
            expect(state.battleEvent.type).toBe('ATTACK');
        });
    });

    Scenario('A unit cannot attack if it has already acted', ({ Given, When, Then, And }) => {
        Given('the "Player 1" unit at 0,0 has already acted this turn', () => {
            const units = dsl.getState().units.map(u => 
                u.id === attackerId ? { ...u, hasActed: true } : u
            );
            engine.setState({ units });
        });

        When('"Player 1" orders their unit at 0,0 to attack the "Player 2" unit at 1,0', () => {
            engine.executeAttack(attackerId, targetId);
        });

        Then('the attack should fail', () => {
            expect(dsl.getState().battleEvent).toBeNull();
        });

        And('the "Player 2" unit\'s Health should remain 10', () => {
            const target = dsl.getState().units.find(u => u.id === targetId);
            expect(target.hp).toBe(10);
        });

        And('the game logs should state "já agiu este turno!"', () => {
            expect(dsl.getState().logs[0]).toContain("já agiu este turno!");
        });
    });

    Scenario('A unit cannot attack on the turn it was deployed', ({ Given, When, Then, And }) => {
        Given('the "Player 1" unit at 0,0 was just deployed this turn', () => {
            const units = dsl.getState().units.map(u => 
                u.id === attackerId ? { ...u, justInserted: true, hasActed: true } : u
            );
            engine.setState({ units });
        });

        When('"Player 1" orders their unit at 0,0 to attack the "Player 2" unit at 1,0', () => {
            engine.executeAttack(attackerId, targetId);
        });

        Then('the attack should fail', () => {
            expect(dsl.getState().battleEvent).toBeNull();
        });

        And('the "Player 2" unit\'s Health should remain 10', () => {
            const target = dsl.getState().units.find(u => u.id === targetId);
            expect(target.hp).toBe(10);
        });

        And('the game logs should state "Unidade em repouso não pode atacar!"', () => {
            expect(dsl.getState().logs[0]).toContain("Unidade em repouso não pode atacar!");
        });
    });

    Scenario('A unit is eliminated when its health reaches zero', ({ Given, When, And, Then }) => {
        Given('the "Player 2" unit at 1,0 currently has exactly 3 Health', () => {
            const units = dsl.getState().units.map(u => 
                u.id === targetId ? { ...u, hp: 3 } : u
            );
            engine.setState({ units });
        });

        When('"Player 1" orders their unit at 0,0 to attack the "Player 2" unit at 1,0', () => {
            engine.executeAttack(attackerId, targetId);
        });

        And('the battle event is cleared', () => {
            engine.clearBattleEvent();
        });

        Then('the "Player 2" unit should be eliminated and removed from the field', () => {
            const target = dsl.getState().units.find(u => u.id === targetId);
            expect(target.state).toBe('REMOVED');
            expect(target.pos).toBeNull();
        });
    });

    Scenario('A player cannot order an opponent\'s unit to attack', ({ Given, When, Then, And }) => {
        let p2SecondUnitId;

        Given('"Player 2" also has a second unit at 1,1', () => {
            const p2SecondUnit = dsl.givenUnitInField('p2', 'SOLDIER', 1, 1, { hp: 10 });
            p2SecondUnitId = p2SecondUnit.id;
        });

        When('"Player 1" orders the "Player 2" unit at 1,0 to attack the "Player 2" unit at 1,1', () => {
            expect(dsl.getState().turnPlayer).toBe('p1');
            engine.executeAttack(targetId, p2SecondUnitId);
        });

        Then('the attack should fail', () => {
            expect(dsl.getState().battleEvent).toBeNull();
        });

        And('the "Player 2" unit at 1,1\'s Health should remain 10', () => {
            const target = dsl.getState().units.find(u => u.id === p2SecondUnitId);
            expect(target.hp).toBe(10);
        });
    });
});
