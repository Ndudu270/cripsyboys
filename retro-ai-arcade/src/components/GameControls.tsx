import React from 'react';

interface GameControlsProps {
  isAIEnabled: boolean;
  isPaused: boolean;
  score: number;
  highScore: number;
  onToggleAI: () => void;
  onPause: () => void;
  onRestart: () => void;
}

export const GameControls: React.FC<GameControlsProps> = ({
  isAIEnabled,
  isPaused,
  score,
  highScore,
  onToggleAI,
  onPause,
  onRestart,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-arcade-bg rounded-lg border border-arcade-muted border-opacity-30">
      {/* Score Display */}
      <div className="flex items-center gap-6">
        <div className="text-center">
          <div className="text-xs text-arcade-muted uppercase tracking-wider">Score</div>
          <div className="text-2xl font-bold font-pixel text-arcade-primary">{score}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-arcade-muted uppercase tracking-wider">Best</div>
          <div className="text-2xl font-bold font-pixel text-arcade-success">{highScore}</div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-3">
        {/* AI Toggle */}
        <button
          onClick={onToggleAI}
          className={`px-4 py-2 rounded-lg font-bold text-sm transition-all duration-200 ${
            isAIEnabled
              ? 'bg-arcade-accent text-white shadow-lg'
              : 'bg-arcade-muted bg-opacity-20 text-arcade-muted hover:bg-opacity-30'
          }`}
          style={isAIEnabled ? { boxShadow: '0 0 15px #8338ec' } : {}}
        >
          🤖 AI: {isAIEnabled ? 'ON' : 'OFF'}
        </button>

        {/* Pause/Resume */}
        <button
          onClick={onPause}
          className={`px-4 py-2 rounded-lg font-bold text-sm transition-all duration-200 ${
            isPaused
              ? 'bg-arcade-warning text-black'
              : 'bg-arcade-secondary bg-opacity-20 text-arcade-secondary hover:bg-opacity-30'
          }`}
        >
          {isPaused ? '▶ RESUME' : '⏸ PAUSE'}
        </button>

        {/* Restart */}
        <button
          onClick={onRestart}
          className="px-4 py-2 rounded-lg font-bold text-sm bg-arcade-primary bg-opacity-20 text-arcade-primary hover:bg-opacity-30 transition-all duration-200"
        >
          🔄 RESTART
        </button>
      </div>
    </div>
  );
};
