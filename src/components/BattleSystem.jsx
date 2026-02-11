import React, { useState, useEffect, useCallback } from 'react';
import { Shield, Sword, Footprints, AlertCircle, Play, X, Cpu, Mountain, Zap, Target, User } from 'lucide-react';

// --- CONFIGURAÇÃO E CONSTANTES ---
const GRID_SIZE = 5;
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
    OBSTACLE: [{ r: 0, c: 0 }],
};

const ICONS = {
    SOLDIER: Sword,
    TANK: Shield,
    LANCER: Zap,
    OBSTACLE: Mountain
};

// --- ESTADO INICIAL ---
const createUnit = (id, owner, type, hp, atk, state = 'AVAILABLE', pos = null) => ({
    id,
    owner,
    type,
    shape: SHAPES[type],
    hp,
    maxHp: hp,
    atk,
    state,
    pos,
    justInserted: false
});

const INITIAL_STATE = {
    turnPlayer: 'p1',
    phase: 'INSERTION',
    turnCount: 1,
    winner: null,
    logs: ['Batalha Iniciada. Você começa!'],

    units: [
        // --- CENÁRIO DESTRUTÍVEL ---
        createUnit('obs_1', 'NEUTRAL', 'OBSTACLE', 5, 0, 'IN_FIELD', { r: 2, c: 2 }),
        createUnit('obs_2', 'NEUTRAL', 'OBSTACLE', 4, 0, 'IN_FIELD', { r: 1, c: 1 }),
        createUnit('obs_3', 'NEUTRAL', 'OBSTACLE', 4, 0, 'IN_FIELD', { r: 3, c: 3 }),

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

            // 1. FASE DE INSERÇÃO (IA)
            if (gameState.phase === 'INSERTION') {
                const availableUnits = gameState.units.filter(u => u.owner === currentPlayer && u.state === 'AVAILABLE');

                if (availableUnits.length > 0) {
                    // Escolhe unidade mais forte
                    const bestUnit = availableUnits.sort((a, b) => (b.hp + b.atk) - (a.hp + a.atk))[0];
                    let placed = false;

                    for (let i = 0; i < 50; i++) {
                        const r = Math.floor(Math.random() * GRID_SIZE);
                        const c = Math.floor(Math.random() * GRID_SIZE);
                        const cells = getUnitCells(bestUnit, { r, c });
                        if (!checkCollision(cells)) {
                            executeInsertion(bestUnit.id, r, c);
                            placed = true;
                            break;
                        }
                    }
                    if (!placed) skipInsertion();
                } else {
                    skipInsertion();
                }
            }

            // 2. FASE DE AÇÃO (IA TÁTICA)
            else if (gameState.phase === 'ACTION') {
                const myUnits = gameState.units.filter(u => u.owner === currentPlayer && u.state === 'IN_FIELD' && !u.justInserted);
                const enemies = gameState.units.filter(u => u.owner === enemyPlayer && u.state === 'IN_FIELD');
                const obstacles = gameState.units.filter(u => u.owner === 'NEUTRAL' && u.state === 'IN_FIELD');

                if (myUnits.length === 0) {
                    endTurn();
                    return;
                }

                // Heurística de Combate
                if (enemies.length > 0) {
                    const attacker = myUnits.reduce((prev, curr) => curr.atk > prev.atk ? curr : prev, myUnits[0]);

                    let target = enemies.find(e => e.hp <= attacker.atk);
                    if (!target) {
                        target = enemies.sort((a, b) => a.hp - b.hp)[0];
                    }

                    executeAttack(attacker.id, target.id);
                } else if (obstacles.length > 0) {
                    const attacker = myUnits[0];
                    const target = obstacles[0];
                    executeAttack(attacker.id, target.id);
                } else {
                    endTurn();
                }
            }

        }, AI_DELAY_MS);

        return () => clearTimeout(aiTimer);
    }, [gameState, checkCollision, endTurn, executeInsertion, skipInsertion, executeMove, executeAttack, getUnitCells]);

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
                            {unit.shape.length > 1 && (
                                <span className="absolute -top-1 -right-2 bg-white text-black text-[9px] px-1.5 rounded-full font-bold shadow-sm">
                                    {unit.shape.length}x
                                </span>
                            )}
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

                        return (
                            <button
                                key={u.id}
                                onClick={() => handleBankClick(u)}
                                disabled={owner !== 'p1'}
                                className={`
                    p-1 rounded border flex flex-col items-center w-8 shadow-sm transition-transform
                    ${unitColor} ${textColor}
                    ${isSelected ? 'ring-2 ring-yellow-400 scale-110 z-10' : 'border-gray-100'}
                    ${owner === 'p1' ? 'hover:scale-105 cursor-pointer' : 'cursor-default'}
                `}
                            >
                                <UnitIcon size={12} className="opacity-90" />
                                <span className="text-[8px] font-bold opacity-80 mt-0.5">{u.hp}</span>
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
        <div className="flex flex-col md:flex-row h-screen bg-slate-100 p-2 gap-2 font-sans text-slate-800 overflow-hidden">

            {/* LEFT: COMPACT INFO */}
            <div className="w-full md:w-64 flex flex-col gap-2">
                <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-200">
                    <h1 className="text-lg font-black text-slate-800 leading-none mb-1">TACTICAL BATTLE</h1>

                    {gameState.winner ? (
                        <div className="p-2 bg-amber-50 border border-amber-200 rounded text-center animate-bounce">
                            <span className="font-bold text-lg text-amber-600 block">🏆 {PLAYERS[gameState.winner].name} VENCEU!</span>
                            <button onClick={() => setGameState(INITIAL_STATE)} className="mt-2 w-full bg-slate-800 text-white py-1 rounded text-xs">Reiniciar</button>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs font-bold text-slate-400">TURNO {gameState.turnCount}</span>
                            <div className={`px-2 py-1 rounded text-xs font-bold text-white ${PLAYERS[gameState.turnPlayer].baseColor}`}>
                                {gameState.phase === 'INSERTION' ? 'INSERÇÃO' : 'AÇÃO'}
                            </div>
                        </div>
                    )}

                    {!gameState.winner && gameState.turnPlayer === 'p1' && (
                        <div className="mt-2 text-[10px] text-slate-500 italic bg-slate-50 p-1 rounded border border-slate-100">
                            {gameState.phase === 'INSERTION' ? 'Selecione uma unidade do banco para inserir.' : 'Selecione sua unidade para Mover ou Atacar.'}
                        </div>
                    )}
                </div>

                <div className="flex-1 bg-slate-900 text-emerald-400 p-3 rounded-lg font-mono text-[10px] overflow-y-auto border border-slate-800 shadow-inner">
                    {gameState.logs.map((log, i) => (
                        <div key={i} className="mb-1 border-b border-slate-800/50 pb-1 last:border-0 opacity-80">
                            {log}
                        </div>
                    ))}
                </div>
            </div>

            {/* CENTER: MASSIVE GRID */}
            <div className="flex-1 flex flex-col items-center justify-center bg-slate-200 rounded-lg shadow-inner border border-slate-300 p-2 relative overflow-hidden">
                <div
                    className="grid gap-0 bg-white shadow-xl"
                    style={{
                        gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
                        width: '100%',
                        maxWidth: '800px',
                        aspectRatio: '1/1'
                    }}
                >
                    {Array.from({ length: GRID_SIZE }).map((_, r) => Array.from({ length: GRID_SIZE }).map((_, c) => renderCell(r, c)))}
                </div>
            </div>

            {/* RIGHT: COMPACT ROSTERS */}
            <div className="w-full md:w-48 flex flex-col gap-2">
                {renderUnitList('p1')}
                {renderUnitList('p2')}
                <div className="flex-1 bg-white/50 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-xs text-center p-4">
                    <p>Área de Reservas</p>
                </div>
            </div>

        </div>
    );
}
