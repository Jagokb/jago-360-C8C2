import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gridPool } from "../data/projects";
import type { PoolCard } from "../data/projects";
import { ProjectCard } from "./ProjectCard";

interface GridCell {
  uid: string;
  card: PoolCard;
  gridX: number;
  gridY: number;
  currentX: number;
  currentY: number;
  z: number;
  targetZ: number;
}

interface GridMetrics {
  width: number;
  height: number;
  cardSize: number;
  gap: number;
  step: number;
  cols: number;
  rows: number;
  buffer: number;
  originY: number;
}

interface TileBlocks {
  cols: number;
  rows: number;
  layouts: PoolCard[][];
}

const BUFFER_CELLS = 3;
const TILE_BLOCK_COUNT = 4;
const KEYBOARD_PAN_SPEED = 0.62;

const initialOrder = [
  "interior-architecture-1",
  "idx-0",
  "capstone-new-jago-1",
  "philosophy-of-meaning-0",
  "uxui-spoons-0",
  "capstone-new-jago-3",
  "truthai-0",
  "bimun-esade-0",
  "capstone-new-jago-0",
  "mun-bfis-0",
  "bimun-esade-1",
  "mun-bfis-1",
  "interior-architecture-0",
  "truthai-1",
  "china-travel-guide-0",
  "capstone-new-jago-2",
  "capstone-new-jago-4",
  "capstone-new-jago-5",
];

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function mix(a: number, b: number, amount: number) {
  return a + (b - a) * amount;
}

function positiveModulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}

function cardSequence() {
  const byId = new Map(gridPool.map((card) => [card.cardId, card]));
  const preferred = initialOrder.flatMap((id) => {
    const card = byId.get(id);
    return card ? [card] : [];
  });
  const remaining = gridPool.filter((card) => !initialOrder.includes(card.cardId));
  return [...preferred, ...remaining];
}

function blockDimensions(cardCount: number) {
  const cols = Math.max(3, Math.ceil(Math.sqrt(cardCount * 1.7)));
  return {
    cols,
    rows: Math.max(1, Math.ceil(cardCount / cols)),
  };
}

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = Math.imul(value ^ (value >>> 15), 1 | value);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffledCards(cards: PoolCard[], seed: number) {
  const random = seededRandom(seed);
  const result = [...cards];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}

function buildCandidateLayout(cards: PoolCard[], cols: number, rows: number, seed: number) {
  const cellCount = cols * rows;
  const pool = Array.from({ length: cellCount }, (_, index) => cards[index % cards.length]);
  const candidates = shuffledCards(pool, seed);
  const layout: PoolCard[] = [];

  for (let index = 0; index < cellCount; index += 1) {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const left = col > 0 ? layout[index - 1]?.projectId : "";
    const above = row > 0 ? layout[index - cols]?.projectId : "";
    const choiceIndex = candidates.findIndex((card) => card.projectId !== left && card.projectId !== above);
    const [card] = candidates.splice(choiceIndex >= 0 ? choiceIndex : 0, 1);
    layout.push(card);
  }

  return layout;
}

function internalAdjacencyScore(layout: PoolCard[], cols: number, rows: number) {
  let score = 0;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const index = row * cols + col;
      const current = layout[index];
      const right = col < cols - 1 ? layout[index + 1] : null;
      const down = row < rows - 1 ? layout[index + cols] : null;
      if (right && right.projectId === current.projectId) score += 8;
      if (down && down.projectId === current.projectId) score += 8;
      if (right && right.cardId === current.cardId) score += 20;
      if (down && down.cardId === current.cardId) score += 20;
    }
  }

  return score;
}

function boundaryScore(layouts: PoolCard[][], cols: number, rows: number) {
  const horizontalPairs = [
    [0, 1],
    [1, 0],
    [2, 3],
    [3, 2],
  ];
  const verticalPairs = [
    [0, 2],
    [2, 0],
    [1, 3],
    [3, 1],
  ];
  let score = 0;

  horizontalPairs.forEach(([leftBlock, rightBlock]) => {
    for (let row = 0; row < rows; row += 1) {
      const left = layouts[leftBlock]?.[row * cols + cols - 1];
      const right = layouts[rightBlock]?.[row * cols];
      if (left && right && left.projectId === right.projectId) score += 12;
      if (left && right && left.cardId === right.cardId) score += 30;
    }
  });

  verticalPairs.forEach(([topBlock, bottomBlock]) => {
    for (let col = 0; col < cols; col += 1) {
      const top = layouts[topBlock]?.[(rows - 1) * cols + col];
      const bottom = layouts[bottomBlock]?.[col];
      if (top && bottom && top.projectId === bottom.projectId) score += 12;
      if (top && bottom && top.cardId === bottom.cardId) score += 30;
    }
  });

  return score;
}

