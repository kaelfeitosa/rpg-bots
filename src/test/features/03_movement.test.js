import { expect } from 'vitest';
import { loadFeature, describeFeature } from '@amiceli/vitest-cucumber';
import { BattleEngine } from '../../logic/BattleEngine';
import { createTestDSL } from '../utils/testHelpers';

const feature = await loadFeature('src/test/features/03_movement.feature');

describeFeature(feature, ({ Background, Scenario }) => {
    let engine;
    let dsl;
    let mainUnitId;

    Background(({ Given, And }) => {
        Given('"Player 1" has an active unit on the field at 0,0', () => {
            engine = new BattleEngine();
            dsl = createTestDSL(engine);
            // Setup unit using DSL for consistency
            const unit = dsl.givenUnitInField('p1', 'SOLDIER', 0, 0, { hasActed: false, justInserted: false });
            mainUnitId = unit.id;
            engine.setState({ turnPlayer: 'p1', turnCount: 1 });
        });

        And('it is "Player 1"\'s turn', () => {
            expect(dsl.getState().turnPlayer).toBe('p1');
        });
    });

    Scenario('A unit can move to an empty cell', ({ When, Then, And }) => {
        When('"Player 1" orders the unit to move to 0,1', () => {
            engine.executeMove(mainUnitId, 0, 1);
        });

        Then('the unit should successfully move to 0,1', () => {
            dsl.expectUnitAt(0, 1, 'p1');
        });

        And('the unit should be exhausted for the rest of the turn', () => {
            const unit = dsl.getState().units.find(u => u.id === mainUnitId);
            expect(unit.hasActed).toBe(true);
        });
    });

    Scenario('A unit cannot move through or land on occupied cells', ({ Given, When, Then, And }) => {
        Given('there is an obstacle at 0,1', () => {
            dsl.givenUnitInField('NEUTRAL', 'OBSTACLE', 0, 1);
        });

        When('"Player 1" orders the unit to move to 0,1', () => {
            engine.executeMove(mainUnitId, 0, 1);
        });

        Then('the movement should fail', () => {
            const unit = dsl.getState().units.find(u => u.id === mainUnitId);
            expect(unit.pos.r === 0 && unit.pos.c === 1).toBe(false);
        });

        And('the unit should remain at 0,0', () => {
            dsl.expectUnitAt(0, 0, 'p1');
        });

        And('the game logs should state "Movimento bloqueado!"', () => {
            expect(dsl.getState().logs[0]).toContain("Movimento bloqueado!");
        });
    });

    Scenario('A unit cannot move if it has already acted', ({ Given, When, Then, And }) => {
        Given('the unit at 0,0 has already acted this turn', () => {
            const units = dsl.getState().units.map(u => 
                u.id === mainUnitId ? { ...u, hasActed: true } : u
            );
            engine.setState({ units });
        });

        When('"Player 1" orders the unit to move to 0,1', () => {
            engine.executeMove(mainUnitId, 0, 1);
        });

        Then('the movement should fail', () => {
            const unit = dsl.getState().units.find(u => u.id === mainUnitId);
            expect(unit.pos.r === 0 && unit.pos.c === 1).toBe(false);
        });

        And('the unit should remain at 0,0', () => {
            dsl.expectUnitAt(0, 0, 'p1');
        });

        And('the game logs should state "já agiu este turno!"', () => {
            expect(dsl.getState().logs[0]).toContain("já agiu este turno!");
        });
    });

    Scenario('A unit cannot move on the turn it was deployed', ({ Given, When, Then, And }) => {
        Given('the unit at 0,0 was just deployed this turn', () => {
            const units = dsl.getState().units.map(u => 
                u.id === mainUnitId ? { ...u, justInserted: true, hasActed: true } : u
            );
            engine.setState({ units });
        });

        When('"Player 1" orders the unit to move to 0,1', () => {
            engine.executeMove(mainUnitId, 0, 1);
        });

        Then('the movement should fail', () => {
            const unit = dsl.getState().units.find(u => u.id === mainUnitId);
            expect(unit.pos.r === 0 && unit.pos.c === 1).toBe(false);
        });

        And('the unit should remain at 0,0', () => {
            dsl.expectUnitAt(0, 0, 'p1');
        });

        And('the game logs should state "já agiu este turno!"', () => {
            expect(dsl.getState().logs[0]).toContain("já agiu este turno!");
        });
    });

    Scenario('A player cannot order an opponent\'s unit to move', ({ Given, When, Then, And }) => {
        let p2UnitId;

        Given('"Player 2" has an active unit on the field at 1,1', () => {
            const unit2 = dsl.givenUnitInField('p2', 'SOLDIER', 1, 1, { hasActed: false, justInserted: false });
            p2UnitId = unit2.id;
        });

        When('"Player 1" orders "Player 2"\'s unit at 1,1 to move to 1,2', () => {
            expect(dsl.getState().turnPlayer).toBe('p1');
            engine.executeMove(p2UnitId, 1, 2);
        });

        Then('the movement should fail', () => {
            const unit = dsl.getState().units.find(u => u.id === p2UnitId);
            expect(unit.pos.r === 1 && unit.pos.c === 2).toBe(false);
        });

        And('the "Player 2" unit should remain at 1,1', () => {
            dsl.expectUnitAt(1, 1, 'p2');
        });
    });
});
