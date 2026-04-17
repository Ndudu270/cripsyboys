import React from 'react';

interface GameOverModalProps {
  score: number;
  highScore: number;
  isNewHighScore: boolean;
  onRestart: () => void;
  onBackToMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  highScore,
  isNewHighScore,
  onRestart,
  onBackToMenu,
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 animate-pulse-slow">
      <div className="bg-arcade-bg border-4 border-arcade-primary rounded-2xl p-8 max-w-md w-full mx-4 text-center shadow-2xl"
        style={{ boxShadow: '0 0 40px #ff006e66' }}
      >
        {/* Game Over Title */}
        <h2 
          className="text-4xl font-bold font-pixel mb-6 text-arcade-primary"
          style={{ textShadow: '0 0 20px #ff006e' }}
        >
          GAME OVER
        </h2>

        {/* New High Score Badge */}
        {isNewHighScore && (
          <div className="mb-6 inline-block px-6 py-2 bg-arcade-success text-black font-bold rounded-full animate-bounce">
            🏆 NEW HIGH SCORE! 🏆
          </div>
        )}

        {/* Scores */}
        <div className="space-y-4 mb-8">
          <div className="bg-arcade-muted bg-opacity-20 rounded-lg p-4">
            <div className="text-sm text-arcade-muted uppercase tracking-wider mb-1">Final Score</div>
            <div className="text-4xl font-bold font-pixel text-arcade-text">{score}</div>
          </div>
          
          <div className="bg-arcade-muted bg-opacity-20 rounded-lg p-4">
            <div className="text-sm text-arcade-muted uppercase tracking-wider mb-1">Best Score</div>
            <div className="text-3xl font-bold font-pixel text-arcade-success">{highScore}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={onRestart}
            className="w-full py-4 bg-arcade-primary hover:bg-opacity-80 text-white font-bold rounded-lg transition-all duration-200 text-lg"
            style={{ boxShadow: '0 4px 15px #ff006e66' }}
          >
            🔄 PLAY AGAIN
          </button>
          
          <button
            onClick={onBackToMenu}
            className="w-full py-3 bg-arcade-secondary bg-opacity-20 hover:bg-opacity-30 text-arcade-secondary font-bold rounded-lg transition-all duration-200"
          >
            📋 BACK TO MENU
          </button>
        </div>
      </div>
    </div>
  );
};
