// Chrome Dino AI Agent - Reacts to obstacles based on distance and type

import { DinoState, DinoAction } from '../../types/game';

const DINO_X = 50;
const GROUND_Y = 250;
const DINO_HEIGHT = 47;
const DINO_DUCK_HEIGHT = 30;

export class DinoAI {
  private jumpCooldown: number = 0;
  private duckCooldown: number = 0;

  decide(state: DinoState): DinoAction {
    if (state.isGameOver) {
      return { type: 'NONE' };
    }

    // Find the closest obstacle
    const closestObstacle = this.findClosestObstacle(state);
    
    if (!closestObstacle) {
      // No obstacle ahead, release duck if active
      this.jumpCooldown--;
      this.duckCooldown--;
      return { type: 'RELEASE_DUCK' };
    }

    const dinoY = state.dinoY;
    const isJumping = state.isJumping;
    const isDucking = state.isDucking;
    
    const obstacleX = closestObstacle.x;
    const obstacleType = closestObstacle.type;
    
    // Calculate distance to obstacle
    const dinoWidth = isDucking ? 57 : 44;
    const distance = obstacleX - (DINO_X + dinoWidth);

    this.jumpCooldown--;
    this.duckCooldown--;

    // Bird logic - duck if bird is at head height and close enough
    if (obstacleType === 'bird') {
      // Bird heights: GROUND_Y - 40, GROUND_Y - 70, GROUND_Y - 100
      const birdY = obstacleX; // We need actual Y, but we only have x in simplified state
      const lowBirdY = GROUND_Y - 40;
      
      // If bird is low enough to hit dino's head
      if (lowBirdY < GROUND_Y - 20 && distance > 50 && distance < 150 && !isJumping && this.duckCooldown <= 0) {
        this.duckCooldown = 20;
        return { type: 'DUCK' };
      }
      
      // Jump over bird if it's too high to duck under
      if (lowBirdY >= GROUND_Y - 20 && distance > 80 && distance < 180 && !isJumping && this.jumpCooldown <= 0) {
        this.jumpCooldown = 30;
        return { type: 'JUMP' };
      }
      
      if (distance < 0) {
        return { type: 'RELEASE_DUCK' };
      }
    }

    // Cactus logic
    if (obstacleType === 'cactus') {
      // Jump when cactus is at the right distance
      if (distance > 60 && distance < 120 && !isJumping && this.jumpCooldown <= 0) {
        this.jumpCooldown = 35;
        return { type: 'JUMP' };
      }
      
      // For wide cacti, might need double jump timing
      if (distance > 30 && distance < 60 && isJumping && state.dinoVelocity > 0) {
        // Already jumping and falling, let it be
        return { type: 'NONE' };
      }
    }

    return { type: 'NONE' };
  }

  private findClosestObstacle(state: DinoState): { x: number; type: 'bird' | 'cactus' } | null {
    const dinoWidth = state.isDucking ? 57 : 44;
    const dinoRightEdge = DINO_X + dinoWidth;
    
    // Filter obstacles that are ahead of dino and on ground level
    const aheadObstacles = state.obstacles.filter(obs => obs.x > dinoRightEdge - 50);
    
    if (aheadObstacles.length === 0) {
      return null;
    }
    
    // Find the closest one
    return aheadObstacles.reduce((closest, current) => {
      return current.x < closest.x ? current : closest;
    });
  }
}
