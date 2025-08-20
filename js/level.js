// Level and map system

class Level {
    constructor(levelData) {
        this.width = levelData.width || 2400;
        this.height = levelData.height || 600;
        this.platforms = levelData.platforms || [];
        this.enemies = levelData.enemies || [];
        this.playerStart = levelData.playerStart || { x: 50, y: 400 };
        this.goal = levelData.goal || { x: this.width - 100, y: 400, width: 50, height: 100 };
        this.background = levelData.background || '#87CEEB';
        
        // Collectibles (optional)
        this.collectibles = levelData.collectibles || [];
    }

    // Check if player reached the goal
    checkGoalCollision(player) {
        return Utils.checkCollision(player, this.goal);
    }

    // Render the level
    render(ctx, cameraX) {
        // Draw background
        ctx.fillStyle = this.background;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // Draw background elements (clouds, hills, etc.)
        this.drawBackground(ctx, cameraX);

        // Draw platforms
        for (let platform of this.platforms) {
            this.drawPlatform(ctx, platform, cameraX);
        }

        // Draw goal
        this.drawGoal(ctx, cameraX);

        // Draw collectibles
        for (let collectible of this.collectibles) {
            this.drawCollectible(ctx, collectible, cameraX);
        }
    }

    // Draw background elements
    drawBackground(ctx, cameraX) {
        // Draw clouds
        ctx.fillStyle = '#FFF';
        const cloudPositions = [
            { x: 200, y: 50, size: 1 },
            { x: 600, y: 80, size: 0.8 },
            { x: 1200, y: 40, size: 1.2 },
            { x: 1800, y: 70, size: 0.9 },
        ];

        for (let cloud of cloudPositions) {
            this.drawCloud(ctx, cloud.x - cameraX * 0.3, cloud.y, cloud.size);
        }

        // Draw distant hills
        ctx.fillStyle = '#98FB98';
        const hillPositions = [
            { x: 0, y: 400, width: 300, height: 200 },
            { x: 400, y: 450, width: 200, height: 150 },
            { x: 800, y: 420, width: 400, height: 180 },
            { x: 1500, y: 440, width: 300, height: 160 },
        ];

        for (let hill of hillPositions) {
            const hillX = hill.x - cameraX * 0.1;
            this.drawHill(ctx, hillX, hill.y, hill.width, hill.height);
        }
    }

