import { Shield, Sword, Footprints, Target } from 'lucide-react';

export const GRID_SIZE = 3;
export const AI_DELAY_MS = 1000;

export const PLAYERS = {
    p1: {
        name: 'Jogador 1',
        baseColor: 'bg-indigo-600',
        border: 'border-indigo-200',
        text: 'text-indigo-100',
        classColors: {
            SOLDIER: 'bg-indigo-500',
            TANK: 'bg-slate-700',
            LANCER: 'bg-indigo-400',
            SCOUT: 'bg-blue-400'
        }
    },
    p2: {
        name: 'IA Tática',
        baseColor: 'bg-rose-600',
        border: 'border-rose-200',
        text: 'text-rose-100',
        classColors: {
            SOLDIER: 'bg-rose-500',
            TANK: 'bg-slate-800',
            LANCER: 'bg-rose-400',
            SCOUT: 'bg-orange-400'
        }
    },
    NEUTRAL: { name: 'Obstáculo', baseColor: 'bg-slate-400', border: 'border-slate-300' }
};

export const SHAPES = {
    SOLDIER: [{ r: 0, c: 0 }],
    TANK: [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 1, c: 0 }, { r: 1, c: 1 }],
    LANCER: [{ r: 0, c: 0 }, { r: 1, c: 0 }],
    SCOUT: [{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 1, c: 1 }], // L-Shape
    OBSTACLE: [{ r: 0, c: 0 }]
};

export const ICONS = {
    SOLDIER: Sword,
    TANK: Shield,
    LANCER: Footprints,
    SCOUT: Target
};
