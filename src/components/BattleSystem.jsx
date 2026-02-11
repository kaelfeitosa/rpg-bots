import React, { useState, useEffect, useCallback } from 'react';
import { Shield, Sword, Footprints, AlertCircle, Play, X, Cpu, Mountain, Zap, Target, User } from 'lucide-react';

// --- CONFIGURAÇÃO E CONSTANTES ---
const GRID_SIZE = 3;
const AI_DELAY_MS = 1000; // Um pouco mais lento para você ver o que a IA fez

const PLAYERS = {
    p1: {
        id: 'p1',
        name: 'Você (Humano)', // Alterado para Humano
        baseColor: 'bg-indigo-500',
        border: 'border-indigo-700',
        text: 'text-indigo-50',
        classColors: {
            SOLDIER: 'bg-indigo-500',
            TANK: 'bg-indigo-700',
            LANCER: 'bg-indigo-400',
            SCOUT: 'bg-indigo-300',
        }
    },
    p2: {
        id: 'p2',
        name: 'IA Tática', // IA "Inteligente"
        baseColor: 'bg-rose-500',
        border: 'border-rose-700',
        text: 'text-rose-50',
        classColors: {
            SOLDIER: 'bg-rose-500',
            TANK: 'bg-rose-700',
            LANCER: 'bg-rose-400',
            SCOUT: 'bg-rose-300',
        }
    },
    NEUTRAL: {
        id: 'neutral',
        name: 'Cenário',
        baseColor: 'bg-stone-500',
        border: 'border-stone-600',
        text: 'text-stone-100',
        classColors: {
            OBSTACLE: 'bg-stone-500'
        }
    }
};

const SHAPES = {
    SOLDIER: [{ r: 0, c: 0 }],
    TANK: [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 1, c: 0 }, { r: 1, c: 1 }],
    LANCER: [{ r: 0, c: 0 }, { r: 1, c: 0 }],
    SCOUT: [{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 1, c: 1 }], // Formato L de 3 quadrados
    OBSTACLE: [{ r: 0, c: 0 }],
};

const ICONS = {
    SOLDIER: Sword,
    TANK: Shield,
    LANCER: Zap,
    SCOUT: Footprints,
    OBSTACLE: Mountain
};

// --- HELPERS DE FORMA ---
const rotateShape = (shape, rotations) => {
    let newShape = [...shape];
    for (let i = 0; i < rotations; i++) {
        newShape = newShape.map(p => ({ r: p.c, c: -p.r }));
    }
    // Normalizar para que o mínimo r e c sejam 0
    const minR = Math.min(...newShape.map(p => p.r));
    const minC = Math.min(...newShape.map(p => p.c));
    return newShape.map(p => ({ r: p.r - minR, c: p.c - minC }));
};

// --- ESTADO INICIAL ---
const createUnit = (id, owner, type, hp, atk, state = 'AVAILABLE', pos = null) => {
    const defaultShape = SHAPES[type] || SHAPES.SOLDIER;
    const rotations = owner === 'NEUTRAL' ? 0 : Math.floor(Math.random() * 4);
    return {
        id,
        owner,
        type,
        shape: rotateShape(defaultShape, rotations),
        hp,
        maxHp: hp,
        atk,
        state,
        pos,
        justInserted: false
    };
};

