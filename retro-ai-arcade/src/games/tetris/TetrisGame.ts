// Tetris Game Implementation

import { GameAdapter, TetrisState, TetrisAction } from '../../types/game';

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

const PIECES: { shape: number[][]; color: string }[] = [
  { shape: [[1, 1, 1, 1]], color: '#00f0f0' }, // I
  { shape: [[1, 1], [1, 1]], color: '#f0f000' }, // O
  { shape: [[0, 1, 0], [1, 1, 1]], color: '#a000f0' }, // T
  { shape: [[1, 0, 0], [1, 1, 1]], color: '#f0a000' }, // L
  { shape: [[0, 0, 1], [1, 1, 1]], color: '#0000f0' }, // J
  { shape: [[0, 1, 1], [1, 1, 0]], color: '#00f000' }, // S
  { shape: [[1, 1, 0], [0, 1, 1]], color: '#f00000' }, // Z
];

function createEmptyBoard(): number[][] {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function getRandomPiece() {
  const piece = PIECES[Math.floor(Math.random() * PIECES.length)];
  return {
    shape: piece.shape.map(row => [...row]),
    color: piece.color,
    x: Math.floor(COLS / 2) - Math.floor(piece.shape[0].length / 2),
    y: 0,
  };
}

export class TetrisGame implements GameAdapter<TetrisState, TetrisAction> {
  private board: number[][];
  private currentPiece: TetrisState['currentPiece'];
  private nextPiece: TetrisState['nextPiece'];
  private score: number = 0;
  private highScore: number = 0;
  private linesCleared: number = 0;
  private isGameOver: boolean = false;
  private isPaused: boolean = false;
  private dropCounter: number = 0;
  private dropInterval: number = 1000;

  constructor() {
    this.board = createEmptyBoard();
    this.currentPiece = null;
    this.nextPiece = null;
    this.initPieces();
  }

  private initPieces() {
    this.nextPiece = {
      ...getRandomPiece(),
      x: 0,
      y: 0,
    };
    this.spawnPiece();
  }

  private spawnPiece() {
    if (this.nextPiece) {
      this.currentPiece = {
        ...this.nextPiece,
        x: Math.floor(COLS / 2) - Math.floor(this.nextPiece.shape[0].length / 2),
        y: 0,
      };
      this.nextPiece = {
        ...getRandomPiece(),
        x: 0,
        y: 0,
      };
      
      if (this.checkCollision(this.currentPiece.x, this.currentPiece.y, this.currentPiece.shape)) {
        this.isGameOver = true;
        if (this.score > this.highScore) {
          this.highScore = this.score;
        }
      }
    }
  }

  private checkCollision(x: number, y: number, shape: number[][]): boolean {
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const newX = x + col;
          const newY = y + row;
          
          if (newX < 0 || newX >= COLS || newY >= ROWS) {
            return true;
          }
          
          if (newY >= 0 && this.board[newY][newX] !== 0) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private mergePiece(): void {
    if (!this.currentPiece) return;
    
    const { x, y, shape, color } = this.currentPiece;
    const colorIndex = PIECES.findIndex(p => p.color === color) + 1;
    
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col] && y + row >= 0) {
          this.board[y + row][x + col] = colorIndex;
        }
      }
    }
    
    this.clearLines();
    this.spawnPiece();
  }

  private clearLines(): void {
    let lines = 0;
    
    for (let row = ROWS - 1; row >= 0; row--) {
      if (this.board[row].every(cell => cell !== 0)) {
        this.board.splice(row, 1);
        this.board.unshift(Array(COLS).fill(0));
        lines++;
        row++;
      }
    }
    
    if (lines > 0) {
      this.linesCleared += lines;
      const points = [0, 100, 300, 500, 800];
      this.score += points[lines] || 0;
      this.dropInterval = Math.max(100, 1000 - Math.floor(this.linesCleared / 10) * 100);
    }
  }

  private rotate(shape: number[][]): number[][] {
    const rows = shape.length;
    const cols = shape[0].length;
    const rotated: number[][] = [];
    
    for (let col = 0; col < cols; col++) {
      rotated[col] = [];
      for (let row = rows - 1; row >= 0; row--) {
        rotated[col].push(shape[row][col]);
      }
    }
    
    return rotated;
  }

  reset(): void {
    this.board = createEmptyBoard();
    this.score = 0;
    this.linesCleared = 0;
    this.isGameOver = false;
    this.isPaused = false;
    this.dropCounter = 0;
    this.dropInterval = 1000;
    this.initPieces();
  }

  step(action: TetrisAction): void {
    if (this.isGameOver || this.isPaused || !this.currentPiece) return;

    switch (action.type) {
      case 'MOVE_LEFT':
        if (!this.checkCollision(this.currentPiece.x - 1, this.currentPiece.y, this.currentPiece.shape)) {
          this.currentPiece.x--;
        }
        break;
        
      case 'MOVE_RIGHT':
        if (!this.checkCollision(this.currentPiece.x + 1, this.currentPiece.y, this.currentPiece.shape)) {
          this.currentPiece.x++;
        }
        break;
        
      case 'ROTATE':
        const rotated = this.rotate(this.currentPiece.shape);
        if (!this.checkCollision(this.currentPiece.x, this.currentPiece.y, rotated)) {
          this.currentPiece.shape = rotated;
        } else if (!this.checkCollision(this.currentPiece.x - 1, this.currentPiece.y, rotated)) {
          this.currentPiece.x--;
          this.currentPiece.shape = rotated;
        } else if (!this.checkCollision(this.currentPiece.x + 1, this.currentPiece.y, rotated)) {
          this.currentPiece.x++;
          this.currentPiece.shape = rotated;
        }
        break;
        
      case 'SOFT_DROP':
        if (!this.checkCollision(this.currentPiece.x, this.currentPiece.y + 1, this.currentPiece.shape)) {
          this.currentPiece.y++;
          this.score += 1;
        }
        break;
        
      case 'HARD_DROP':
        while (!this.checkCollision(this.currentPiece.x, this.currentPiece.y + 1, this.currentPiece.shape)) {
          this.currentPiece.y++;
          this.score += 2;
        }
        this.mergePiece();
        break;
    }
  }

  update(deltaTime: number): void {
    if (this.isGameOver || this.isPaused || !this.currentPiece) return;
    
    this.dropCounter += deltaTime;
    if (this.dropCounter > this.dropInterval) {
      if (!this.checkCollision(this.currentPiece.x, this.currentPiece.y + 1, this.currentPiece.shape)) {
        this.currentPiece.y++;
      } else {
        this.mergePiece();
      }
      this.dropCounter = 0;
    }
  }

  getState(): TetrisState {
    return {
      board: this.board.map(row => [...row]),
      currentPiece: this.currentPiece ? { ...this.currentPiece } : null,
      nextPiece: this.nextPiece ? { ...this.nextPiece } : null,
      score: this.score,
      highScore: this.highScore,
      linesCleared: this.linesCleared,
      isGameOver: this.isGameOver,
      isPaused: this.isPaused,
    };
  }

  isDone(): boolean {
    return this.isGameOver;
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Clear canvas
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, COLS * BLOCK_SIZE, ROWS * BLOCK_SIZE);
    
    // Draw board
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (this.board[row][col] !== 0) {
          const color = PIECES[this.board[row][col] - 1]?.color || '#ffffff';
          ctx.fillStyle = color;
          ctx.fillRect(col * BLOCK_SIZE, row * BLOCK_SIZE, BLOCK_SIZE - 1, BLOCK_SIZE - 1);
          
          // Add highlight
          ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.fillRect(col * BLOCK_SIZE, row * BLOCK_SIZE, BLOCK_SIZE - 1, 4);
        } else {
          ctx.strokeStyle = '#1a1a2e';
          ctx.strokeRect(col * BLOCK_SIZE, row * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        }
      }
    }
    
    // Draw current piece
    if (this.currentPiece) {
      const { x, y, shape, color } = this.currentPiece;
      for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
          if (shape[row][col] && y + row >= 0) {
            ctx.fillStyle = color;
            ctx.fillRect(
              (x + col) * BLOCK_SIZE,
              (y + row) * BLOCK_SIZE,
              BLOCK_SIZE - 1,
              BLOCK_SIZE - 1
            );
            
            // Add highlight
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(
              (x + col) * BLOCK_SIZE,
              (y + row) * BLOCK_SIZE,
              BLOCK_SIZE - 1,
              4
            );
          }
        }
      }
    }
    
    // Draw ghost piece
    if (this.currentPiece) {
      let ghostY = this.currentPiece.y;
      while (!this.checkCollision(this.currentPiece.x, ghostY + 1, this.currentPiece.shape)) {
        ghostY++;
      }
      
      ctx.globalAlpha = 0.3;
      const { x, shape, color } = this.currentPiece;
      for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
          if (shape[row][col] && ghostY + row >= 0) {
            ctx.fillStyle = color;
            ctx.fillRect(
              (x + col) * BLOCK_SIZE,
              (ghostY + row) * BLOCK_SIZE,
              BLOCK_SIZE - 1,
              BLOCK_SIZE - 1
            );
          }
        }
      }
      ctx.globalAlpha = 1.0;
    }
  }

  getDimensions(): { width: number; height: number } {
    return { width: COLS * BLOCK_SIZE, height: ROWS * BLOCK_SIZE };
  }
}
