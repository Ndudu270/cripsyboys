import React from 'react';
import { GameCard } from '../components/GameCard';

const games = [
  {
    id: 'tetris',
    title: 'TETRIS',
    description: 'Stack falling blocks to clear lines. AI uses heuristic evaluation for optimal placement.',
    color: '#a000f0',
    icon: (
      <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
        <rect x="2" y="6" width="6" height="6" rx="1" />
        <rect x="10" y="6" width="6" height="6" rx="1" />
        <rect x="6" y="12" width="6" height="6" rx="1" />
        <rect x="12" y="12" width="6" height="6" rx="1" />
      </svg>
    ),
  },
  {
    id: 'snake',
    title: 'SNAKE',
    description: 'Guide the snake to eat food and grow. AI uses BFS pathfinding with collision avoidance.',
    color: '#06d6a0',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    id: 'dino',
    title: 'DINO RUNNER',
    description: 'Jump and duck to avoid obstacles. AI reacts based on obstacle distance and type.',
    color: '#3a86ff',
    icon: (
      <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
        <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>
      </svg>
    ),
  },
];

export const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-arcade-bg to-black">
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h2 
            className="text-5xl md:text-7xl font-bold font-pixel mb-6 text-arcade-text"
            style={{ textShadow: '0 0 20px #ff006e, 0 0 40px #3a86ff' }}
          >
            RETRO AI ARCADE
          </h2>
          <p className="text-xl text-arcade-muted max-w-2xl mx-auto mb-8">
            Classic arcade games reimagined with AI-powered autoplay. Watch intelligent agents 
            master your favorite retro games or take control yourself!
          </p>
          
          {/* Feature badges */}
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            <span className="px-4 py-2 bg-arcade-primary bg-opacity-20 text-arcade-primary rounded-full text-sm font-semibold">
              🤖 AI Autoplay
            </span>
            <span className="px-4 py-2 bg-arcade-secondary bg-opacity-20 text-arcade-secondary rounded-full text-sm font-semibold">
              🎮 Manual Control
            </span>
            <span className="px-4 py-2 bg-arcade-accent bg-opacity-20 text-arcade-accent rounded-full text-sm font-semibold">
              🏆 High Scores
            </span>
            <span className="px-4 py-2 bg-arcade-success bg-opacity-20 text-arcade-success rounded-full text-sm font-semibold">
              📱 Responsive
            </span>
          </div>
        </div>
      </section>

      {/* Games Grid */}
      <section id="games" className="py-16 px-4">
        <div className="container mx-auto">
          <h3 
            className="text-3xl font-bold font-pixel text-center mb-12 text-arcade-text"
            style={{ textShadow: '0 0 10px #06d6a0' }}
          >
            SELECT YOUR GAME
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {games.map((game) => (
              <GameCard
                key={game.id}
                id={game.id}
                title={game.title}
                description={game.description}
                color={game.color}
                icon={game.icon}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 bg-arcade-bg bg-opacity-50">
        <div className="container mx-auto max-w-4xl">
          <h3 
            className="text-2xl font-bold font-pixel text-center mb-12 text-arcade-text"
          >
            HOW IT WORKS
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-arcade-primary bg-opacity-20 rounded-full flex items-center justify-center text-3xl">
                1️⃣
              </div>
              <h4 className="font-bold text-arcade-text mb-2">Choose a Game</h4>
              <p className="text-arcade-muted text-sm">Select from Tetris, Snake, or Dino Runner</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-arcade-secondary bg-opacity-20 rounded-full flex items-center justify-center text-3xl">
                2️⃣
              </div>
              <h4 className="font-bold text-arcade-text mb-2">Toggle AI Mode</h4>
              <p className="text-arcade-muted text-sm">Watch AI play or take manual control</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-arcade-accent bg-opacity-20 rounded-full flex items-center justify-center text-3xl">
                3️⃣
              </div>
              <h4 className="font-bold text-arcade-text mb-2">Beat High Scores</h4>
              <p className="text-arcade-muted text-sm">Compete for the highest score</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
