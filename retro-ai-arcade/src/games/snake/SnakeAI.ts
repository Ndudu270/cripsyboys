// Snake AI Agent - Uses BFS pathfinding with safety checks

import { SnakeState, SnakeAction } from '../../types/game';

export class SnakeAI {
  private cols: number;
  private rows: number;

  constructor() {
    this.cols = 20; // CANVAS_WIDTH / GRID_SIZE
    this.rows = 20; // CANVAS_HEIGHT / GRID_SIZE
  }

  decide(state: SnakeState): SnakeAction {
    if (state.isGameOver) {
      return { type: 'NONE' };
    }

    const head = state.snake[0];
    const food = state.food;

    // Try to find path to food
    const path = this.findPath(state, head, food);
    
    if (path && path.length > 0) {
      const nextMove = path[0];
      return this.directionToAction(head, nextMove);
    }

    // If no path to food, try to survive by following tail
    const tail = state.snake[state.snake.length - 1];
    const survivalPath = this.findPath(state, head, tail);
    
    if (survivalPath && survivalPath.length > 0) {
      const nextMove = survivalPath[0];
      return this.directionToAction(head, nextMove);
    }

    // Last resort: pick any safe direction
    return this.findSafeDirection(state, head);
  }

  private findPath(
    state: SnakeState, 
    start: { x: number; y: number }, 
    goal: { x: number; y: number }
  ): { x: number; y: number }[] | null {
    const queue: { pos: { x: number; y: number }; path: { x: number; y: number }[] }[] = [
      { pos: start, path: [] }
    ];
    
    const visited = new Set<string>();
    visited.add(`${start.x},${start.y}`);

    // Create a set of snake body positions (excluding tail since it will move)
    const bodySet = new Set<string>();
    for (let i = 0; i < state.snake.length - 1; i++) {
      bodySet.add(`${state.snake[i].x},${state.snake[i].y}`);
    }

    const directions = [
      { x: 0, y: -1 }, // UP
      { x: 0, y: 1 },  // DOWN
      { x: -1, y: 0 }, // LEFT
      { x: 1, y: 0 },  // RIGHT
    ];

    while (queue.length > 0) {
      const current = queue.shift()!;
      const { pos, path } = current;

      if (pos.x === goal.x && pos.y === goal.y) {
        return path;
      }

      for (const dir of directions) {
        const newPos = { x: pos.x + dir.x, y: pos.y + dir.y };
        const key = `${newPos.x},${newPos.y}`;

        // Check bounds
        if (newPos.x < 0 || newPos.x >= this.cols || newPos.y < 0 || newPos.y >= this.rows) {
          continue;
        }

        // Check collision with body
        if (bodySet.has(key)) {
          continue;
        }

        // Check if already visited
        if (visited.has(key)) {
          continue;
        }

        visited.add(key);
        queue.push({
          pos: newPos,
          path: [...path, newPos],
        });
      }
    }

    return null;
  }

  private directionToAction(
    from: { x: number; y: number }, 
    to: { x: number; y: number }
  ): SnakeAction {
    const dx = to.x - from.x;
    const dy = to.y - from.y;

    if (dx === 1) return { type: 'RIGHT' };
    if (dx === -1) return { type: 'LEFT' };
    if (dy === 1) return { type: 'DOWN' };
    if (dy === -1) return { type: 'UP' };

    return { type: 'NONE' };
  }

  private findSafeDirection(state: SnakeState, head: { x: number; y: number }): SnakeAction {
    const directions: { action: SnakeAction; dx: number; dy: number }[] = [
      { action: { type: 'UP' }, dx: 0, dy: -1 },
      { action: { type: 'DOWN' }, dx: 0, dy: 1 },
      { action: { type: 'LEFT' }, dx: -1, dy: 0 },
      { action: { type: 'RIGHT' }, dx: 1, dy: 0 },
    ];

    // Filter out directions that would cause immediate death
    const safeDirections = directions.filter(dir => {
      const newX = head.x + dir.dx;
      const newY = head.y + dir.dy;

      // Check bounds
      if (newX < 0 || newX >= this.cols || newY < 0 || newY >= this.rows) {
        return false;
      }

      // Check collision with snake body
      for (let i = 0; i < state.snake.length - 1; i++) {
        if (state.snake[i].x === newX && state.snake[i].y === newY) {
          return false;
        }
      }

      return true;
    });

    if (safeDirections.length > 0) {
      // Prefer direction towards food
      const food = state.food;
      safeDirections.sort((a, b) => {
        const distA = Math.abs(head.x + a.dx - food.x) + Math.abs(head.y + a.dy - food.y);
        const distB = Math.abs(head.x + b.dx - food.x) + Math.abs(head.y + b.dy - food.y);
        return distA - distB;
      });
      return safeDirections[0].action;
    }

    return { type: 'NONE' };
  }
}
