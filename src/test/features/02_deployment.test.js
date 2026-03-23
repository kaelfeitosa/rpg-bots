import { expect } from 'vitest';
import { loadFeature, describeFeature } from '@amiceli/vitest-cucumber';
import { BattleEngine } from '../../logic/BattleEngine';
import { createUnit } from '../../utils/unitUtils';

const feature = await loadFeature('src/test/features/02_deployment.feature');

describeFeature(feature, ({ Background, Scenario }) => {
    let engine;
    let mainUnitId;

    Background(({ Given, And }) => {
        Given('a new match is created', () => {
            engine = new BattleEngine();
            engine.setState({ units: [], turnPlayer: 'p1' });
        });

        And('"Player 1" has an undeployed unit on their bench', () => {
            const unit = createUnit('unit_1', 'p1', 'SOLDIER');
            mainUnitId = unit.id;
            engine.setState({ units: [...engine.getState().units, unit] });
        });
    });

    Scenario('Deploying an available unit to an empty cell', ({ Given, When, Then, And }) => {
        Given('the current turn belongs to "Player 1"', () => {
            // Handled by background inherently
            expect(engine.getState().turnPlayer).toBe('p1');
        });

        When('"Player 1" deploys the unit to 0,0', () => {
            engine.executeInsertion(mainUnitId, 0, 0);
        });

        Then('the unit should appear on the field at 0,0', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.state).toBe('IN_FIELD');
            expect(unit.pos.r).toBe(0);
            expect(unit.pos.c).toBe(0);
        });

        And('the unit should suffer from summoning sickness', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.justInserted).toBe(true);
        });

        And('the unit should be exhausted for the rest of the turn', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.hasActed).toBe(true);
        });
    });

    Scenario('A player can only deploy one unit per turn', ({ Given, And, When, Then }) => {
        let secondUnitId;

        Given('the current turn belongs to "Player 1"', () => {
            expect(engine.getState().turnPlayer).toBe('p1');
        });

        And('"Player 1" has a second undeployed unit on their bench', () => {
            const unit2 = createUnit('unit_2', 'p1', 'SOLDIER');
            secondUnitId = unit2.id;
            engine.setState({ units: [...engine.getState().units, unit2] });
        });

        When('"Player 1" deploys the first unit to 0,0', () => {
            engine.executeInsertion(mainUnitId, 0, 0);
        });

        And('"Player 1" attempts to deploy the second unit to 0,1', () => {
            engine.executeInsertion(secondUnitId, 0, 1);
        });

        Then('the second deployment should fail', () => {
            const unit = engine.getState().units.find(u => u.id === secondUnitId);
            expect(unit.state).not.toBe('IN_FIELD');
        });

        And('the game logs should state "Apenas uma inserção permitida por turno!"', () => {
            expect(engine.getState().logs[0]).toContain("Apenas uma inserção permitida por turno!");
        });
    });

    Scenario('A player cannot deploy on top of another unit', ({ Given, And, When, Then }) => {
        Given('the current turn belongs to "Player 1"', () => {
            expect(engine.getState().turnPlayer).toBe('p1');
        });

        And('there is already a unit on the field at 0,0', () => {
            const obstacle = createUnit('obstacle_1', 'NEUTRAL', 'OBSTACLE', 1, 0, 'IN_FIELD', { r: 0, c: 0 });
            engine.setState({ units: [...engine.getState().units, obstacle] });
        });

        When('"Player 1" deploys the unit to 0,0', () => {
            engine.executeInsertion(mainUnitId, 0, 0);
        });

        Then('the deployment should fail', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.state).not.toBe('IN_FIELD');
        });

        And('the game logs should state "Posição inválida!"', () => {
            expect(engine.getState().logs[0]).toContain("Posição inválida!");
        });

        And('the unit should remain on the bench', () => {
            const unit = engine.getState().units.find(u => u.id === mainUnitId);
            expect(unit.justInserted).not.toBe(true);
        });
    });
});
