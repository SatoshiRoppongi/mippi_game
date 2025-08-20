// Enemy character classes

class Enemy {
    constructor(x, y, type = 'goomba') {
        this.x = x;
        this.y = y;
        this.width = 24;
        this.height = 24;
        this.velocityX = -1; // Moving left by default
        this.velocityY = 0;
        this.onGround = false;
        this.isAlive = true;
        this.type = type;
        this.facing = -1; // -1 for left, 1 for right
        
        // Animation properties
        this.animationFrame = 0;
        this.animationTimer = 0;
        this.animationSpeed = 30; // Slower animation for enemies
        this.maxAnimationFrames = 2;
        
        // Death animation
        this.deathTimer = 0;
        this.maxDeathTimer = 30;
        this.isBeingSquashed = false;
    }

    // Update enemy state
    update(platforms) {
        if (!this.isAlive) {
            if (this.isBeingSquashed) {
                this.deathTimer++;
                return this.deathTimer >= this.maxDeathTimer;
            }
            return true; // Remove dead enemies
        }

        // Simple AI: move in one direction until hitting something
        this.x += this.velocityX;

        // Update animation
        this.animationTimer++;
        if (this.animationTimer >= this.animationSpeed) {
            this.animationTimer = 0;
            this.animationFrame = (this.animationFrame + 1) % this.maxAnimationFrames;
        }

        // Check if enemy should turn around (edge detection)
        const groundCheckX = this.facing === 1 ? this.x + this.width : this.x;
        const groundCheckY = this.y + this.height + 5;
        
        let foundGround = false;
        for (let platform of platforms) {
            if (groundCheckX >= platform.x && 
                groundCheckX <= platform.x + platform.width &&
                groundCheckY >= platform.y &&
                groundCheckY <= platform.y + platform.height + 10) {
                foundGround = true;
                break;
            }
        }

        // Turn around if no ground ahead or hit a wall
        if (!foundGround) {
            this.velocityX *= -1;
            this.facing *= -1;
        }

        return false; // Don't remove this enemy
    }

    // Check collision with player
    checkPlayerCollision(player) {
        if (!this.isAlive || !player.isAlive) return null;

        if (Utils.checkCollision(this, player)) {
            // Check if player is falling down and hits enemy from above
            if (player.velocityY > 0 && player.y < this.y - 5) {
                return 'stomp'; // Player stomped on enemy
            } else {
                return 'damage'; // Player takes damage
            }
        }
        return null;
    }

    // Enemy gets stomped by player
    getStomped() {
        this.isAlive = false;
        this.isBeingSquashed = true;
        this.deathTimer = 0;
        this.height = 12; // Squash the enemy
    }

    // Render the enemy
    render(ctx, cameraX = 0) {
        const renderX = this.x - cameraX;
        const renderY = this.y;

        if (this.isBeingSquashed) {
            // Render squashed enemy
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(renderX, renderY, this.width, this.height);
        } else if (this.isAlive) {
            // Render living enemy based on type
            this.renderByType(ctx, renderX, renderY);
        }

        // Debug: Draw collision box (uncomment for debugging)
        // ctx.strokeStyle = 'blue';
        // ctx.strokeRect(renderX, renderY, this.width, this.height);
    }

    // Render enemy based on type
    renderByType(ctx, renderX, renderY) {
        switch (this.type) {
            case 'goomba':
                this.renderGoomba(ctx, renderX, renderY);
                break;
            case 'koopa':
                this.renderKoopa(ctx, renderX, renderY);
                break;
            default:
                this.renderGoomba(ctx, renderX, renderY);
        }
    }

    // Render Goomba-style enemy
    renderGoomba(ctx, renderX, renderY) {
        // Body
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(renderX + 2, renderY + 8, this.width - 4, this.height - 8);
        
        // Head
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(renderX, renderY + 2, this.width, 12);
        
        // Eyes
        ctx.fillStyle = '#000';
        const eyeOffset = this.animationFrame * 2;
        ctx.fillRect(renderX + 4 + eyeOffset, renderY + 4, 3, 3);
        ctx.fillRect(renderX + this.width - 7 + eyeOffset, renderY + 4, 3, 3);
        
        // Feet (simple animation)
        ctx.fillStyle = '#654321';
        if (this.animationFrame === 0) {
            ctx.fillRect(renderX + 2, renderY + this.height - 2, 6, 2);
            ctx.fillRect(renderX + this.width - 8, renderY + this.height - 2, 6, 2);
        } else {
            ctx.fillRect(renderX, renderY + this.height - 2, 6, 2);
            ctx.fillRect(renderX + this.width - 6, renderY + this.height - 2, 6, 2);
        }
    }

    // Render Koopa-style enemy
    renderKoopa(ctx, renderX, renderY) {
        // Shell
        ctx.fillStyle = '#228B22';
        ctx.fillRect(renderX + 1, renderY + 6, this.width - 2, this.height - 6);
        
        // Shell pattern
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(renderX + 3, renderY + 8, this.width - 6, 4);
        ctx.fillRect(renderX + 5, renderY + 14, this.width - 10, 4);
        
        // Head
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(renderX + 6, renderY + 2, 12, 8);
        
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(renderX + 8, renderY + 4, 2, 2);
        ctx.fillRect(renderX + 14, renderY + 4, 2, 2);
        
        // Feet
        ctx.fillStyle = '#8B4513';
        const feetY = renderY + this.height - 2;
        if (this.animationFrame === 0) {
            ctx.fillRect(renderX + 3, feetY, 4, 2);
            ctx.fillRect(renderX + this.width - 7, feetY, 4, 2);
        } else {
            ctx.fillRect(renderX + 1, feetY, 4, 2);
            ctx.fillRect(renderX + this.width - 5, feetY, 4, 2);
        }
    }
}

// Enemy manager class
class EnemyManager {
    constructor() {
        this.enemies = [];
    }

    // Add enemy to the game
    addEnemy(x, y, type = 'goomba') {
        this.enemies.push(new Enemy(x, y, type));
    }

    // Update all enemies
    update(platforms, physics) {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            
            // Apply physics to enemy
            physics.applyGravity(enemy);
            physics.checkPlatformCollisions(enemy, platforms);
            
            // Update enemy
            const shouldRemove = enemy.update(platforms);
            
            // Remove dead enemies after animation
            if (shouldRemove) {
                this.enemies.splice(i, 1);
            }
        }
    }

    // Check collisions with player
    checkPlayerCollisions(player) {
        for (let enemy of this.enemies) {
            const collision = enemy.checkPlayerCollision(player);
            if (collision) {
                return { enemy, type: collision };
            }
        }
        return null;
    }

    // Render all enemies
    render(ctx, cameraX) {
        for (let enemy of this.enemies) {
            enemy.render(ctx, cameraX);
        }
    }

    // Clear all enemies
    clear() {
        this.enemies = [];
    }

    // Get number of living enemies
    getLivingEnemyCount() {
        return this.enemies.filter(enemy => enemy.isAlive).length;
    }
}