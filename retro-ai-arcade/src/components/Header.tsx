import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-arcade-bg border-b border-arcade-muted border-opacity-30 py-6">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="flex items-center gap-3 group">
            <div 
              className="w-12 h-12 bg-gradient-to-br from-arcade-primary to-arcade-accent rounded-lg flex items-center justify-center transform group-hover:rotate-6 transition-transform"
              style={{ boxShadow: '0 0 20px #ff006e66' }}
            >
              <span className="text-2xl">🕹️</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold font-pixel text-arcade-text"
                style={{ textShadow: '0 0 10px #ff006e' }}
              >
                RETRO AI ARCADE
              </h1>
              <p className="text-xs text-arcade-muted">Classic Games • AI Powered</p>
            </div>
          </a>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <a 
              href="/" 
              className="text-arcade-text hover:text-arcade-primary transition-colors text-sm font-semibold"
            >
              🏠 HOME
            </a>
            <a 
              href="/#games" 
              className="text-arcade-text hover:text-arcade-primary transition-colors text-sm font-semibold"
            >
              🎮 GAMES
            </a>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-arcade-text hover:text-arcade-primary transition-colors text-sm font-semibold"
            >
              📦 GITHUB
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
};
