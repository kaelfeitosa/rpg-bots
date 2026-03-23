import { expect } from 'vitest';
import { loadFeature, describeFeature } from '@amiceli/vitest-cucumber';
import { BattleEngine } from '../../logic/BattleEngine';
import { createUnit } from '../../utils/unitUtils';

const feature = await loadFeature('src/test/features/03_movement.feature');

describeFeature(feature, ({ Background, Scenario }) => {
    let engine;
    let mainUnitId;

    Background(({ Given, And }) => {
        Given('"Player 1" has an active unit on the field at 0,0', () => {
            engine = new BattleEngine();
            const unit = createUnit('unit_1', 'p1', 'SOLDIER');
            unit.state = 'IN_FIELD';
            unit.pos = { r: 0, c: 0 };
            unit.hasActed = false;
            unit.justInserted = false;
            mainUnitId = unit.id;
            engine.setState({ units: [unit], turnPlayer: 'p1', turnCount: 1 });
        });

        And('it is "Player 1"\'s turn', () => {
            expect(engine.getState().turnPlayer).toBe('p1');
        });
    });

    Scenario('A unit can move to an empty cell', ({ When, Then, And }) => {
        When('"Player 1" orders the unit to move to 0,1', () => {
            engine.executeMove(mainUnitId, 0, 1);
        });

        Then('the unit should successfully move to 0,1', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.pos.r).toBe(0);
            expect(unit.pos.c).toBe(1);
        });

        And('the unit should be exhausted for the rest of the turn', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.hasActed).toBe(true);
        });
    });

    Scenario('A unit cannot move through or land on occupied cells', ({ Given, When, Then, And }) => {
        Given('there is an obstacle at 0,1', () => {
            const obstacle = createUnit('obs_1', 'NEUTRAL', 'OBSTACLE', 1, 0, 'IN_FIELD', { r: 0, c: 1 });
            engine.setState({ units: [...engine.getState().units, obstacle] });
        });

        When('"Player 1" orders the unit to move to 0,1', () => {
            engine.executeMove(mainUnitId, 0, 1);
        });

        Then('the movement should fail', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.pos.r === 0 && unit.pos.c === 1).toBe(false);
        });

        And('the unit should remain at 0,0', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.pos.r).toBe(0);
            expect(unit.pos.c).toBe(0);
        });

        And('the game logs should state "Movimento bloqueado!"', () => {
            expect(engine.getState().logs[0]).toContain("Movimento bloqueado!");
        });
    });

    Scenario('A unit cannot move if it has already acted', ({ Given, When, Then, And }) => {
        Given('the unit at 0,0 has already acted this turn', () => {
            const units = engine.getState().units;
            const idx = units.findIndex(u => u.id === mainUnitId);
            units[idx].hasActed = true;
            engine.setState({ units });
        });

        When('"Player 1" orders the unit to move to 0,1', () => {
            engine.executeMove(mainUnitId, 0, 1);
        });

        Then('the movement should fail', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.pos.r === 0 && unit.pos.c === 1).toBe(false);
        });

        And('the unit should remain at 0,0', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.pos.r).toBe(0);
            expect(unit.pos.c).toBe(0);
        });

        And('the game logs should state "já agiu este turno!"', () => {
            expect(engine.getState().logs[0]).toContain("já agiu este turno!");
        });
    });

    Scenario('A unit cannot move on the turn it was deployed', ({ Given, When, Then, And }) => {
        Given('the unit at 0,0 was just deployed this turn', () => {
            const units = engine.getState().units;
            const idx = units.findIndex(u => u.id === mainUnitId);
            units[idx].justInserted = true;
            units[idx].hasActed = true; // Deployment triggers hasActed
            engine.setState({ units });
        });

        When('"Player 1" orders the unit to move to 0,1', () => {
            engine.executeMove(mainUnitId, 0, 1);
        });

        Then('the movement should fail', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.pos.r === 0 && unit.pos.c === 1).toBe(false);
        });

        And('the unit should remain at 0,0', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.pos.r).toBe(0);
            expect(unit.pos.c).toBe(0);
        });

        And('the game logs should state "já agiu este turno!"', () => {
            expect(engine.getState().logs[0]).toContain("já agiu este turno!");
        });
    });

    Scenario('A player cannot order an opponent\'s unit to move', ({ Given, When, Then, And }) => {
        let p2UnitId;

        Given('"Player 2" has an active unit on the field at 1,1', () => {
            const unit2 = createUnit('unit_2', 'p2', 'SOLDIER');
            unit2.state = 'IN_FIELD';
            unit2.pos = { r: 1, c: 1 };
            unit2.hasActed = false;
            unit2.justInserted = false;
            p2UnitId = unit2.id;
            engine.setState({ units: [...engine.getState().units, unit2] });
        });

        When('"Player 1" orders "Player 2"\'s unit at 1,1 to move to 1,2', () => {
            // Try to move p2 unit while it's p1 turn
            expect(engine.getState().turnPlayer).toBe('p1');
            engine.executeMove(p2UnitId, 1, 2);
        });

        Then('the movement should fail', () => {
            const unit = engine.getState().units.find(u => u.id === p2UnitId);
            expect(unit.pos.r === 1 && unit.pos.c === 2).toBe(false);
        });

        And('the "Player 2" unit should remain at 1,1', () => {
            const unit = engine.getState().units.find(u => u.id === p2UnitId);
            expect(unit.pos.r).toBe(1);
            expect(unit.pos.c).toBe(1);
        });
    });
});
