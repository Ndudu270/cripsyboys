// Snake Game Implementation

import { GameAdapter, SnakeState, SnakeAction } from '../../types/game';

const GRID_SIZE = 20;
const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 400;

export class SnakeGame implements GameAdapter<SnakeState, SnakeAction> {
  private snake: { x: number; y: number }[];
  private food: { x: number; y: number };
  private direction: SnakeState['direction'] = 'RIGHT';
  private nextDirection: SnakeState['direction'] = 'RIGHT';
  private score: number = 0;
  private highScore: number = 0;
  private isGameOver: boolean = false;
  private isPaused: boolean = false;
  private moveCounter: number = 0;
  private moveInterval: number = 100; // ms per move

  constructor() {
    const startX = Math.floor(CANVAS_WIDTH / GRID_SIZE / 2);
    const startY = Math.floor(CANVAS_HEIGHT / GRID_SIZE / 2);
    this.snake = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY },
    ];
    this.food = this.spawnFood();
  }

  private spawnFood(): { x: number; y: number } {
    const cols = Math.floor(CANVAS_WIDTH / GRID_SIZE);
    const rows = Math.floor(CANVAS_HEIGHT / GRID_SIZE);
    
    let newFood: { x: number; y: number };
    do {
      newFood = {
        x: Math.floor(Math.random() * cols),
        y: Math.floor(Math.random() * rows),
      };
    } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    
    return newFood;
  }

  reset(): void {
    const startX = Math.floor(CANVAS_WIDTH / GRID_SIZE / 2);
    const startY = Math.floor(CANVAS_HEIGHT / GRID_SIZE / 2);
    this.snake = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY },
    ];
    this.direction = 'RIGHT';
    this.nextDirection = 'RIGHT';
    this.score = 0;
    this.isGameOver = false;
    this.isPaused = false;
    this.moveCounter = 0;
    this.food = this.spawnFood();
  }

  step(action: SnakeAction): void {
    if (this.isGameOver || this.isPaused) return;

    // Update direction based on action (prevent 180-degree turns)
    switch (action.type) {
      case 'UP':
        if (this.direction !== 'DOWN') this.nextDirection = 'UP';
        break;
      case 'DOWN':
        if (this.direction !== 'UP') this.nextDirection = 'DOWN';
        break;
      case 'LEFT':
        if (this.direction !== 'RIGHT') this.nextDirection = 'LEFT';
        break;
      case 'RIGHT':
        if (this.direction !== 'LEFT') this.nextDirection = 'RIGHT';
        break;
    }
  }

  update(deltaTime: number): void {
    if (this.isGameOver || this.isPaused) return;

    this.moveCounter += deltaTime;
    if (this.moveCounter >= this.moveInterval) {
      this.move();
      this.moveCounter = 0;
    }
  }

  private move(): void {
    this.direction = this.nextDirection;
    
    const head = { ...this.snake[0] };
    
    switch (this.direction) {
      case 'UP':
        head.y--;
        break;
      case 'DOWN':
        head.y++;
        break;
      case 'LEFT':
        head.x--;
        break;
      case 'RIGHT':
        head.x++;
        break;
    }

    // Check wall collision
    const cols = Math.floor(CANVAS_WIDTH / GRID_SIZE);
    const rows = Math.floor(CANVAS_HEIGHT / GRID_SIZE);
    
    if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows) {
      this.isGameOver = true;
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
      return;
    }

    // Check self collision
    if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
      this.isGameOver = true;
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
      return;
    }

    this.snake.unshift(head);

    // Check food collision
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10;
      this.food = this.spawnFood();
      // Speed up slightly
      this.moveInterval = Math.max(50, 100 - Math.floor(this.score / 50) * 5);
    } else {
      this.snake.pop();
    }
  }

  getState(): SnakeState {
    return {
      snake: [...this.snake],
      food: { ...this.food },
      direction: this.direction,
      score: this.score,
      highScore: this.highScore,
      isGameOver: this.isGameOver,
      isPaused: this.isPaused,
      gridSize: GRID_SIZE,
    };
  }

  isDone(): boolean {
    return this.isGameOver;
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Clear canvas
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw grid
    ctx.strokeStyle = '#1a1a2e';
    for (let x = 0; x <= CANVAS_WIDTH; x += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= CANVAS_HEIGHT; y += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    // Draw food
    ctx.fillStyle = '#ff006e';
    ctx.beginPath();
    ctx.arc(
      this.food.x * GRID_SIZE + GRID_SIZE / 2,
      this.food.y * GRID_SIZE + GRID_SIZE / 2,
      GRID_SIZE / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
    
    // Food glow
    ctx.shadowColor = '#ff006e';
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw snake
    this.snake.forEach((segment, index) => {
      const gradient = ctx.createRadialGradient(
        segment.x * GRID_SIZE + GRID_SIZE / 2,
        segment.y * GRID_SIZE + GRID_SIZE / 2,
        0,
        segment.x * GRID_SIZE + GRID_SIZE / 2,
        segment.y * GRID_SIZE + GRID_SIZE / 2,
        GRID_SIZE / 2
      );
      
      if (index === 0) {
        // Head
        gradient.addColorStop(0, '#3a86ff');
        gradient.addColorStop(1, '#0056b3');
      } else {
        // Body
        const alpha = 1 - (index / this.snake.length) * 0.5;
        gradient.addColorStop(0, `rgba(6, 214, 160, ${alpha})`);
        gradient.addColorStop(1, `rgba(0, 150, 100, ${alpha})`);
      }
      
      ctx.fillStyle = gradient;
      ctx.fillRect(
        segment.x * GRID_SIZE + 1,
        segment.y * GRID_SIZE + 1,
        GRID_SIZE - 2,
        GRID_SIZE - 2
      );

      // Draw eyes on head
      if (index === 0) {
        ctx.fillStyle = '#ffffff';
        const eyeSize = 4;
        const eyeOffset = 5;
        
        if (this.direction === 'RIGHT' || this.direction === 'LEFT') {
          ctx.fillRect(
            segment.x * GRID_SIZE + (this.direction === 'RIGHT' ? GRID_SIZE - eyeOffset : eyeOffset - eyeSize),
            segment.y * GRID_SIZE + 6,
            eyeSize,
            eyeSize
          );
          ctx.fillRect(
            segment.x * GRID_SIZE + (this.direction === 'RIGHT' ? GRID_SIZE - eyeOffset : eyeOffset - eyeSize),
            segment.y * GRID_SIZE + GRID_SIZE - 10,
            eyeSize,
            eyeSize
          );
        } else {
          ctx.fillRect(
            segment.x * GRID_SIZE + 6,
            segment.y * GRID_SIZE + (this.direction === 'DOWN' ? GRID_SIZE - eyeOffset : eyeOffset - eyeSize),
            eyeSize,
            eyeSize
          );
          ctx.fillRect(
            segment.x * GRID_SIZE + GRID_SIZE - 10,
            segment.y * GRID_SIZE + (this.direction === 'DOWN' ? GRID_SIZE - eyeOffset : eyeOffset - eyeSize),
            eyeSize,
            eyeSize
          );
        }
      }
    });
  }

  getDimensions(): { width: number; height: number } {
    return { width: CANVAS_WIDTH, height: CANVAS_HEIGHT };
  }
}
