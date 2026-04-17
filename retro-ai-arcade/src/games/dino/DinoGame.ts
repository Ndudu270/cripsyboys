// Chrome Dino Runner Game Implementation

import { GameAdapter, DinoState, DinoAction } from '../../types/game';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 300;
const GROUND_Y = 250;
const DINO_X = 50;
const GRAVITY = 0.6;
const JUMP_FORCE = -12;
const DINO_WIDTH = 44;
const DINO_HEIGHT = 47;
const DINO_DUCK_HEIGHT = 30;

export class DinoGame implements GameAdapter<DinoState, DinoAction> {
  private dinoY: number = GROUND_Y - DINO_HEIGHT;
  private dinoVelocity: number = 0;
  private isJumping: boolean = false;
  private isDucking: boolean = false;
  private obstacles: { x: number; type: 'bird' | 'cactus'; width: number; height: number; y?: number }[] = [];
  private clouds: { x: number; y: number; size: number }[] = [];
  private score: number = 0;
  private highScore: number = 0;
  private isGameOver: boolean = false;
  private isPaused: boolean = false;
  private gameSpeed: number = 6;
  private spawnTimer: number = 0;
  private cloudTimer: number = 0;

  constructor() {
    this.initClouds();
  }

  private initClouds(): void {
    for (let i = 0; i < 5; i++) {
      this.clouds.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * 100 + 20,
        size: Math.random() * 20 + 20,
      });
    }
  }

  reset(): void {
    this.dinoY = GROUND_Y - DINO_HEIGHT;
    this.dinoVelocity = 0;
    this.isJumping = false;
    this.isDucking = false;
    this.obstacles = [];
    this.score = 0;
    this.isGameOver = false;
    this.isPaused = false;
    this.gameSpeed = 6;
    this.spawnTimer = 0;
    this.initClouds();
  }

  step(action: DinoAction): void {
    if (this.isGameOver || this.isPaused) return;

    switch (action.type) {
      case 'JUMP':
        if (!this.isJumping && !this.isDucking) {
          this.dinoVelocity = JUMP_FORCE;
          this.isJumping = true;
        }
        break;
        
      case 'DUCK':
        if (!this.isJumping) {
          this.isDucking = true;
        }
        break;
        
      case 'RELEASE_DUCK':
        this.isDucking = false;
        break;
    }
  }

  update(deltaTime: number): void {
    if (this.isGameOver || this.isPaused) return;

    const dt = deltaTime / 16.67; // Normalize to ~60fps

    // Update dino physics
    if (this.isJumping) {
      this.dinoVelocity += GRAVITY * dt;
      this.dinoY += this.dinoVelocity * dt;

      const currentDinoHeight = this.isDucking ? DINO_DUCK_HEIGHT : DINO_HEIGHT;
      if (this.dinoY >= GROUND_Y - currentDinoHeight) {
        this.dinoY = GROUND_Y - currentDinoHeight;
        this.dinoVelocity = 0;
        this.isJumping = false;
      }
    }

    // Spawn obstacles
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnObstacle();
      this.spawnTimer = Math.random() * 60 + 90; // Random interval
    }

    // Spawn clouds
    this.cloudTimer -= dt;
    if (this.cloudTimer <= 0) {
      this.clouds.push({
        x: CANVAS_WIDTH,
        y: Math.random() * 100 + 20,
        size: Math.random() * 20 + 20,
      });
      this.cloudTimer = Math.random() * 200 + 100;
    }

    // Update obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.obstacles[i];
      obstacle.x -= this.gameSpeed * dt;

      if (obstacle.x + obstacle.width < 0) {
        this.obstacles.splice(i, 1);
        this.score += 10;
        
        // Increase speed gradually
        if (this.score % 50 === 0) {
          this.gameSpeed = Math.min(15, this.gameSpeed + 0.5);
        }
      }
    }

    // Update clouds
    for (let i = this.clouds.length - 1; i >= 0; i--) {
      this.clouds[i].x -= this.gameSpeed * 0.3 * dt;
      if (this.clouds[i].x + this.clouds[i].size < 0) {
        this.clouds.splice(i, 1);
      }
    }

    // Check collisions
    this.checkCollisions();

    // Increment score over time
    this.score += 0.01 * dt;
  }

  private spawnObstacle(): void {
    const type = Math.random() > 0.7 ? 'bird' : 'cactus';
    
    if (type === 'bird') {
      // Bird can be at different heights
      const heights = [GROUND_Y - 40, GROUND_Y - 70, GROUND_Y - 100];
      const y = heights[Math.floor(Math.random() * heights.length)];
      this.obstacles.push({
        x: CANVAS_WIDTH,
        type: 'bird',
        width: 46,
        height: 30,
        y,
      });
    } else {
      // Cactus variants
      const sizes = [
        { w: 25, h: 50 },
        { w: 50, h: 50 },
        { w: 75, h: 50 },
      ];
      const size = sizes[Math.floor(Math.random() * sizes.length)];
      this.obstacles.push({
        x: CANVAS_WIDTH,
        type: 'cactus',
        width: size.w,
        height: size.h,
        y: GROUND_Y - size.h,
      });
    }
  }

  private checkCollisions(): void {
    const dinoWidth = this.isDucking ? DINO_WIDTH * 1.3 : DINO_WIDTH;
    const dinoHeight = this.isDucking ? DINO_DUCK_HEIGHT : DINO_HEIGHT;
    const dinoX = DINO_X;
    const dinoY = this.dinoY;

    for (const obstacle of this.obstacles) {
      const obsX = obstacle.x;
      const obsY = obstacle.y ?? GROUND_Y - obstacle.height;
      const obsWidth = obstacle.width;
      const obsHeight = obstacle.height;

      // AABB collision detection with some padding
      const padding = 8;
      if (
        dinoX + padding < obsX + obsWidth - padding &&
        dinoX + dinoWidth - padding > obsX + padding &&
        dinoY + padding < obsY + obsHeight - padding &&
        dinoY + dinoHeight - padding > obsY + padding
      ) {
        this.isGameOver = true;
        if (Math.floor(this.score) > this.highScore) {
          this.highScore = Math.floor(this.score);
        }
        return;
      }
    }
  }

  getState(): DinoState {
    return {
      dinoY: this.dinoY,
      dinoVelocity: this.dinoVelocity,
      isJumping: this.isJumping,
      isDucking: this.isDucking,
      obstacles: this.obstacles.map(o => ({ x: o.x, type: o.type })),
      clouds: this.clouds.map(c => ({ x: c.x, y: c.y })),
      groundY: GROUND_Y,
      gameSpeed: this.gameSpeed,
      score: Math.floor(this.score),
      highScore: this.highScore,
      isGameOver: this.isGameOver,
      isPaused: this.isPaused,
    };
  }

  isDone(): boolean {
    return this.isGameOver;
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Clear canvas with gradient sky
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#0a0a0f');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (const cloud of this.clouds) {
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, cloud.size, 0, Math.PI * 2);
      ctx.arc(cloud.x + cloud.size * 0.5, cloud.y - cloud.size * 0.3, cloud.size * 0.7, 0, Math.PI * 2);
      ctx.arc(cloud.x + cloud.size, cloud.y, cloud.size * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw ground
    ctx.fillStyle = '#3a86ff';
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 4);
    
    // Ground line pattern
    ctx.strokeStyle = '#3a86ff';
    ctx.setLineDash([20, 10]);
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + 10);
    ctx.lineTo(CANVAS_WIDTH, GROUND_Y + 10);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw dino
    this.drawDino(ctx);

    // Draw obstacles
    for (const obstacle of this.obstacles) {
      if (obstacle.type === 'cactus') {
        this.drawCactus(ctx, obstacle);
      } else {
        this.drawBird(ctx, obstacle);
      }
    }

    // Draw score
    ctx.fillStyle = '#edf2f4';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`HI ${String(this.highScore).padStart(5, '0')}  ${String(Math.floor(this.score)).padStart(5, '0')}`, CANVAS_WIDTH - 20, 40);
  }

  private drawDino(ctx: CanvasRenderingContext2D): void {
    const x = DINO_X;
    const y = this.dinoY;
    const width = this.isDucking ? DINO_WIDTH * 1.3 : DINO_WIDTH;
    const height = this.isDucking ? DINO_DUCK_HEIGHT : DINO_HEIGHT;

    ctx.fillStyle = '#06d6a0';
    
    // Body
    ctx.fillRect(x, y, width, height);
    
    // Eye
    ctx.fillStyle = '#0a0a0f';
    if (this.isDucking) {
      ctx.fillRect(x + width - 12, y + 5, 6, 6);
    } else {
      ctx.fillRect(x + width - 12, y + 8, 6, 6);
    }
    
    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(x, y, width, 4);
  }

  private drawCactus(ctx: CanvasRenderingContext2D, obstacle: { x: number; width: number; height: number; y?: number }): void {
    const x = obstacle.x;
    const y = obstacle.y ?? GROUND_Y - obstacle.height;
    const w = obstacle.width;
    const h = obstacle.height;

    ctx.fillStyle = '#06d6a0';
    
    // Main stem
    ctx.fillRect(x + w * 0.35, y, w * 0.3, h);
    
    // Left arm
    ctx.fillRect(x, y + h * 0.3, w * 0.35, h * 0.15);
    ctx.fillRect(x, y + h * 0.15, w * 0.1, h * 0.3);
    
    // Right arm
    ctx.fillRect(x + w * 0.65, y + h * 0.4, w * 0.35, h * 0.15);
    ctx.fillRect(x + w * 0.9, y + h * 0.25, w * 0.1, h * 0.3);
  }

  private drawBird(ctx: CanvasRenderingContext2D, obstacle: { x: number; width: number; height: number; y?: number }): void {
    const x = obstacle.x;
    const y = obstacle.y ?? GROUND_Y - obstacle.height;
    const w = obstacle.width;
    const h = obstacle.height;

    ctx.fillStyle = '#ff006e';
    
    // Body
    ctx.fillRect(x, y + h * 0.3, w * 0.6, h * 0.4);
    
    // Head
    ctx.fillRect(x + w * 0.5, y + h * 0.2, w * 0.3, h * 0.3);
    
    // Beak
    ctx.fillRect(x + w * 0.8, y + h * 0.35, w * 0.2, h * 0.1);
    
    // Wings (animated)
    const wingOffset = Math.sin(Date.now() / 50) * 5;
    ctx.fillRect(x + w * 0.2, y + h * 0.2 + wingOffset, w * 0.3, h * 0.2);
  }

  getDimensions(): { width: number; height: number } {
    return { width: CANVAS_WIDTH, height: CANVAS_HEIGHT };
  }
}
