import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GameControls } from '../components/GameControls';
import { GameOverModal } from '../components/GameOverModal';
import { TetrisGame } from '../games/tetris/TetrisGame';
import { SnakeGame } from '../games/snake/SnakeGame';
import { DinoGame } from '../games/dino/DinoGame';
import { TetrisAI } from '../games/tetris/TetrisAI';
import { SnakeAI } from '../games/snake/SnakeAI';
import { DinoAI } from '../games/dino/DinoAI';
import { TetrisAction, SnakeAction, DinoAction, GameState } from '../types/game';

type GameInstance = TetrisGame | SnakeGame | DinoGame;
type AIInstance = TetrisAI | SnakeAI | DinoAI;

export const GamePage: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameInstance | null>(null);
  const aiRef = useRef<AIInstance | null>(null);
  const animationFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  
  const [isAIEnabled, setIsAIEnabled] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [showGameOver, setShowGameOver] = useState(false);
  const [isNewHighScore, setIsNewHighScore] = useState(false);

  // Initialize game based on gameId
  useEffect(() => {
    if (!gameId) return;

    switch (gameId) {
      case 'tetris':
        gameRef.current = new TetrisGame();
        aiRef.current = new TetrisAI();
        break;
      case 'snake':
        gameRef.current = new SnakeGame();
        aiRef.current = new SnakeAI();
        break;
      case 'dino':
        gameRef.current = new DinoGame();
        aiRef.current = new DinoAI();
        break;
      default:
        navigate('/');
        return;
    }

    // Initial render
    renderGame();
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameId, navigate]);

  // Get AI action based on current game state
  const getAIAction = useCallback((): TetrisAction | SnakeAction | DinoAction => {
    if (!gameRef.current || !aiRef.current) {
      return { type: 'NONE' };
    }

    const state = gameRef.current.getState();
    
    if (gameRef.current instanceof TetrisGame && aiRef.current instanceof TetrisAI) {
      return aiRef.current.decide(state);
    } else if (gameRef.current instanceof SnakeGame && aiRef.current instanceof SnakeAI) {
      return aiRef.current.decide(state);
    } else if (gameRef.current instanceof DinoGame && aiRef.current instanceof DinoAI) {
      return aiRef.current.decide(state);
    }
    
    return { type: 'NONE' };
  }, []);

  // Main game loop
  const gameLoop = useCallback((timestamp: number) => {
    if (!gameRef.current) return;

    const deltaTime = timestamp - lastTimeRef.current;
    lastTimeRef.current = timestamp;

    if (!isPaused && !gameRef.current.isDone()) {
      // If AI is enabled, get and execute AI action
      if (isAIEnabled) {
        const action = getAIAction();
        gameRef.current.step(action);
      }

      // Update game state (gravity, movement, etc.)
      if ('update' in gameRef.current) {
        (gameRef.current as never).update(deltaTime);
      }

      // Check for game over
      if (gameRef.current.isDone()) {
        const state = gameRef.current.getState();
        setGameState(state);
        setIsNewHighScore(state.score >= state.highScore && state.score > 0);
        setShowGameOver(true);
        
        // Auto-restart if AI mode
        if (isAIEnabled) {
          setTimeout(() => {
            if (gameRef.current) {
              gameRef.current.reset();
              setShowGameOver(false);
              lastTimeRef.current = timestamp;
            }
          }, 1500);
        }
      }

      // Update React state with latest game state
      const state = gameRef.current.getState();
      setGameState(state);
    }

    // Render
    renderGame();
    
    animationFrameRef.current = requestAnimationFrame(gameLoop);
  }, [isAIEnabled, isPaused, getAIAction]);

  // Start/stop game loop
  useEffect(() => {
    if (gameRef.current && !showGameOver) {
      lastTimeRef.current = performance.now();
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    }
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameLoop, showGameOver]);

  // Render game to canvas
  const renderGame = () => {
    const canvas = canvasRef.current;
    const game = gameRef.current;
    
    if (!canvas || !game) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dimensions = game.getDimensions();
    
    // Handle high DPI displays
    const dpr = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    canvas.style.width = `${dimensions.width}px`;
    canvas.style.height = `${dimensions.height}px`;
    ctx.scale(dpr, dpr);

    game.render(ctx);
  };

  // Control handlers
  const handleToggleAI = () => {
    setIsAIEnabled(!isAIEnabled);
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleRestart = () => {
    if (gameRef.current) {
      gameRef.current.reset();
      setGameState(null);
      setShowGameOver(false);
      lastTimeRef.current = performance.now();
    }
  };

  const handleBackToMenu = () => {
    navigate('/');
  };

  if (!gameId) {
    return <div className="text-center p-8 text-arcade-muted">Loading...</div>;
  }

  const score = gameState?.score ?? 0;
  const highScore = gameState?.highScore ?? 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-arcade-bg to-black py-8 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handleBackToMenu}
            className="flex items-center gap-2 text-arcade-muted hover:text-arcade-text transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-semibold">BACK TO MENU</span>
          </button>
          
          <h1 
            className="text-2xl font-bold font-pixel text-arcade-text capitalize"
            style={{ textShadow: '0 0 10px #ff006e' }}
          >
            {gameId}
          </h1>
          
          <div className="w-32" /> {/* Spacer for centering */}
        </div>

        {/* Game Controls */}
        <GameControls
          isAIEnabled={isAIEnabled}
          isPaused={isPaused}
          score={score}
          highScore={highScore}
          onToggleAI={handleToggleAI}
          onPause={handlePause}
          onRestart={handleRestart}
        />

        {/* Game Canvas */}
        <div className="mt-6 flex justify-center">
          <canvas
            ref={canvasRef}
            className="rounded-lg border-2 border-arcade-muted border-opacity-30 shadow-2xl"
            style={{ imageRendering: 'pixelated', maxWidth: '100%' }}
          />
        </div>

        {/* Keyboard controls hint */}
        {!isAIEnabled && (
          <div className="mt-6 text-center text-arcade-muted text-sm">
            <p className="mb-2 font-semibold">CONTROLS:</p>
            {gameId === 'tetris' && (
              <p>Arrow Keys: Move/Rotate | Space: Hard Drop | P: Pause</p>
            )}
            {gameId === 'snake' && (
              <p>Arrow Keys or WASD: Change Direction | P: Pause</p>
            )}
            {gameId === 'dino' && (
              <p>Space/Up: Jump | Down: Duck | P: Pause</p>
            )}
          </div>
        )}
      </div>

      {/* Game Over Modal */}
      {showGameOver && gameState && (
        <GameOverModal
          score={gameState.score}
          highScore={gameState.highScore}
          isNewHighScore={isNewHighScore}
          onRestart={handleRestart}
          onBackToMenu={handleBackToMenu}
        />
      )}
    </div>
  );
};
