import { renderHook, act, waitFor } from '@testing-library/react';
import { expect, beforeEach } from 'vitest';
import { loadFeature, describeFeature } from '@amiceli/vitest-cucumber';
import { useBattleSystem } from '../../hooks/useBattleSystem';

const feature = await loadFeature('src/test/features/movement.feature');

describeFeature(feature, ({ Scenario }) => {
    let result;

    beforeEach(() => {
        const rendered = renderHook(() => useBattleSystem());
        result = rendered.result;
    });

    Scenario('Moving a unit to an empty cell', ({ Given, When, Then, And }) => {
        Given('a battle has started', () => {
            expect(result.current.gameState.turnPlayer).toBe('p1');
        });

        And('I have a unit at position 0,0', async () => {
            console.log("[DEBUG MOVEMENT] INITIAL UNITS:", result.current.gameState.units.map(u => `${u.id}@${u.pos?.r},${u.pos?.c}`));
            const unit = result.current.gameState.units.find(u => u.owner === 'p1');
            await act(async () => {
                result.current.executeInsertion(unit.id, 0, 0);
            });
            await waitFor(() => {
                const u = result.current.gameState.units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
                if (!u) throw new Error("Sync Fail: Unit not found at 0,0 after insertion");
            });
        });

        When('I move the unit to position 0,1', async () => {
            const unit = result.current.gameState.units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
            await act(async () => {
                result.current.executeMove(unit.id, 0, 1);
            });
            await waitFor(() => {
                const u = result.current.gameState.units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 1);
                if (!u) {
                    console.log("[DEBUG MOVEMENT] UNITS AFTER MOVE FAIL:", result.current.gameState.units.map(u => `${u.id}@${u.pos?.r},${u.pos?.c}`));
                    throw new Error("Sync Fail: Unit not found at 0,1 after move");
                }
            });
        });

        Then('the unit should be at position 0,1', () => {
            const unit = result.current.gameState.units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 1);
            expect(unit).toBeDefined();
        });

        And('the cell 0,0 should be empty', () => {
            const unitAtOldPos = result.current.gameState.units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
            expect(unitAtOldPos).toBeUndefined();
        });
    });

    Scenario('Cannot move to an occupied cell', ({ Given, When, Then, And }) => {
        Given('a battle has started', () => {
            expect(result.current.gameState.turnPlayer).toBe('p1');
        });

        And('I have a unit at position 0,0', async () => {
            const unit = result.current.gameState.units.find(u => u.owner === 'p1');
            await act(async () => {
                result.current.executeInsertion(unit.id, 0, 0);
            });
            await waitFor(() => {
                const u = result.current.gameState.units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
                if (!u) throw new Error("Sync Fail: P1 at 0,0");
            });
        });

        And('another unit is at position 1,1', () => {
            const unitAtPos = result.current.gameState.units.find(u => u.pos && u.pos.r === 1 && u.pos.c === 1);
            expect(unitAtPos).toBeDefined();
        });

        When('I try to move the unit from 0,0 to 1,1', async () => {
            const unit = result.current.gameState.units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
            await act(async () => {
                result.current.executeMove(unit.id, 1, 1);
            });
            await waitFor(() => {
                const logExists = result.current.gameState.logs.some(l => l.includes('Movimento bloqueado!'));
                if (!logExists) throw new Error("Sync Fail: Block log not found");
            });
        });

        Then('the unit should still be at position 0,0', () => {
            const unit = result.current.gameState.units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
            expect(unit).toBeDefined();
        });

        And('I should see a message Movimento bloqueado!', () => {
            expect(result.current.gameState.logs.some(l => l.includes('Movimento bloqueado!'))).toBe(true);
        });
    });
});