function buildTileBlocks(cards: PoolCard[]): TileBlocks {
  if (cards.length === 0) {
    throw new Error("Project grid requires at least one card");
  }

  const { cols, rows } = blockDimensions(cards.length);
  let bestLayouts: PoolCard[][] | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let attempt = 0; attempt < 260; attempt += 1) {
    const layouts = Array.from({ length: TILE_BLOCK_COUNT }, (_, blockIndex) =>
      buildCandidateLayout(cards, cols, rows, 9137 + attempt * 97 + blockIndex * 193)
    );
    const score =
      layouts.reduce((total, layout) => total + internalAdjacencyScore(layout, cols, rows), 0) +
      boundaryScore(layouts, cols, rows);

    if (score < bestScore) {
      bestLayouts = layouts;
      bestScore = score;
      if (score === 0) break;
    }
  }

  return {
    cols,
    rows,
    layouts: bestLayouts ?? Array.from({ length: TILE_BLOCK_COUNT }, (_, blockIndex) => buildCandidateLayout(cards, cols, rows, blockIndex + 1)),
  };
}

function blockIndexFor(blockX: number, blockY: number) {
  return positiveModulo(blockX, 2) + positiveModulo(blockY, 2) * 2;
}

function cardForGridPosition(gridX: number, gridY: number, tileBlocks: TileBlocks) {
  const blockX = Math.floor(gridX / tileBlocks.cols);
  const blockY = Math.floor(gridY / tileBlocks.rows);
  const localX = positiveModulo(gridX, tileBlocks.cols);
  const localY = positiveModulo(gridY, tileBlocks.rows);
  const blockIndex = blockIndexFor(blockX, blockY);
  return tileBlocks.layouts[blockIndex][localY * tileBlocks.cols + localX];
}

function computeMetrics(width: number, height: number): GridMetrics {
  const cardSize = width <= 640 ? clamp(width * 0.36, 104, 138) : clamp(width * 0.223, 132, 170);
  const gap = width <= 640 ? 18 : 24;
  const step = cardSize + gap;
  const visibleCols = Math.max(1, Math.ceil(width / step) + 1);
  const visibleRows = Math.max(1, Math.ceil(height / step) + 1);

  return {
    width,
    height,
    cardSize,
    gap,
    step,
    cols: visibleCols + BUFFER_CELLS * 2,
    rows: visibleRows + BUFFER_CELLS * 2,
    buffer: BUFFER_CELLS,
    originY: width <= 640 ? 4 : 10,
  };
}

function worldX(cell: GridCell, metrics: GridMetrics) {
  return cell.gridX * metrics.step;
}

function worldY(cell: GridCell, metrics: GridMetrics) {
  return cell.gridY * metrics.step + metrics.originY;
}

function buildCells(metrics: GridMetrics, tileBlocks: TileBlocks): GridCell[] {
  const count = metrics.cols * metrics.rows;
  const cells: GridCell[] = [];

  for (let index = 0; index < count; index += 1) {
    const col = index % metrics.cols;
    const row = Math.floor(index / metrics.cols);
    const gridX = col - metrics.buffer;
    const gridY = row - metrics.buffer;
    const x = gridX * metrics.step;
    const y = gridY * metrics.step + metrics.originY;

    cells.push({
      uid: `cell-${index}`,
      card: cardForGridPosition(gridX, gridY, tileBlocks),
      gridX,
      gridY,
      currentX: x,
      currentY: y,
      z: 0,
      targetZ: 0,
    });
  }

  return cells;
}

function isVisible(cell: GridCell, offsetX: number, offsetY: number, metrics: GridMetrics) {
  const x = worldX(cell, metrics) + offsetX;
  const y = worldY(cell, metrics) + offsetY;
  return x > -metrics.cardSize && x < metrics.width && y > -metrics.cardSize && y < metrics.height;
}

