// Tetris AI Agent - Uses heuristic evaluation

import { TetrisState, TetrisAction } from '../../types/game';

const COLS = 10;
const ROWS = 20;

interface MoveEvaluation {
  action: TetrisAction;
  score: number;
}

export class TetrisAI {
  // Weights for heuristic evaluation
  private weights = {
    aggregateHeight: -0.5,
    completeLines: 0.76,
    holes: -0.36,
    bumpiness: -0.18,
  };

  decide(state: TetrisState): TetrisAction {
    if (!state.currentPiece || state.isGameOver) {
      return { type: 'NONE' };
    }

    const bestMove = this.findBestMove(state);
    return bestMove.action;
  }

  private findBestMove(state: TetrisState): MoveEvaluation {
    let bestScore = -Infinity;
    let bestAction: TetrisAction = { type: 'NONE' };

    const piece = state.currentPiece;
    if (!piece) return { action: { type: 'NONE' }, score: -Infinity };

    // Try all rotations
    for (let rotation = 0; rotation < 4; rotation++) {
      let testShape = piece.shape;
      
      // Rotate piece
      for (let r = 0; r < rotation; r++) {
        testShape = this.rotate(testShape);
      }

      // Try all column positions
      for (let col = -2; col < COLS + 2; col++) {
        // Find the lowest valid position
        let row = 0;
        while (!this.checkCollision(state.board, testShape, col, row + 1)) {
          row++;
        }

        // Check if this is a valid position
        if (!this.checkCollision(state.board, testShape, col, row)) {
          // Simulate placing the piece
          const testBoard = this.simulatePlacement(state.board, testShape, col, row);
          
          // Evaluate the resulting board
          const score = this.evaluateBoard(testBoard);

          if (score > bestScore) {
            bestScore = score;
            
            // Determine actions needed to reach this position
            bestAction = this.determineActions(piece, col, row, rotation);
          }
        }
      }
    }

    return { action: bestAction, score: bestScore };
  }

  private determineActions(
    current: TetrisState['currentPiece'], 
    targetCol: number, 
    targetRow: number,
    targetRotation: number
  ): TetrisAction {
    if (!current) return { type: 'NONE' };

    // For simplicity, we'll prioritize rotation first, then movement
    if (targetRotation > 0) {
      return { type: 'ROTATE' };
    }

    if (targetCol < current.x) {
      return { type: 'MOVE_LEFT' };
    } else if (targetCol > current.x) {
      return { type: 'MOVE_RIGHT' };
    }

    // Default to hard drop when in position
    return { type: 'HARD_DROP' };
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

  private checkCollision(board: number[][], shape: number[][], x: number, y: number): boolean {
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const newX = x + col;
          const newY = y + row;
          
          if (newX < 0 || newX >= COLS || newY >= ROWS) {
            return true;
          }
          
          if (newY >= 0 && board[newY][newX] !== 0) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private simulatePlacement(board: number[][], shape: number[][], x: number, y: number): number[][] {
    const newBoard = board.map(row => [...row]);
    
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col] && y + row >= 0) {
          newBoard[y + row][x + col] = 1;
        }
      }
    }
    
    return newBoard;
  }

  private evaluateBoard(board: number[][]): number {
    const aggregateHeight = this.getAggregateHeight(board);
    const completeLines = this.getCompleteLines(board);
    const holes = this.countHoles(board);
    const bumpiness = this.getBumpiness(board);

    return (
      this.weights.aggregateHeight * aggregateHeight +
      this.weights.completeLines * completeLines +
      this.weights.holes * holes +
      this.weights.bumpiness * bumpiness
    );
  }

  private getAggregateHeight(board: number[][]): number {
    let height = 0;
    for (let col = 0; col < COLS; col++) {
      for (let row = 0; row < ROWS; row++) {
        if (board[row][col] !== 0) {
          height += ROWS - row;
          break;
        }
      }
    }
    return height;
  }

  private getCompleteLines(board: number[][]): number {
    let lines = 0;
    for (let row = 0; row < ROWS; row++) {
      if (board[row].every(cell => cell !== 0)) {
        lines++;
      }
    }
    return lines;
  }

  private countHoles(board: number[][]): number {
    let holes = 0;
    for (let col = 0; col < COLS; col++) {
      let foundBlock = false;
      for (let row = 0; row < ROWS; row++) {
        if (board[row][col] !== 0) {
          foundBlock = true;
        } else if (foundBlock) {
          holes++;
        }
      }
    }
    return holes;
  }

  private getBumpiness(board: number[][]): number {
    const heights: number[] = [];
    for (let col = 0; col < COLS; col++) {
      let height = 0;
      for (let row = 0; row < ROWS; row++) {
        if (board[row][col] !== 0) {
          height = ROWS - row;
          break;
        }
      }
      heights.push(height);
    }
    
    let bumpiness = 0;
    for (let i = 0; i < heights.length - 1; i++) {
      bumpiness += Math.abs(heights[i] - heights[i + 1]);
    }
    return bumpiness;
  }
}