    // Draw a cloud
    drawCloud(ctx, x, y, size) {
        ctx.save();
        ctx.scale(size, size);
        const scaledX = x / size;
        const scaledY = y / size;
        
        // Main cloud body
        ctx.beginPath();
        ctx.arc(scaledX, scaledY, 20, 0, Math.PI * 2);
        ctx.arc(scaledX + 25, scaledY, 25, 0, Math.PI * 2);
        ctx.arc(scaledX + 50, scaledY, 20, 0, Math.PI * 2);
        ctx.arc(scaledX + 25, scaledY - 20, 20, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }

    // Draw a hill
    drawHill(ctx, x, y, width, height) {
        ctx.beginPath();
        ctx.ellipse(x + width / 2, y, width / 2, height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw platform
    drawPlatform(ctx, platform, cameraX) {
        const renderX = platform.x - cameraX;
        const renderY = platform.y;

        // Don't draw if platform is off-screen
        if (renderX + platform.width < 0 || renderX > ctx.canvas.width) {
            return;
        }

        // Platform type determines appearance
        switch (platform.type) {
            case 'ground':
                this.drawGroundPlatform(ctx, renderX, renderY, platform.width, platform.height);
                break;
            case 'brick':
                this.drawBrickPlatform(ctx, renderX, renderY, platform.width, platform.height);
                break;
            case 'pipe':
                this.drawPipe(ctx, renderX, renderY, platform.width, platform.height);
                break;
            default:
                this.drawGroundPlatform(ctx, renderX, renderY, platform.width, platform.height);
        }
    }

    // Draw ground platform
    drawGroundPlatform(ctx, x, y, width, height) {
        // Grass top
        ctx.fillStyle = '#90EE90';
        ctx.fillRect(x, y, width, 8);

        // Dirt body
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x, y + 8, width, height - 8);

        // Add some texture
        ctx.fillStyle = '#A0522D';
        for (let i = 0; i < width; i += 20) {
            for (let j = 8; j < height; j += 15) {
                ctx.fillRect(x + i + 2, y + j + 2, 4, 4);
            }
        }
    }

    // Draw brick platform
    drawBrickPlatform(ctx, x, y, width, height) {
        const brickWidth = 32;
        const brickHeight = 16;

        for (let bx = 0; bx < width; bx += brickWidth) {
            for (let by = 0; by < height; by += brickHeight) {
                // Offset alternate rows
                const offsetX = (by / brickHeight) % 2 === 1 ? brickWidth / 2 : 0;
                const actualX = x + bx + offsetX;
                
                if (actualX < x + width) {
                    this.drawBrick(ctx, actualX, y + by, 
                        Math.min(brickWidth, x + width - actualX), brickHeight);
                }
            }
        }
    }

    // Draw individual brick
    drawBrick(ctx, x, y, width, height) {
        // Brick body
        ctx.fillStyle = '#B22222';
        ctx.fillRect(x, y, width, height);

        // Brick outline
        ctx.strokeStyle = '#8B0000';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, width, height);

        // Highlight
        ctx.fillStyle = '#DC143C';
        ctx.fillRect(x + 1, y + 1, width - 2, 2);
    }

    // Draw pipe
    drawPipe(ctx, x, y, width, height) {
        // Pipe body
        ctx.fillStyle = '#228B22';
        ctx.fillRect(x, y, width, height);

        // Pipe top
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(x - 4, y, width + 8, 16);

        // Pipe highlights
        ctx.fillStyle = '#90EE90';
        ctx.fillRect(x + 4, y + 4, 4, height - 4);
        ctx.fillRect(x + width - 8, y + 4, 4, height - 4);
    }

    // Draw goal
    drawGoal(ctx, cameraX) {
        const renderX = this.goal.x - cameraX;
        const renderY = this.goal.y;

        // Goal flag pole
        ctx.fillStyle = '#654321';
        ctx.fillRect(renderX + 20, renderY, 8, this.goal.height);

        // Goal flag
        ctx.fillStyle = '#FF6347';
        ctx.fillRect(renderX + 28, renderY, 30, 20);

        // Flag details
        ctx.fillStyle = '#FFF';
        ctx.font = '12px Arial';
        ctx.fillText('ゴール！', renderX + 32, renderY + 12);
    }

    // Draw collectible
    drawCollectible(ctx, collectible, cameraX) {
        if (!collectible.collected) {
            const renderX = collectible.x - cameraX;
            const renderY = collectible.y;

            // Simple coin animation
            const time = Date.now() * 0.005;
            const bounce = Math.sin(time + collectible.x * 0.01) * 3;

            // Coin body
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(renderX + 10, renderY + 10 + bounce, 8, 0, Math.PI * 2);
            ctx.fill();

            // Coin highlight
            ctx.fillStyle = '#FFF';
            ctx.beginPath();
            ctx.arc(renderX + 8, renderY + 8 + bounce, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// Level manager
class LevelManager {
    constructor() {
        this.currentLevel = null;
        this.levels = this.createLevels();
        this.currentLevelIndex = 0;
    }

    // Create predefined levels
    createLevels() {
        return [
            // Level 1 - Simple introduction level
            new Level({
                width: 2400,
                height: 600,
                playerStart: { x: 50, y: 404 },  // 500 - 96 = 404 (ground Y - player height)
                goal: { x: 2200, y: 400, width: 50, height: 100 },
                platforms: [
                    // Ground platforms
                    { x: 0, y: 500, width: 400, height: 100, type: 'ground' },
                    { x: 500, y: 500, width: 300, height: 100, type: 'ground' },
                    { x: 900, y: 500, width: 400, height: 100, type: 'ground' },
                    { x: 1400, y: 500, width: 300, height: 100, type: 'ground' },
                    { x: 1800, y: 500, width: 600, height: 100, type: 'ground' },
                    
                    // Floating platforms
                    { x: 450, y: 400, width: 100, height: 20, type: 'brick' },
                    { x: 850, y: 350, width: 100, height: 20, type: 'brick' },
                    { x: 1350, y: 400, width: 100, height: 20, type: 'brick' },
                    { x: 1650, y: 350, width: 100, height: 20, type: 'brick' },

                    // Obstacles
                    { x: 700, y: 420, width: 48, height: 80, type: 'pipe' },
                    { x: 1200, y: 420, width: 48, height: 80, type: 'pipe' },
                ],
                enemies: [
                    { x: 300, y: 460, type: 'goomba' },
                    { x: 600, y: 460, type: 'goomba' },
                    { x: 1000, y: 460, type: 'koopa' },
                    { x: 1500, y: 460, type: 'goomba' },
                    { x: 1900, y: 460, type: 'koopa' },
                ],
                collectibles: [
                    { x: 480, y: 370, collected: false },
                    { x: 880, y: 320, collected: false },
                    { x: 1380, y: 370, collected: false },
                    { x: 1680, y: 320, collected: false },
                ]
            })
        ];
    }

    // Load current level
    loadLevel(index = 0) {
        this.currentLevelIndex = index;
        this.currentLevel = this.levels[index];
        return this.currentLevel;
    }

    // Get current level
    getCurrentLevel() {
        return this.currentLevel;
    }

    // Check if there's a next level
    hasNextLevel() {
        return this.currentLevelIndex < this.levels.length - 1;
    }

    // Load next level
    loadNextLevel() {
        if (this.hasNextLevel()) {
            return this.loadLevel(this.currentLevelIndex + 1);
        }
        return null;
    }
}