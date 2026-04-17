import React, { useEffect, useRef } from 'react';
import { GameId } from '../types/game';

interface GameCanvasProps {
  gameId: GameId;
  gameState: unknown;
  width?: number;
  height?: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ 
  gameId, 
  gameState,
  width = 800, 
  height = 600 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Scale canvas for better rendering
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    // Render based on game type
    renderGame(ctx, gameId, gameState);
  }, [gameState, gameId, width, height]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        className="rounded-lg border-2 border-arcade-muted border-opacity-30 shadow-2xl"
        style={{ 
          maxWidth: '100%',
          imageRendering: 'pixelated',
        }}
      />
    </div>
  );
};

function renderGame(
  ctx: CanvasRenderingContext2D,
  gameId: GameId,
  gameState: unknown
): void {
  // Clear canvas
  ctx.fillStyle = '#0a0a0f';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  if (!gameState) {
    // Show loading state
    ctx.fillStyle = '#edf2f4';
    ctx.font = '24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Loading...', ctx.canvas.width / 2 / (window.devicePixelRatio || 1), ctx.canvas.height / 2 / (window.devicePixelRatio || 1));
    return;
  }

  // The actual rendering is done by the game instance in the worker
  // This component just displays the canvas
  // For a more complete implementation, we would need to either:
  // 1. Have the worker transfer an ImageBitmap
  // 2. Or run the game logic locally and use worker only for AI
  
  // For now, we'll show a placeholder that gets updated via CSS/overlay
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  
  ctx.fillStyle = '#718096';
  ctx.font = '16px monospace';
  ctx.textAlign = 'center';
  const message = gameId === 'tetris' 
    ? 'TETRIS - AI Ready' 
    : gameId === 'snake' 
      ? 'SNAKE - AI Ready'
      : 'DINO RUNNER - AI Ready';
  ctx.fillText(message, ctx.canvas.width / 2 / (window.devicePixelRatio || 1), ctx.canvas.height / 2 / (window.devicePixelRatio || 1));
}
