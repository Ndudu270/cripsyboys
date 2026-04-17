import { create } from 'zustand';
import { GameId, GameState } from '../types/game';

interface GameStore {
  currentGame: GameId | null;
  isAIEnabled: boolean;
  gameState: GameState | null;
  
  // Actions
  setCurrentGame: (game: GameId | null) => void;
  toggleAI: () => void;
  setGameState: (state: GameState | null) => void;
  updateScore: (score: number) => void;
  setGameOver: (isOver: boolean) => void;
  setPaused: (paused: boolean) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  currentGame: null,
  isAIEnabled: false,
  gameState: null,
  
  setCurrentGame: (game) => set({ currentGame: game, gameState: null }),
  toggleAI: () => set((state) => ({ isAIEnabled: !state.isAIEnabled })),
  setGameState: (state) => set({ gameState: state }),
  updateScore: (score) => set((state) => ({ 
    gameState: state.gameState ? { ...state.gameState, score } : null 
  })),
  setGameOver: (isOver) => set((state) => ({ 
    gameState: state.gameState ? { ...state.gameState, isGameOver: isOver } : null 
  })),
  setPaused: (paused) => set((state) => ({ 
    gameState: state.gameState ? { ...state.gameState, isPaused: paused } : null 
  })),
}));