export function ProjectGrid() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef(new Map<string, HTMLElement>());
  const metricsRef = useRef<GridMetrics | null>(null);
  const cellsRef = useRef<GridCell[]>([]);
  const frameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const offsetRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    pendingX: 0,
    pendingY: 0,
    resumeAt: 0,
  });
  const keyboardRef = useRef({
    up: false,
    down: false,
    left: false,
    right: false,
    velocityX: 0,
    velocityY: 0,
    resumeAt: 0,
  });
  const gestureRef = useRef({
    startX: 0,
    startY: 0,
    moved: false,
    href: "",
    suppressNextClick: false,
  });
  const swapRef = useRef({
    active: false,
    nextAt: performance.now() + 2600,
    releaseAt: 0,
    finishAt: 0,
  });
  const cards = useMemo(cardSequence, []);
  const tileBlocks = useMemo(() => buildTileBlocks(cards), [cards]);
  const [cells, setCells] = useState<GridCell[]>([]);

  const chooseReplacement = useCallback(
    (gridX: number, gridY: number) => {
      return cardForGridPosition(gridX, gridY, tileBlocks);
    },
    [tileBlocks]
  );

  const syncRenderedCells = useCallback(() => {
    setCells(cellsRef.current.map((cell) => ({ ...cell })));
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    const setup = () => {
      const rect = element.getBoundingClientRect();
      const metrics = computeMetrics(rect.width, rect.height);
      metricsRef.current = metrics;
      cellsRef.current = buildCells(metrics, tileBlocks);
      syncRenderedCells();
    };

    setup();

    const observer = new ResizeObserver(setup);
    observer.observe(element);

    return () => observer.disconnect();
  }, [syncRenderedCells, tileBlocks]);

  useEffect(() => {
    const animate = (time: number) => {
      const metrics = metricsRef.current;
      const dt = Math.min(48, time - lastTimeRef.current);
      lastTimeRef.current = time;

      if (metrics) {
        const drag = dragRef.current;
        const keyboard = keyboardRef.current;
        const offset = offsetRef.current;
        const keyboardTargetX = (keyboard.left ? 1 : 0) - (keyboard.right ? 1 : 0);
        const keyboardTargetY = (keyboard.up ? 1 : 0) - (keyboard.down ? 1 : 0);
        const keyboardActive = keyboardTargetX !== 0 || keyboardTargetY !== 0;

        if (drag.active) {
          offset.x += drag.pendingX;
          offset.y += drag.pendingY;
          drag.pendingX = 0;
          drag.pendingY = 0;
        }

        keyboard.velocityX = mix(keyboard.velocityX, keyboardTargetX * KEYBOARD_PAN_SPEED, 0.14);
        keyboard.velocityY = mix(keyboard.velocityY, keyboardTargetY * KEYBOARD_PAN_SPEED, 0.14);

        if (!keyboardActive && Math.abs(keyboard.velocityX) < 0.001) keyboard.velocityX = 0;
        if (!keyboardActive && Math.abs(keyboard.velocityY) < 0.001) keyboard.velocityY = 0;

        if (keyboardActive || keyboard.velocityX !== 0 || keyboard.velocityY !== 0) {
          offset.x += keyboard.velocityX * dt;
          offset.y += keyboard.velocityY * dt;
        } else if (!drag.active && time > drag.resumeAt && time > keyboard.resumeAt) {
          offset.x -= 0.014 * dt;
          offset.y += 0.006 * dt;
        }

        let needsSync = false;
        const bandX = metrics.cols * metrics.step;
        const bandY = metrics.rows * metrics.step;
        const minX = -metrics.step * (metrics.buffer + 1);
        const maxX = metrics.width + metrics.step * metrics.buffer;
        const minY = -metrics.step * (metrics.buffer + 1);
        const maxY = metrics.height + metrics.step * metrics.buffer;

        cellsRef.current.forEach((cell) => {
          let screenX = worldX(cell, metrics) + offset.x;
          let screenY = worldY(cell, metrics) + offset.y;

          while (screenX < minX) {
            cell.gridX += metrics.cols;
            cell.currentX += bandX;
            cell.card = chooseReplacement(cell.gridX, cell.gridY);
            screenX += bandX;
            needsSync = true;
          }

          while (screenX > maxX) {
            cell.gridX -= metrics.cols;
            cell.currentX -= bandX;
            cell.card = chooseReplacement(cell.gridX, cell.gridY);
            screenX -= bandX;
            needsSync = true;
          }

          while (screenY < minY) {
            cell.gridY += metrics.rows;
            cell.currentY += bandY;
            cell.card = chooseReplacement(cell.gridX, cell.gridY);
            screenY += bandY;
            needsSync = true;
          }

          while (screenY > maxY) {
            cell.gridY -= metrics.rows;
            cell.currentY -= bandY;
            cell.card = chooseReplacement(cell.gridX, cell.gridY);
            screenY -= bandY;
            needsSync = true;
          }
        });

        const visibleCells = cellsRef.current.filter((cell) => isVisible(cell, offset.x, offset.y, metrics));
        if (!swapRef.current.active && visibleCells.length > 3 && time > swapRef.current.nextAt) {
          const first = visibleCells[Math.floor(Math.random() * visibleCells.length)];
          const choices = visibleCells.filter((cell) => cell.uid !== first.uid);
          const second = choices[Math.floor(Math.random() * choices.length)];

          const firstGridX = first.gridX;
          const firstGridY = first.gridY;
          first.gridX = second.gridX;
          first.gridY = second.gridY;
          second.gridX = firstGridX;
          second.gridY = firstGridY;
          first.targetZ = -360;
          second.targetZ = -220;

          swapRef.current.active = true;
          swapRef.current.releaseAt = time + 720;
          swapRef.current.finishAt = time + 1600;
        }

        if (swapRef.current.active && time > swapRef.current.releaseAt) {
          cellsRef.current.forEach((cell) => {
            cell.targetZ = 0;
          });
        }

        if (swapRef.current.active && time > swapRef.current.finishAt) {
          swapRef.current.active = false;
          swapRef.current.nextAt = time + 3200 + Math.random() * 4200;
        }

        cellsRef.current.forEach((cell) => {
          cell.currentX = mix(cell.currentX, worldX(cell, metrics), 0.055);
          cell.currentY = mix(cell.currentY, worldY(cell, metrics), 0.055);
          cell.z = mix(cell.z, cell.targetZ, 0.075);

          const node = cardRefs.current.get(cell.uid);
          if (node) {
            const px = cell.currentX + offset.x;
            const py = cell.currentY + offset.y;
            node.style.width = `${metrics.cardSize}px`;
            node.style.height = `${metrics.cardSize}px`;
            node.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, ${cell.z.toFixed(
              2
            )}px)`;
            node.style.opacity = cell.z < -260 ? "0.72" : "1";
          }
        });

        if (needsSync) syncRenderedCells();
      }

      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [chooseReplacement, syncRenderedCells]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    const handlePointerDown = (event: PointerEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      gestureRef.current.startX = event.clientX;
      gestureRef.current.startY = event.clientY;
      gestureRef.current.moved = false;
      gestureRef.current.href = link?.href ?? "";
      gestureRef.current.suppressNextClick = false;
      dragRef.current.active = true;
      dragRef.current.lastX = event.clientX;
      dragRef.current.lastY = event.clientY;
      dragRef.current.pendingX = 0;
      dragRef.current.pendingY = 0;
      element.setPointerCapture?.(event.pointerId);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!dragRef.current.active) return;
      const travel = Math.hypot(event.clientX - gestureRef.current.startX, event.clientY - gestureRef.current.startY);
      if (travel > 5) gestureRef.current.moved = true;
      dragRef.current.pendingX += event.clientX - dragRef.current.lastX;
      dragRef.current.pendingY += event.clientY - dragRef.current.lastY;
      dragRef.current.lastX = event.clientX;
      dragRef.current.lastY = event.clientY;
    };

    const stopDrag = (event: PointerEvent) => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      dragRef.current.resumeAt = performance.now() + 850;
      element.releasePointerCapture?.(event.pointerId);

      if (gestureRef.current.href && !gestureRef.current.moved) {
        window.location.assign(gestureRef.current.href);
      } else if (gestureRef.current.href && gestureRef.current.moved) {
        gestureRef.current.suppressNextClick = true;
      }
    };

    const handleClick = (event: MouseEvent) => {
      if (!gestureRef.current.suppressNextClick) return;
      if (event.target instanceof Element && event.target.closest("a[href]")) {
        event.preventDefault();
        event.stopPropagation();
      }
      gestureRef.current.suppressNextClick = false;
    };

    element.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", stopDrag, { passive: true });
    window.addEventListener("pointercancel", stopDrag, { passive: true });
    element.addEventListener("click", handleClick, true);

    return () => {
      element.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointercancel", stopDrag);
      element.removeEventListener("click", handleClick, true);
    };
  }, []);

  useEffect(() => {
    const arrowKeys = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
    };

    const setKeyState = (key: string, pressed: boolean) => {
      const keyboard = keyboardRef.current;
      if (key === "ArrowUp") keyboard.up = pressed;
      if (key === "ArrowDown") keyboard.down = pressed;
      if (key === "ArrowLeft") keyboard.left = pressed;
      if (key === "ArrowRight") keyboard.right = pressed;
      keyboard.resumeAt = performance.now() + 650;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!arrowKeys.has(event.key) || isTypingTarget(event.target)) return;
      event.preventDefault();
      setKeyState(event.key, true);
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (!arrowKeys.has(event.key)) return;
      event.preventDefault();
      setKeyState(event.key, false);
    };

    const resetKeys = () => {
      keyboardRef.current.up = false;
      keyboardRef.current.down = false;
      keyboardRef.current.left = false;
      keyboardRef.current.right = false;
      keyboardRef.current.resumeAt = performance.now() + 650;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", resetKeys);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", resetKeys);
    };
  }, []);

  return (
    <section className="project-grid" ref={containerRef} aria-label="Project cards canvas">
      <div className="project-grid__plane">
        {cells.map((cell) => (
          <div
            className="project-grid__slot"
            key={cell.uid}
            ref={(node) => {
              if (node) cardRefs.current.set(cell.uid, node);
              else cardRefs.current.delete(cell.uid);
            }}
          >
            <ProjectCard image={cell.card.image} title={cell.card.title} href={cell.card.route} />
          </div>
        ))}
      </div>
    </section>
  );
}