const INITIAL_STATE = {
    turnPlayer: 'p1',
    phase: 'INSERTION',
    turnCount: 1,
    winner: null,
    logs: ['Batalha Iniciada. Você começa!'],

    units: [
        // --- CENÁRIO DESTRUTÍVEL ---
        createUnit('obs_1', 'NEUTRAL', 'OBSTACLE', 5, 0, 'IN_FIELD', { r: Math.floor(GRID_SIZE / 2), c: Math.floor(GRID_SIZE / 2) }),
        createUnit('obs_2', 'NEUTRAL', 'OBSTACLE', 4, 0, 'IN_FIELD', { r: 0, c: GRID_SIZE - 1 }),
        createUnit('obs_3', 'NEUTRAL', 'OBSTACLE', 4, 0, 'IN_FIELD', { r: GRID_SIZE - 1, c: 0 }),

        // --- JOGADOR 1 (HUMANO) ---
        createUnit('p1_s1', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_s2', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_s3', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_s4', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_s5', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_s6', 'p1', 'SOLDIER', 3, 1),
        createUnit('p1_t1', 'p1', 'TANK', 8, 2),
        createUnit('p1_t2', 'p1', 'TANK', 8, 2),
        createUnit('p1_t3', 'p1', 'TANK', 8, 2),
        createUnit('p1_l1', 'p1', 'LANCER', 5, 2),
        createUnit('p1_l2', 'p1', 'LANCER', 5, 2),
        createUnit('p1_l3', 'p1', 'LANCER', 5, 2),
        createUnit('p1_sc1', 'p1', 'SCOUT', 4, 2),
        createUnit('p1_sc2', 'p1', 'SCOUT', 4, 2),

        // --- JOGADOR 2 (IA) ---
        createUnit('p2_s1', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_s2', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_s3', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_s4', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_s5', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_s6', 'p2', 'SOLDIER', 3, 1),
        createUnit('p2_t1', 'p2', 'TANK', 8, 2),
        createUnit('p2_t2', 'p2', 'TANK', 8, 2),
        createUnit('p2_t3', 'p2', 'TANK', 8, 2),
        createUnit('p2_l1', 'p2', 'LANCER', 5, 2),
        createUnit('p2_l2', 'p2', 'LANCER', 5, 2),
        createUnit('p2_l3', 'p2', 'LANCER', 5, 2),
        createUnit('p2_sc1', 'p2', 'SCOUT', 4, 2),
        createUnit('p2_sc2', 'p2', 'SCOUT', 4, 2),
    ]
};

export default function BattleSystem() {
    const [gameState, setGameState] = useState(INITIAL_STATE);
    const [selectedUnitId, setSelectedUnitId] = useState(null);

    // --- HELPERS ESPACIAIS ---
    const getUnitCells = useCallback((unit, position) => {
        if (!position) return [];
        return unit.shape.map(offset => ({
            r: position.r + offset.r,
            c: position.c + offset.c
        }));
    }, []);

    const isValidCoord = (r, c) => r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE;

    const checkCollision = useCallback((cells, ignoreUnitId = null) => {
        const activeUnits = gameState.units.filter(u => u.state === 'IN_FIELD' && u.id !== ignoreUnitId);

        for (let cell of cells) {
            if (!isValidCoord(cell.r, cell.c)) return true;
            for (let unit of activeUnits) {
                const unitCells = getUnitCells(unit, unit.pos);
                if (unitCells.some(uc => uc.r === cell.r && uc.c === cell.c)) return true;
            }
        }
        return false;
    }, [gameState.units, getUnitCells]);

    const getUnitAt = (r, c) => {
        const activeUnits = gameState.units.filter(u => u.state === 'IN_FIELD');
        return activeUnits.find(unit => {
            const cells = getUnitCells(unit, unit.pos);
            return cells.some(cell => cell.r === r && cell.c === c);
        });
    };

    // --- ACTIONS ---
    const addLog = (msg) => {
        setGameState(prev => ({
            ...prev,
            logs: [`[T${prev.turnCount}] ${msg}`, ...prev.logs].slice(0, 50)
        }));
    };

    const checkWinCondition = (currentUnits) => {
        const p1Field = currentUnits.some(u => u.owner === 'p1' && u.state === 'IN_FIELD');
        const p1Avail = currentUnits.some(u => u.owner === 'p1' && u.state === 'AVAILABLE');
        const p2Field = currentUnits.some(u => u.owner === 'p2' && u.state === 'IN_FIELD');
        const p2Avail = currentUnits.some(u => u.owner === 'p2' && u.state === 'AVAILABLE');

        if (!p1Field && !p1Avail) return 'p2';
        if (!p2Field && !p2Avail) return 'p1';
        return null;
    };

    const endTurn = useCallback(() => {
        setGameState(prev => {
            const nextPlayer = prev.turnPlayer === 'p1' ? 'p2' : 'p1';
            const nextTurnCount = nextPlayer === 'p1' ? prev.turnCount + 1 : prev.turnCount;
            const updatedUnits = prev.units.map(u => ({ ...u, justInserted: false }));

            return {
                ...prev,
                turnPlayer: nextPlayer,
                turnCount: nextTurnCount,
                phase: 'INSERTION',
                units: updatedUnits,
                logs: [`Vez de ${PLAYERS[nextPlayer].name}`, ...prev.logs].slice(0, 50)
            };
        });
        setSelectedUnitId(null);
    }, []);

    const executeInsertion = useCallback((unitId, r, c) => {
        setGameState(prev => {
            const unit = prev.units.find(u => u.id === unitId);
            const updatedUnits = prev.units.map(u =>
                u.id === unitId
                    ? { ...u, state: 'IN_FIELD', pos: { r, c }, justInserted: true }
                    : u
            );
            return {
                ...prev,
                units: updatedUnits,
                phase: 'ACTION',
                logs: [`${PLAYERS[prev.turnPlayer].name} inseriu ${unit.type}`, ...prev.logs].slice(0, 50)
            };
        });
    }, []);

    const skipInsertion = useCallback(() => {
        setGameState(prev => ({
            ...prev,
            phase: 'ACTION',
            logs: [`${PLAYERS[prev.turnPlayer].name} pulou inserção`, ...prev.logs].slice(0, 50)
        }));
    }, []);

    const executeMove = useCallback((unitId, r, c) => {
        setGameState(prev => {
            const unit = prev.units.find(u => u.id === unitId);
            const updatedUnits = prev.units.map(u =>
                u.id === unitId ? { ...u, pos: { r, c } } : u
            );
            return { ...prev, units: updatedUnits, logs: [`${unit.type} moveu para [${r},${c}]`, ...prev.logs].slice(0, 50) };
        });
        // Se for IA, espera; se for Humano, o delay visual é tratado depois
        if (gameState.turnPlayer === 'p2') {
            setTimeout(endTurn, 100);
        } else {
            endTurn();
        }
    }, [endTurn, gameState.turnPlayer]);

    const executeAttack = useCallback((attackerId, targetId) => {
        setGameState(prev => {
            const attacker = prev.units.find(u => u.id === attackerId);
            const target = prev.units.find(u => u.id === targetId);

            let msg = `${attacker.type} ataca ${target.type} (${target.hp} - ${attacker.atk})`;
            let killed = false;

            const updatedUnits = prev.units.map(u => {
                if (u.id === targetId) {
                    const newHp = u.hp - attacker.atk;
                    if (newHp <= 0) {
                        killed = true;
                        return { ...u, hp: 0, state: 'REMOVED', pos: null };
                    }
                    return { ...u, hp: newHp };
                }
                return u;
            });

            if (killed) {
                msg += target.owner === 'NEUTRAL' ? " -> DESTRUÍDO!" : " -> ELIMINADO!";
            }

            const winner = checkWinCondition(updatedUnits);
            if (winner) msg += ` VITÓRIA: ${PLAYERS[winner].name}`;

            return {
                ...prev,
                units: updatedUnits,
                winner: winner,
                logs: [msg, ...prev.logs].slice(0, 50)
            };
        });

        setGameState(currentState => {
            if (!currentState.winner) {
                if (currentState.turnPlayer === 'p2') setTimeout(endTurn, 100);
                else endTurn();
            }
            return currentState;
        });
    }, [endTurn, gameState.turnPlayer]); // Adicione gameState.turnPlayer às dependências

    // --- INTERAÇÃO HUMANA (JOGADOR 1) ---
    const handleBankClick = (unit) => {
        if (gameState.turnPlayer !== 'p1') return;
        if (gameState.phase !== 'INSERTION') return;

        if (selectedUnitId === unit.id) setSelectedUnitId(null);
        else setSelectedUnitId(unit.id);
    };

    const handleGridClick = (r, c) => {
        if (gameState.winner || gameState.turnPlayer !== 'p1') return;

        const clickedUnit = getUnitAt(r, c);
        const selectedUnit = gameState.units.find(u => u.id === selectedUnitId);

        // FASE 1: INSERÇÃO
        if (gameState.phase === 'INSERTION') {
            if (selectedUnit && selectedUnit.state === 'AVAILABLE') {
                const shapeCells = getUnitCells(selectedUnit, { r, c });
                if (!checkCollision(shapeCells)) {
                    executeInsertion(selectedUnit.id, r, c);
                    setSelectedUnitId(null);
                } else {
                    addLog("Posição inválida!");
                }
            }
            return;
        }

        // FASE 2: AÇÃO
        if (gameState.phase === 'ACTION') {
            // Se não tem nada selecionado, seleciona unidade própria para agir
            if (!selectedUnit) {
                if (clickedUnit && clickedUnit.owner === 'p1' && !clickedUnit.justInserted) {
                    setSelectedUnitId(clickedUnit.id);
                }
                return;
            }

            // Se já tem unidade selecionada...
            if (selectedUnit.state === 'IN_FIELD') {
                // Clicou no mesmo -> Deseleciona
                if (clickedUnit && clickedUnit.id === selectedUnit.id) {
                    setSelectedUnitId(null);
                    return;
                }

                // Clicou em Inimigo ou Obstáculo -> ATAQUE
                if (clickedUnit && clickedUnit.owner !== 'p1') {
                    executeAttack(selectedUnit.id, clickedUnit.id);
                    setSelectedUnitId(null);
                    return;
                }

                // Clicou em Vazio -> MOVIMENTO
                if (!clickedUnit) {
                    const shapeCells = getUnitCells(selectedUnit, { r, c });
                    if (!checkCollision(shapeCells, selectedUnit.id)) {
                        executeMove(selectedUnit.id, r, c);
                        setSelectedUnitId(null);
                    } else {
                        addLog("Movimento bloqueado!");
                    }
                }
            }
        }
    };

    // --- IA INTELIGENTE (JOGADOR 2) ---
    useEffect(() => {
        if (gameState.winner || gameState.turnPlayer !== 'p2') return;

        const aiTimer = setTimeout(() => {
            const currentPlayer = 'p2';
            const enemyPlayer = 'p1';

            // 1. FASE DE INSERÇÃO (IA ESTRATÉGICA)
            if (gameState.phase === 'INSERTION') {
                const availableUnits = gameState.units.filter(u => u.owner === currentPlayer && u.state === 'AVAILABLE')
                    .sort((a, b) => (b.hp + b.atk) - (a.hp + a.atk));

                const enemyUnits = gameState.units.filter(u => u.owner === enemyPlayer && u.state === 'IN_FIELD');
                let insertionFound = false;

                for (const unit of availableUnits) {
                    // Encontra todas as posições válidas para ESTA unidade
                    let validPositions = [];
                    for (let r = 0; r < GRID_SIZE; r++) {
                        for (let c = 0; c < GRID_SIZE; c++) {
                            const cells = getUnitCells(unit, { r, c });
                            if (!checkCollision(cells)) {
                                let score = 0;
                                if (enemyUnits.length > 0) {
                                    enemyUnits.forEach(e => {
                                        const dist = Math.abs(e.pos.r - r) + Math.abs(e.pos.c - c);
                                        score += (GRID_SIZE * 2) - dist;
                                    });
                                } else {
                                    // Se não tem inimigos, prefere cantos opostos ou posições avançadas
                                    score = (currentPlayer === 'p2' ? r : (GRID_SIZE - 1 - r));
                                }
                                validPositions.push({ r, c, score });
                            }
                        }
                    }

                    if (validPositions.length > 0) {
                        validPositions.sort((a, b) => b.score - a.score);
                        const targetPos = validPositions[0];
                        addLog(`IA posicionando ${unit.type}...`);
                        executeInsertion(unit.id, targetPos.r, targetPos.c);
                        insertionFound = true;
                        break; // Inseriu uma, encerra o turno de inserção
                    }
                    // Se não coube ESTA unidade, tenta a próxima no loop
                }

                if (!insertionFound) {
                    addLog("IA sem movimentos de inserção possíveis, pulando...");
                    skipInsertion();
                }
            }

            // 2. FASE DE AÇÃO (IA TÁTICA COM MOVIMENTO)
            else if (gameState.phase === 'ACTION') {
                const myUnits = gameState.units.filter(u => u.owner === currentPlayer && u.state === 'IN_FIELD' && !u.justInserted);
                const enemies = gameState.units.filter(u => u.owner === enemyPlayer && u.state === 'IN_FIELD');

                if (myUnits.length === 0) {
                    endTurn();
                    return;
                }

                // Ordem de prioridade: Atacar > Mover > Passar

                // Tenta encontrar um ataque imediato para QUALQUER unidade minha
                for (const attacker of myUnits) {
                    const adjacentEnemies = enemies.filter(e => {
                        // Verifica se alguma célula do atacante está adjacente a alguma célula do inimigo
                        const attackerCells = getUnitCells(attacker, attacker.pos);
                        const enemyCells = getUnitCells(e, e.pos);
                        return attackerCells.some(ac =>
                            enemyCells.some(ec => Math.abs(ac.r - ec.r) + Math.abs(ac.c - ec.c) === 1)
                        );
                    });

                    if (adjacentEnemies.length > 0) {
                        // Prioriza quem pode matar
                        const killable = adjacentEnemies.find(e => e.hp <= attacker.atk);
                        const target = killable || adjacentEnemies[0];
                        addLog(`IA identificou alvo: ${target.type}`);
                        executeAttack(attacker.id, target.id);
                        return;
                    }
                }

                // Se não atacou, tenta mover a unidade mais forte em direção ao inimigo mais próximo
                if (enemies.length > 0) {
                    const mover = myUnits.sort((a, b) => (b.hp + b.atk) - (a.hp + a.atk))[0];
                    const closestEnemy = enemies.sort((a, b) => {
                        const distA = Math.abs(a.pos.r - mover.pos.r) + Math.abs(a.pos.c - mover.pos.c);
                        const distB = Math.abs(b.pos.r - mover.pos.r) + Math.abs(b.pos.c - mover.pos.c);
                        return distA - distB;
                    })[0];

                    // Tenta mover em direção ao inimigo (cima, baixo, esquerda, direita)
                    const directions = [
                        { r: 1, c: 0 }, { r: -1, c: 0 }, { r: 0, c: 1 }, { r: 0, c: -1 }
                    ];

                    let bestMove = null;
                    let minDist = Math.abs(closestEnemy.pos.r - mover.pos.r) + Math.abs(closestEnemy.pos.c - mover.pos.c);

                    for (const dir of directions) {
                        const newR = mover.pos.r + dir.r;
                        const newC = mover.pos.c + dir.c;

                        if (newR >= 0 && newR < GRID_SIZE && newC >= 0 && newC < GRID_SIZE) {
                            const newCells = getUnitCells(mover, { r: newR, c: newC });
                            if (!checkCollision(newCells, mover.id)) {
                                const dist = Math.abs(closestEnemy.pos.r - newR) + Math.abs(closestEnemy.pos.c - newC);
                                if (dist < minDist) {
                                    minDist = dist;
                                    bestMove = { r: newR, c: newC };
                                }
                            }
                        }
                    }

                    if (bestMove) {
                        addLog(`IA aproximando ${mover.type} do inimigo...`);
                        executeMove(mover.id, bestMove.r, bestMove.c);
                    } else {
                        addLog("IA aguardando oportunidade melhor.");
                        endTurn();
                    }
                } else {
                    endTurn();
                }
            }

        }, AI_DELAY_MS);

        return () => clearTimeout(aiTimer);
    }, [gameState, checkCollision, endTurn, executeInsertion, skipInsertion, executeMove, executeAttack, getUnitCells, addLog]);

    // --- RENDERIZADORES ---

    const renderCell = (r, c) => {
        const unit = getUnitAt(r, c);
        let cellClass = `w-full h-full aspect-square flex items-center justify-center relative transition-all duration-300 overflow-hidden cursor-pointer`;
        let content = null;

        if (unit) {
            const playerCfg = PLAYERS[unit.owner];
            if (playerCfg) {
                const unitColor = playerCfg.classColors?.[unit.type] || playerCfg.baseColor;
                cellClass += ` ${unitColor} ${unit.justInserted ? 'opacity-80' : ''} shadow-md z-10`;

                const isNeighborSameUnit = (nr, nc) => {
                    const neighbor = getUnitAt(nr, nc);
                    return neighbor && neighbor.id === unit.id;
                };

                const borderClasses = [
                    !isNeighborSameUnit(r - 1, c) ? 'border-t-2 border-white/90' : '',
                    !isNeighborSameUnit(r + 1, c) ? 'border-b-2 border-white/90' : '',
                    !isNeighborSameUnit(r, c - 1) ? 'border-l-2 border-white/90' : '',
                    !isNeighborSameUnit(r, c + 1) ? 'border-r-2 border-white/90' : '',
                ].join(' ');

                cellClass += ` ${borderClasses}`;

                if (selectedUnitId === unit.id) {
                    cellClass += ` ring-4 ring-yellow-400 z-20`;
                }
            }

            if (unit.pos.r === r && unit.pos.c === c) {
                const UnitIcon = ICONS[unit.type] || Target;

                content = (
                    <div className={`flex flex-col items-center justify-center w-full h-full ${playerCfg.text || 'text-white'}`}>
                        <div className="relative transform transition-transform">
                            <UnitIcon size={28} strokeWidth={2.5} className="drop-shadow-md" />
                        </div>

                        {unit.owner !== 'NEUTRAL' && (
                            <div className="flex gap-1.5 mt-0.5 bg-black/30 px-1.5 py-0.5 rounded-md backdrop-blur-sm">
                                <div className="flex items-center gap-0.5">
                                    <Shield size={10} className="text-emerald-300" />
                                    <span className="text-[10px] font-bold leading-none">{unit.hp}</span>
                                </div>
                                <div className="w-px h-2.5 bg-white/30"></div>
                                <div className="flex items-center gap-0.5">
                                    <Sword size={10} className="text-amber-300" />
                                    <span className="text-[10px] font-bold leading-none">{unit.atk}</span>
                                </div>
                            </div>
                        )}
                        {unit.owner === 'NEUTRAL' && (
                            <span className="text-[10px] font-bold mt-1 bg-black/20 px-1 rounded">{unit.hp}</span>
                        )}
                    </div>
                );
            }
        } else {
            cellClass += ` bg-white border border-slate-200 hover:bg-slate-50`;
        }

        return (
            <div
                key={`${r}-${c}`}
                className={cellClass}
                onClick={() => handleGridClick(r, c)}
            >
                {content}
            </div>
        );
    };

    const renderUnitList = (owner) => {
        const availableUnits = gameState.units.filter(u => u.owner === owner && u.state === 'AVAILABLE');
        const isCurrentPlayer = gameState.turnPlayer === owner;

        availableUnits.sort((a, b) => a.type.localeCompare(b.type));

        return (
            <div className={`p-3 rounded-xl border-2 transition-all duration-300 ${isCurrentPlayer ? PLAYERS[owner].border + ' bg-white shadow-md' : 'border-transparent bg-transparent opacity-40'}`}>
                <h3 className="font-bold mb-2 flex items-center gap-2 text-xs uppercase tracking-wide text-gray-700">
                    <div className={`w-2 h-2 rounded-full ${PLAYERS[owner].baseColor}`}></div>
                    {PLAYERS[owner].name}
                    {isCurrentPlayer && (owner === 'p1' ? <User size={14} className="text-indigo-500" /> : <Cpu size={14} className="animate-spin text-rose-500" />)}
                </h3>
                <div className="flex flex-wrap gap-1">
                    {availableUnits.map(u => {
                        const UnitIcon = ICONS[u.type] || Target;
                        const unitColor = PLAYERS[owner].classColors?.[u.type] || 'bg-gray-100';
                        const textColor = PLAYERS[owner].classColors ? 'text-white' : 'text-gray-600';
                        const isSelected = selectedUnitId === u.id;

                        // Calcula as dimensões do formato para a mini-grade
                        const maxR = Math.max(...u.shape.map(s => s.r));
                        const maxC = Math.max(...u.shape.map(s => s.c));
                        const rows = maxR + 1;
                        const cols = maxC + 1;

                        return (
                            <button
                                key={u.id}
                                onClick={() => handleBankClick(u)}
                                disabled={owner !== 'p1'}
                                title={`${u.type} (HP: ${u.hp}, ATK: ${u.atk})`}
                                className={`
                                    relative p-2 rounded-lg border transition-all duration-200 flex flex-col items-center gap-2 min-w-[64px]
                                    ${isSelected ? 'ring-2 ring-yellow-400 scale-105 z-10 shadow-lg bg-yellow-50/10' : 'border-slate-100 bg-slate-50/30'}
                                    ${owner === 'p1' ? 'hover:bg-white hover:border-slate-200 hover:scale-105 cursor-pointer' : 'cursor-default opacity-80'}
                                `}
                            >
                                <div
                                    className="grid gap-0.5"
                                    style={{
                                        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                                        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`
                                    }}
                                >
                                    {Array.from({ length: rows }).map((_, r) => (
                                        Array.from({ length: cols }).map((_, c) => {
                                            const isOccupied = u.shape.some(s => s.r === r && s.c === c);
                                            return (
                                                <div
                                                    key={`${r}-${c}`}
                                                    className={`
                                                        w-8 h-8 rounded-md flex items-center justify-center
                                                        ${isOccupied ? unitColor : 'bg-transparent'}
                                                    `}
                                                >
                                                    {isOccupied && r === 0 && c === 0 && (
                                                        <UnitIcon size={18} className={`${textColor} opacity-90`} />
                                                    )}
                                                </div>
                                            );
                                        })
                                    ))}
                                </div>

                                {/* Stats below the mini-grid */}
                                <div className="flex gap-2 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-inner w-full justify-center">
                                    <div className="flex items-center gap-1 border-r border-slate-600 pr-1.5">
                                        <Shield size={10} className="text-emerald-400" />
                                        <span>{u.hp}</span>
                                    </div>
                                    <div className="flex items-center gap-1 pl-0.5">
                                        <Sword size={10} className="text-amber-400" />
                                        <span>{u.atk}</span>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                    {availableUnits.length === 0 && <span className="text-[10px] text-gray-400">Vazio</span>}
                </div>

                {/* Botão de Pular Inserção */}
                {isCurrentPlayer && owner === 'p1' && gameState.phase === 'INSERTION' && (
                    <button
                        onClick={skipInsertion}
                        className="mt-2 w-full text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 py-1 rounded border border-slate-300"
                    >
                        Pular Inserção
                    </button>
                )}

                {/* --- NOVO: Botão de Passar Vez --- */}
                {isCurrentPlayer && owner === 'p1' && gameState.phase === 'ACTION' && (
                    <button
                        onClick={endTurn}
                        className="mt-2 w-full text-[10px] bg-amber-100 hover:bg-amber-200 text-amber-800 py-1 rounded border border-amber-300 font-bold"
                    >
                        Passar Vez (Finalizar)
                    </button>
                )}
            </div>
        );
    };

    return (
        <div className="flex flex-col h-screen bg-slate-100 font-sans text-slate-800 overflow-hidden">

            {/* TOP HEADER */}
            <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm z-20">
                <div className="flex items-center gap-4">
                    <h1 className="text-xl font-black text-slate-800 tracking-tighter">TACTICAL BATTLE</h1>
                    <div className="h-4 w-px bg-slate-300 hidden md:block"></div>
                    <div className="hidden md:flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Status do Turno:</span>
                        <div className={`px-3 py-0.5 rounded-full text-[11px] font-black text-white shadow-sm transition-colors duration-500 ${PLAYERS[gameState.turnPlayer].baseColor}`}>
                            {gameState.winner ? 'Batalha Encerrada' : (gameState.phase === 'INSERTION' ? 'INSERÇÃO' : 'AÇÃO')}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    {gameState.winner ? (
                        <div className="flex items-center gap-3 animate-pulse">
                            <span className="font-bold text-amber-600">🏆 {PLAYERS[gameState.winner].name} VENCEU!</span>
                            <button onClick={() => setGameState(INITIAL_STATE)} className="bg-slate-800 text-white px-3 py-1 rounded text-xs font-bold hover:bg-slate-700 transition-colors">Reiniciar</button>
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-col items-end">
                                <span className="text-[9px] font-bold text-slate-400 leading-none">RODADA</span>
                                <span className="text-lg font-black text-slate-700 tabular-nums">{gameState.turnCount}</span>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-[9px] font-bold text-slate-400 leading-none">JOGANDO AGORA</span>
                                <span className="text-sm font-black text-slate-700 flex items-center gap-2">
                                    {PLAYERS[gameState.turnPlayer].name}
                                    {gameState.turnPlayer === 'p1' ? <User size={16} className="text-indigo-500" /> : <Cpu size={16} className="text-rose-500 animate-pulse" />}
                                </span>
                            </div>
                        </>
                    )}
                </div>
            </header>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 flex flex-col md:flex-row p-4 gap-4 overflow-hidden">

                {/* LEFT Column: P1 Bench */}
                <aside className="w-full md:w-[450px] flex flex-col gap-3 min-w-0">
                    <div className="flex-1 overflow-y-auto">
                        {renderUnitList('p1')}
                    </div>
                    <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3 text-center">
                        <p className="text-[10px] text-indigo-700 font-bold uppercase tracking-wider mb-1">Seu Exército</p>
                        <p className="text-[11px] text-indigo-500 italic">Posicione suas unidades estrategicamente no campo de batalha.</p>
                    </div>
                </aside>

                {/* CENTER: MASSIVE GRID + HUD */}
                <main className="flex-1 flex flex-col items-center justify-center gap-4 min-w-0 min-h-0">
                    <div className="flex-1 w-full h-full flex items-center justify-center bg-white/40 rounded-2xl shadow-inner border border-slate-200 p-1 relative overflow-hidden">
                        {/* Grid Background Decoration */}
                        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', size: '20px 20px' }}></div>

                        <div
                            className="relative z-10 grid gap-0 bg-white shadow-2xl rounded-sm border-2 border-white shrink-0"
                            style={{
                                gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
                                aspectRatio: '1/1',
                                width: 'min(100%, 100vh - 200px)', /* Tries to be big but respects viewport height minus header/hud */
                                height: 'auto',
                                maxWidth: '100%',
                                maxHeight: '100%',
                            }}
                        >
                            {Array.from({ length: GRID_SIZE }).map((_, r) => Array.from({ length: GRID_SIZE }).map((_, c) => renderCell(r, c)))}
                        </div>
                    </div>

                    {/* HUD / Action Hints Bar */}
                    {!gameState.winner && (
                        <div className="w-full max-w-[700px] bg-white border border-slate-200 shadow-sm rounded-xl px-4 py-3 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${gameState.turnPlayer === 'p1' ? 'bg-indigo-100 text-indigo-600' : 'bg-rose-100 text-rose-600'}`}>
                                    <Target size={18} />
                                </div>
                                <p className="text-xs font-medium text-slate-600 leading-tight">
                                    <span className="font-bold text-slate-800 block">Instrução:</span>
                                    {gameState.turnPlayer === 'p1'
                                        ? (gameState.phase === 'INSERTION' ? 'Selecione uma unidade do banco para inserir na grade.' : 'Clique em uma unidade para mover ou atacar inimigos adjacentes.')
                                        : 'Aguarde o processamento tático da Inteligência Artificial...'}
                                </p>
                            </div>
                            {gameState.turnPlayer === 'p1' && (
                                <div className="flex gap-2">
                                    {gameState.phase === 'INSERTION' && (
                                        <button onClick={skipInsertion} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-bold rounded-lg transition-colors">Pular Inserção</button>
                                    )}
                                    <button onClick={endTurn} className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold rounded-lg shadow-sm transition-colors">Passar Vez</button>
                                </div>
                            )}
                        </div>
                    )}
                </main>

                {/* RIGHT Column: IA Bench + Logs */}
                <aside className="w-full md:w-[450px] flex flex-col gap-4 min-w-0">
                    {/* IA Bench Section */}
                    <div className="flex-1 flex flex-col gap-2 overflow-hidden">
                        <div className="flex-1 overflow-y-auto">
                            {renderUnitList('p2')}
                        </div>
                        <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-3 text-center">
                            <p className="text-[10px] text-rose-700 font-bold uppercase tracking-wider">Inimigo</p>
                        </div>
                    </div>

                    {/* Logs Area Section */}
                    <div className="h-[250px] flex flex-col gap-2">
                        <div className="flex items-center justify-between px-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Relatório de Combate</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        </div>
                        <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-3 font-mono text-[10px] text-emerald-400 overflow-y-auto shadow-inner">
                            {gameState.logs.length === 0 ? (
                                <div className="text-slate-600 italic">Iniciando sistemas táticos...</div>
                            ) : (
                                gameState.logs.map((log, i) => (
                                    <div key={i} className="mb-1 border-b border-slate-800/50 pb-1 last:border-0 opacity-80">
                                        <span className="inline-block w-3 opacity-30 tracking-tighter">❯</span> {log}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
