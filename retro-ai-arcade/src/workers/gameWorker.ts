// Game AI Web Worker

import { TetrisGame } from '../games/tetris/TetrisGame';
import { TetrisAI } from '../games/tetris/TetrisAI';
import { SnakeGame } from '../games/snake/SnakeGame';
import { SnakeAI } from '../games/snake/SnakeAI';
import { DinoGame } from '../games/dino/DinoGame';
import { DinoAI } from '../games/dino/DinoAI';
import { GameId, WorkerMessage, WorkerResponse } from '../types/game';

let game: TetrisGame | SnakeGame | DinoGame | null = null;
let ai: TetrisAI | SnakeAI | DinoAI | null = null;
let aiEnabled = false;
let lastTime = 0;

function initGame(gameId: GameId): void {
  switch (gameId) {
    case 'tetris':
      game = new TetrisGame();
      ai = new TetrisAI();
      break;
    case 'snake':
      game = new SnakeGame();
      ai = new SnakeAI();
      break;
    case 'dino':
      game = new DinoGame();
      ai = new DinoAI();
      break;
  }
}

function getAIAction(): unknown {
  if (!game || !ai) return { type: 'NONE' };

  const state = game.getState();
  
  // Type-safe action decision
  if (game instanceof TetrisGame && ai instanceof TetrisAI) {
    return ai.decide(state as import('../types/game').TetrisState);
  } else if (game instanceof SnakeGame && ai instanceof SnakeAI) {
    return ai.decide(state as import('../types/game').SnakeState);
  } else if (game instanceof DinoGame && ai instanceof DinoAI) {
    return ai.decide(state as import('../types/game').DinoState);
  }
  
  return { type: 'NONE' };
}

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
  const message = e.data;

  switch (message.type) {
    case 'INIT':
      initGame(message.gameId as GameId);
      aiEnabled = false;
      if (game) {
        const response: WorkerResponse = {
          type: 'STATE_UPDATE',
          payload: game.getState(),
        };
        self.postMessage(response);
      }
      break;

    case 'RESET':
      if (game) {
        game.reset();
        const response: WorkerResponse = {
          type: 'STATE_UPDATE',
          payload: game.getState(),
        };
        self.postMessage(response);
      }
      break;

    case 'PAUSE':
      aiEnabled = false;
      break;

    case 'RESUME':
      aiEnabled = true;
      break;

    case 'STEP':
      if (game && ai) {
        const deltaTime = (message.payload as { deltaTime: number }).deltaTime || 16;
        
        // If AI is enabled, get AI action and execute it
        if (aiEnabled) {
          const action = getAIAction();
          game.step(action as never);
        }
        
        // Update game state
        if ('update' in game) {
          (game as never).update(deltaTime);
        }
        
        const state = game.getState();
        const response: WorkerResponse = {
          type: 'STATE_UPDATE',
          payload: state,
        };
        self.postMessage(response);
        
        // Auto-restart if game over and AI is enabled
        if (game.isDone() && aiEnabled) {
          setTimeout(() => {
            if (game) {
              game.reset();
              const restartResponse: WorkerResponse = {
                type: 'STATE_UPDATE',
                payload: game.getState(),
              };
              self.postMessage(restartResponse);
            }
          }, 500);
        }
      }
      break;
  }
};

export {};
