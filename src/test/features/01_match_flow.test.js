import { expect } from 'vitest';
import { loadFeature, describeFeature } from '@amiceli/vitest-cucumber';
import { BattleEngine } from '../../logic/BattleEngine';
import { createUnit } from '../../utils/unitUtils';

const feature = await loadFeature('src/test/features/01_match_flow.feature');

describeFeature(feature, ({ Background, Scenario }) => {
    let engine;

    Background(({ Given }) => {
        Given('a new match is created', () => {
            engine = new BattleEngine();
            // Clear default units for explicit testing
            engine.setState({ units: [] });
        });
    });

    Scenario('A new match begins with Player 1\'s turn', ({ Then, And }) => {
        Then('the current turn belongs to "Player 1"', () => {
            expect(engine.getState().turnPlayer).toBe('p1');
        });

        And('there are no deployed units on the field', () => {
            expect(engine.getState().units.filter(u => u.state === 'IN_FIELD').length).toBe(0);
        });
    });

    Scenario('A player ends their turn', ({ Given, When, Then, And }) => {
        Given('the current turn belongs to "Player 1"', () => {
            engine.setState({ turnPlayer: 'p1', turnCount: 0 });
        });

        When('"Player 1" ends their turn', () => {
            engine.endTurn();
        });

        Then('the current turn belongs to "Player 2"', () => {
            expect(engine.getState().turnPlayer).toBe('p2');
        });

        And('the number of turns played becomes 1', () => {
            expect(engine.getState().turnCount).toBe(1);
        });
    });

    Scenario('Passing the turn refreshes exhausted units', ({ Given, When, And, Then }) => {
        Given('"Player 1" deployed a unit at 0,0 this turn', () => {
            engine.setState({ turnPlayer: 'p1' });
            const p1Unit = createUnit('unit_1', 'p1', 'SOLDIER');
            engine.setState({ units: [p1Unit] });
            engine.executeInsertion(p1Unit.id, 0, 0);

            const deployed = engine.getState().units[0];
            expect(deployed.hasActed).toBe(true);
            expect(deployed.justInserted).toBe(true);
        });

        When('"Player 1" ends their turn', () => {
            engine.endTurn();
        });

        And('"Player 2" ends their turn', () => {
            engine.endTurn();
        });

        Then('the "Player 1" unit at 0,0 is ready to act', () => {
            const unit = engine.getState().units.find(u => u.owner === 'p1');
            expect(unit.hasActed).toBe(false);
        });

        And('the "Player 1" unit at 0,0 is no longer suffering from summoning sickness', () => {
            const unit = engine.getState().units.find(u => u.owner === 'p1');
            expect(unit.justInserted).toBe(false);
        });
    });

    Scenario('Winning the match by elimination', ({ Given, And, When, Then }) => {
        Given('"Player 1" has an active unit on the field', () => {
            const p1Unit = createUnit('u1', 'p1', 'SOLDIER');
            p1Unit.state = 'IN_FIELD';
            p1Unit.hp = 10;
            engine.setState({ units: [...engine.getState().units, p1Unit] });
        });

        And('"Player 2" has exactly one active unit on the field with 1 HP', () => {
            const p2Unit = createUnit('u2', 'p2', 'SOLDIER');
            p2Unit.state = 'IN_FIELD';
            p2Unit.hp = 1;
            engine.setState({ units: [...engine.getState().units, p2Unit] });
        });

        When('the "Player 2" unit takes 1 damage', () => {
            const units = engine.getState().units.map(u =>
                u.owner === 'p2' ? { ...u, hp: u.hp - 1 } : u
            );
            engine.setState({ units });
        });

        And('the field is checked for eliminated units', () => {
            engine.clearBattleEvent();
        });

        Then('"Player 1" is declared the winner of the match', () => {
            expect(engine.getState().winner).toBe('p1');
        });
    });
});
