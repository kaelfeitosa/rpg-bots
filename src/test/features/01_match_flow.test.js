import { expect } from 'vitest';
import { loadFeature, describeFeature } from '@amiceli/vitest-cucumber';
import { BattleEngine } from '../../logic/BattleEngine';
import { createTestDSL } from '../utils/testHelpers';

const feature = await loadFeature('src/test/features/01_match_flow.feature');

describeFeature(feature, ({ Background, Scenario }) => {
    let engine;
    let dsl;

    Background(({ Given }) => {
        Given('a new match is created', () => {
            engine = new BattleEngine();
            dsl = createTestDSL(engine);
            // Clear default units for explicit testing
            engine.setState({ units: [] });
        });
    });

    Scenario('A new match begins with Player 1\'s turn', ({ Then, And }) => {
        Then('the current turn belongs to "Player 1"', () => {
            expect(dsl.getState().turnPlayer).toBe('p1');
        });

        And('there are no deployed units on the field', () => {
            expect(dsl.getState().units.filter(u => u.state === 'IN_FIELD').length).toBe(0);
        });
    });

    Scenario('A player ends their turn', ({ Given, When, Then, And }) => {
        Given('the current turn belongs to "Player 1"', () => {
            engine.setState({ turnPlayer: 'p1', turnCount: 0 });
        });

        When('"Player 1" ends their turn', () => {
            dsl.passTurn('p2');
        });

        Then('the current turn belongs to "Player 2"', () => {
            // Already checked in When with dsl.passTurn('p2')
            expect(dsl.getState().turnPlayer).toBe('p2');
        });

        And('the number of turns played becomes 1', () => {
            expect(dsl.getState().turnCount).toBe(1);
        });
    });

    Scenario('Passing the turn refreshes exhausted units', ({ Given, When, And, Then }) => {
        Given('"Player 1" deployed a unit at 0,0 this turn', () => {
            engine.setState({ turnPlayer: 'p1' });
            // Using engine for explicit insertion test
            const unit = dsl.givenUnitInField('p1', 'SOLDIER', 0, 0, { hasActed: true, justInserted: true });
            
            expect(unit.hasActed).toBe(true);
            expect(unit.justInserted).toBe(true);
        });

        When('"Player 1" ends their turn', () => {
            dsl.passTurn('p2');
        });

        And('"Player 2" ends their turn', () => {
            dsl.passTurn('p1');
        });

        Then('the "Player 1" unit at 0,0 is ready to act', () => {
            const unit = dsl.expectUnitAt(0, 0, 'p1');
            expect(unit.hasActed).toBe(false);
        });

        And('the "Player 1" unit at 0,0 is no longer suffering from summoning sickness', () => {
            const unit = dsl.expectUnitAt(0, 0, 'p1');
            expect(unit.justInserted).toBe(false);
        });
    });

    Scenario('Winning the match by elimination', ({ Given, And, When, Then }) => {
        Given('"Player 1" has an active unit on the field', () => {
            dsl.givenUnitInField('p1', 'SOLDIER', 0, 0);
        });

        And('"Player 2" has exactly one active unit on the field with 1 HP', () => {
            dsl.givenUnitInField('p2', 'SOLDIER', 1, 1, { hp: 1 });
        });

        When('the "Player 2" unit takes 1 damage', () => {
            const units = dsl.getState().units.map(u =>
                u.owner === 'p2' ? { ...u, hp: u.hp - 1 } : u
            );
            engine.setState({ units });
        });

        And('the field is checked for eliminated units', () => {
            engine.clearBattleEvent();
        });

        Then('"Player 1" is declared the winner of the match', () => {
            expect(dsl.getState().winner).toBe('p1');
        });
    });
});
