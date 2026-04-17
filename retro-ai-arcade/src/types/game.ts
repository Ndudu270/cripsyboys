// Base types for all games

export type GameId = 'tetris' | 'snake' | 'dino';

export interface GameState {
  score: number;
  highScore: number;
  isGameOver: boolean;
  isPaused: boolean;
  level?: number;
}

// Generic game adapter interface that all games must implement
export interface GameAdapter<TState extends GameState, TAction> {
  // Reset the game to initial state
  reset(): void;
  
  // Execute one step of the game with given action
  step(action: TAction): void;
  
  // Get current game state
  getState(): TState;
  
  // Check if game is over
  isDone(): boolean;
  
  // Render the game to canvas
  render(ctx: CanvasRenderingContext2D): void;
  
  // Get the canvas dimensions
  getDimensions(): { width: number; height: number };
}

// AI Agent interface
export interface AIAgent<TState extends GameState, TAction> {
  // Decide next action based on game state
  decide(state: TState): TAction;
}

// Message types for Web Worker communication
export interface WorkerMessage {
  type: 'INIT' | 'STEP' | 'RESET' | 'PAUSE' | 'RESUME';
  gameId: GameId;
  payload?: unknown;
}

export interface WorkerResponse {
  type: 'STATE_UPDATE' | 'GAME_OVER' | 'ACTION';
  payload?: unknown;
}

// Specific game state types
export interface TetrisState extends GameState {
  board: number[][];
  currentPiece: {
    shape: number[][];
    x: number;
    y: number;
    color: string;
  } | null;
  nextPiece: {
    shape: number[][];
    color: string;
  } | null;
  linesCleared: number;
}

export type TetrisAction = 
  | { type: 'MOVE_LEFT' }
  | { type: 'MOVE_RIGHT' }
  | { type: 'ROTATE' }
  | { type: 'SOFT_DROP' }
  | { type: 'HARD_DROP' }
  | { type: 'NONE' };

export interface SnakeState extends GameState {
  snake: { x: number; y: number }[];
  food: { x: number; y: number };
  direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
  gridSize: number;
}

export type SnakeAction = 
  | { type: 'UP' }
  | { type: 'DOWN' }
  | { type: 'LEFT' }
  | { type: 'RIGHT' }
  | { type: 'NONE' };

export interface DinoState extends GameState {
  dinoY: number;
  dinoVelocity: number;
  isJumping: boolean;
  isDucking: boolean;
  obstacles: { x: number; type: 'bird' | 'cactus' }[];
  clouds: { x: number; y: number }[];
  groundY: number;
  gameSpeed: number;
}

export type DinoAction = 
  | { type: 'JUMP' }
  | { type: 'DUCK' }
  | { type: 'RELEASE_DUCK' }
  | { type: 'NONE' };
