import React from 'react';
import { Link } from 'react-router-dom';

interface GameCardProps {
  id: string;
  title: string;
  description: string;
  color: string;
  icon: React.ReactNode;
}

export const GameCard: React.FC<GameCardProps> = ({ title, description, color, icon }) => {
  return (
    <Link 
      to={`/play/${title.toLowerCase()}`}
      className="group block transform transition-all duration-300 hover:scale-105"
    >
      <div 
        className="relative overflow-hidden rounded-xl border-2 border-opacity-50 p-6 h-full"
        style={{ 
          borderColor: color,
          background: `linear-gradient(135deg, ${color}22 0%, #0a0a0f 100%)`,
        }}
      >
        {/* Glow effect */}
        <div 
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ 
            boxShadow: `inset 0 0 30px ${color}44`,
          }}
        />
        
        <div className="relative z-10">
          {/* Icon */}
          <div 
            className="w-16 h-16 mb-4 flex items-center justify-center rounded-lg"
            style={{ backgroundColor: `${color}33` }}
          >
            <div style={{ color }}>{icon}</div>
          </div>
          
          {/* Title */}
          <h3 
            className="text-2xl font-bold mb-2 font-pixel"
            style={{ color, textShadow: `0 0 10px ${color}` }}
          >
            {title}
          </h3>
          
          {/* Description */}
          <p className="text-arcade-muted text-sm leading-relaxed">
            {description}
          </p>
          
          {/* Play indicator */}
          <div className="mt-4 flex items-center gap-2 text-sm font-semibold" style={{ color }}>
            <span>PLAY NOW</span>
            <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
};
