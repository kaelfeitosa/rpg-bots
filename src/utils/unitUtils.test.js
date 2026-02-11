import { describe, it, expect } from 'vitest';
import { isValidCoord, getUnitCells, checkCollision } from '../utils/unitUtils';
import { GRID_SIZE } from '../constants/gameConstants';

describe('unitUtils - Coordinate Validation', () => {
    it('should return true for valid coordinates', () => {
        expect(isValidCoord(0, 0)).toBe(true);
        expect(isValidCoord(GRID_SIZE - 1, GRID_SIZE - 1)).toBe(true);
        expect(isValidCoord(1, 1)).toBe(true);
    });

    it('should return false for out of bounds coordinates', () => {
        expect(isValidCoord(-1, 0)).toBe(false);
        expect(isValidCoord(0, -1)).toBe(false);
        expect(isValidCoord(GRID_SIZE, 0)).toBe(false);
        expect(isValidCoord(0, GRID_SIZE)).toBe(false);
    });
});

describe('unitUtils - Unit Cell Generation', () => {
    it('should generate correct cells based on shape and position', () => {
        const unit = {
            shape: [{ r: 0, c: 0 }, { r: 0, c: 1 }]
        };
        const pos = { r: 1, c: 1 };
        const cells = getUnitCells(unit, pos);

        expect(cells).toHaveLength(2);
        expect(cells).toContainEqual({ r: 1, c: 1 });
        expect(cells).toContainEqual({ r: 1, c: 2 });
    });

    it('should return empty array if position is null', () => {
        const unit = { shape: [{ r: 0, c: 0 }] };
        expect(getUnitCells(unit, null)).toEqual([]);
    });
});

describe('unitUtils - Collision Detection', () => {
    const mockUnits = [
        {
            id: 'u1',
            state: 'IN_FIELD',
            pos: { r: 0, c: 0 },
            shape: [{ r: 0, c: 0 }]
        }
    ];

    it('should return true if cells are out of bounds', () => {
        const cells = [{ r: -1, c: 0 }];
        expect(checkCollision(cells, mockUnits)).toBe(true);
    });

    it('should return true if cells collide with existing units', () => {
        const cells = [{ r: 0, c: 0 }];
        expect(checkCollision(cells, mockUnits)).toBe(true);
    });

    it('should return false if there is no collision', () => {
        const cells = [{ r: 1, c: 1 }];
        expect(checkCollision(cells, mockUnits)).toBe(false);
    });

    it('should ignore collision if unitId matches ignoreUnitId', () => {
        const cells = [{ r: 0, c: 0 }];
        expect(checkCollision(cells, mockUnits, 'u1')).toBe(false);
    });
});
