import { renderHook } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useAI } from './useAI';

describe('useAI Hook', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should call executeInsertion when it is IA turn and phase is INSERTION', () => {
        const mockExecuteInsertion = vi.fn();
        const mockSkipInsertion = vi.fn();
        const mockEndTurn = vi.fn();
        const mockAddLog = vi.fn();

        const gameState = {
            turnPlayer: 'p2',
            phase: 'INSERTION',
            units: [
                { id: 'p2_u1', owner: 'p2', type: 'SOLDIER', state: 'AVAILABLE', shape: [{ r: 0, c: 0 }] }
            ],
            winner: null
        };

        renderHook(() => useAI({
            gameState,
            executeInsertion: mockExecuteInsertion,
            skipInsertion: mockSkipInsertion,
            endTurn: mockEndTurn,
            addLog: mockAddLog
        }));

        // IA has a delay (AI_DELAY_MS = 1000)
        vi.advanceTimersByTime(1500);

        expect(mockExecuteInsertion).toHaveBeenCalled();
    });

    it('should call skipInsertion if no units are available', () => {
        const mockSkipInsertion = vi.fn();
        const mockAddLog = vi.fn();

        const gameState = {
            turnPlayer: 'p2',
            phase: 'INSERTION',
            units: [], // No p2 units
            winner: null
        };

        renderHook(() => useAI({
            gameState,
            skipInsertion: mockSkipInsertion,
            addLog: mockAddLog
        }));

        vi.advanceTimersByTime(1500);

        expect(mockSkipInsertion).toHaveBeenCalled();
    });
});
