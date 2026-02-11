import { renderHook, act, waitFor } from '@testing-library/react';
import { expect, beforeEach } from 'vitest';
import { loadFeature, describeFeature } from '@amiceli/vitest-cucumber';
import { useBattleSystem } from '../../hooks/useBattleSystem';

const feature = await loadFeature('src/test/features/combat.feature');

describeFeature(feature, ({ Scenario }) => {
    let result;

    beforeEach(() => {
        const rendered = renderHook(() => useBattleSystem());
        result = rendered.result;
    });

    Scenario('Attacking an enemy unit', ({ Given, And, When, Then }) => {
        Given('a battle has started', () => {
            expect(result.current.gameState.turnPlayer).toBe('p1');
        });

        And('p1 has a unit at 0,0', async () => {
            const unit = result.current.gameState.units.find(u => u.owner === 'p1');
            await act(async () => {
                result.current.executeInsertion(unit.id, 0, 0);
            });
            await waitFor(() => {
                const u = result.current.gameState.units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
                if (!u) throw new Error("Sync Fail: P1 at 0,0");
            });
        });

        And('p2 has a unit at 1,0', async () => {
            // Setup flow
            await act(async () => { result.current.endTurn(); });
            const p2Unit = result.current.gameState.units.find(u => u.owner === 'p2');
            await act(async () => { result.current.executeInsertion(p2Unit.id, 1, 0); });
            await act(async () => { result.current.endTurn(); });
            await act(async () => { result.current.skipInsertion(); });

            await waitFor(() => {
                const p2InField = result.current.gameState.units.find(u => u.owner === 'p2' && u.state === 'IN_FIELD');
                if (!p2InField) throw new Error("Sync Fail: P2 at 1,0 not in field");
                expect(result.current.gameState.turnPlayer).toBe('p1');
                expect(result.current.gameState.phase).toBe('ACTION');
            });
        });

        When('p1 unit at 0,0 attacks p2 unit at 1,0', async () => {
            const attacker = result.current.gameState.units.find(u => u.pos && u.pos.r === 0 && u.pos.c === 0);
            const target = result.current.gameState.units.find(u => u.pos && u.pos.r === 1 && u.pos.c === 0);

            await act(async () => {
                result.current.executeAttack(attacker.id, target.id);
            });

            await waitFor(() => {
                if (result.current.gameState.turnPlayer !== 'p2') throw new Error("Sync Fail: Turn didn't pass to P2");
            });
        });

        Then('p2 unit should take damage', () => {
            const p2Unit = result.current.gameState.units.find(u => u.owner === 'p2' && u.state === 'IN_FIELD');
            expect(p2Unit.hp).toBeLessThan(3);
        });

        And('the turn should pass to p2', () => {
            expect(result.current.gameState.turnPlayer).toBe('p2');
        });
    });
});
