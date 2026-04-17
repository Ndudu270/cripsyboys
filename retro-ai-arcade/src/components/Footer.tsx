import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-arcade-bg border-t border-arcade-muted border-opacity-30 py-8 mt-auto">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Copyright */}
          <div className="text-center md:text-left">
            <p className="text-arcade-muted text-sm">
              © 2024 Retro AI Arcade. Built with ❤️ and AI.
            </p>
          </div>

          {/* Tech Stack Badges */}
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <span className="px-3 py-1 bg-arcade-muted bg-opacity-20 text-arcade-text text-xs rounded-full">
              React
            </span>
            <span className="px-3 py-1 bg-arcade-muted bg-opacity-20 text-arcade-text text-xs rounded-full">
              TypeScript
            </span>
            <span className="px-3 py-1 bg-arcade-muted bg-opacity-20 text-arcade-text text-xs rounded-full">
              Canvas API
            </span>
            <span className="px-3 py-1 bg-arcade-muted bg-opacity-20 text-arcade-text text-xs rounded-full">
              Web Workers
            </span>
          </div>

          {/* Links */}
          <div className="flex items-center gap-4">
            <a 
              href="#" 
              className="text-arcade-muted hover:text-arcade-primary transition-colors text-sm"
            >
              Privacy
            </a>
            <a 
              href="#" 
              className="text-arcade-muted hover:text-arcade-primary transition-colors text-sm"
            >
              Terms
            </a>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-arcade-muted hover:text-arcade-primary transition-colors text-sm"
            >
              GitHub ↗
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
