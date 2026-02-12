import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { useAI } from './useAI';

describe('useAI Hook', () => {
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

        const { result } = renderHook(() => useAI({
            gameState,
            executeInsertion: mockExecuteInsertion,
            skipInsertion: mockSkipInsertion,
            endTurn: mockEndTurn,
            addLog: mockAddLog
        }));

        act(() => {
            result.current.processAI();
        });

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

        const { result } = renderHook(() => useAI({
            gameState,
            skipInsertion: mockSkipInsertion,
            addLog: mockAddLog,
            executeInsertion: vi.fn(),
            executeMove: vi.fn(),
            executeAttack: vi.fn(),
            endTurn: vi.fn()
        }));

        act(() => {
            result.current.processAI();
        });

        expect(mockSkipInsertion).toHaveBeenCalled();
    });
});
