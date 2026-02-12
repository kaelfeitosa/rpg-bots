import { GRID_SIZE, SHAPES } from '../constants/gameConstants';

export const rotateShape = (shape) => {
    const rotations = Math.floor(Math.random() * 4);
    let currentShape = [...shape];

    for (let i = 0; i < rotations; i++) {
        currentShape = currentShape.map(s => ({
            r: s.c,
            c: -s.r
        }));
    }

    // Normaliza para não ter coordenadas negativas
    const minR = Math.min(...currentShape.map(s => s.r));
    const minC = Math.min(...currentShape.map(s => s.c));

    return currentShape.map(s => ({
        r: s.r - minR,
        c: s.c - minC
    }));
};

export const createUnit = (id, owner, type, hp, atk, state = 'AVAILABLE', pos = null) => ({
    id,
    owner,
    type,
    hp,
    atk,
    state,
    pos,
    shape: rotateShape(SHAPES[type] || SHAPES.SOLDIER),
    justInserted: false,
    hasActed: false
});

export const getUnitCells = (unit, position) => {
    if (!position) return [];
    return unit.shape.map(offset => ({
        r: position.r + offset.r,
        c: position.c + offset.c
    }));
};

export const isValidCoord = (r, c) => r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE;

export const checkCollision = (cells, units, ignoreUnitId = null) => {
    const activeUnits = units.filter(u => u.state === 'IN_FIELD' && u.id !== ignoreUnitId);

    for (let cell of cells) {
        if (!isValidCoord(cell.r, cell.c)) return true;
        for (let unit of activeUnits) {
            const unitCells = getUnitCells(unit, unit.pos);
            if (unitCells.some(uc => uc.r === cell.r && uc.c === cell.c)) return true;
        }
    }
    return false;
};

export const getUnitAt = (r, c, units) => {
    const activeUnits = units.filter(u => u.state === 'IN_FIELD');
    return activeUnits.find(unit => {
        const cells = getUnitCells(unit, unit.pos);
        return cells.some(cell => cell.r === r && cell.c === c);
    });
};
