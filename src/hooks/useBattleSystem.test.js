import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useBattleSystem } from './useBattleSystem';

describe('useBattleSystem Hook', () => {
    it('should initialize with correct default state', () => {
        const { result } = renderHook(() => useBattleSystem());

        expect(result.current.gameState.turnPlayer).toBe('p1');
        expect(result.current.gameState.phase).toBe('INSERTION');
        expect(result.current.gameState.turnCount).toBe(1);
        expect(result.current.gameState.winner).toBeNull();
    });

    it('should execute insertion and change phase to ACTION', () => {
        const { result } = renderHook(() => useBattleSystem());
        const unitId = result.current.gameState.units[3].id; // First p1 unit

        act(() => {
            result.current.executeInsertion(unitId, 0, 0);
        });

        expect(result.current.gameState.phase).toBe('ACTION');
        const insertedUnit = result.current.gameState.units.find(u => u.id === unitId);
        expect(insertedUnit.state).toBe('IN_FIELD');
        expect(insertedUnit.pos).toEqual({ r: 0, c: 0 });
    });

    it('should skip insertion and change phase to ACTION', () => {
        const { result } = renderHook(() => useBattleSystem());

        act(() => {
            result.current.skipInsertion();
        });

        expect(result.current.gameState.phase).toBe('ACTION');
    });

    it('should end turn and switch to p2', () => {
        const { result } = renderHook(() => useBattleSystem());

        act(() => {
            result.current.endTurn();
        });

        expect(result.current.gameState.turnPlayer).toBe('p2');
        expect(result.current.gameState.phase).toBe('INSERTION');
    });

    it('should reset game to initial state', () => {
        const { result } = renderHook(() => useBattleSystem());

        act(() => {
            result.current.endTurn();
            result.current.resetGame();
        });

        expect(result.current.gameState.turnPlayer).toBe('p1');
        expect(result.current.gameState.turnCount).toBe(1);
    });
});
