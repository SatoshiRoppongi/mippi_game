// Physics engine for the game

class Physics {
    constructor() {
        this.gravity = 0.5;
        this.maxFallSpeed = 10;
        this.friction = 0.8;
    }

    // Apply gravity to an entity
    applyGravity(entity) {
        if (!entity.onGround) {
            entity.velocityY += this.gravity;
            entity.velocityY = Math.min(entity.velocityY, this.maxFallSpeed);
        }
    }

    // Apply stronger friction for immediate stop
    applyFriction(entity) {
        if (entity.onGround) {
            // Stronger friction for immediate stopping
            entity.velocityX *= 0.3; // Much stronger friction
            if (Math.abs(entity.velocityX) < 0.5) {
                entity.velocityX = 0; // Stop immediately when slow
            }
        }
    }

    // Update entity position based on velocity
    updatePosition(entity) {
        entity.x += entity.velocityX;
        entity.y += entity.velocityY;
    }

    // Check collision between entity and platforms
    checkPlatformCollisions(entity, platforms) {
        entity.onGround = false;
        
        for (let platform of platforms) {
            if (Utils.checkCollision(entity, platform)) {
                // Check if entity is falling down and hitting platform from above
                if (entity.velocityY > 0 && entity.y < platform.y) {
                    entity.y = platform.y - entity.height;
                    entity.velocityY = 0;
                    entity.onGround = true;
                    entity.canJump = true;
                }
                // Check if entity is moving up and hitting platform from below
                else if (entity.velocityY < 0 && entity.y > platform.y) {
                    entity.y = platform.y + platform.height;
                    entity.velocityY = 0;
                }
                // Check horizontal collisions
                else if (entity.velocityX > 0 && entity.x < platform.x) {
                    entity.x = platform.x - entity.width;
                    entity.velocityX = 0;
                }
                else if (entity.velocityX < 0 && entity.x > platform.x) {
                    entity.x = platform.x + platform.width;
                    entity.velocityX = 0;
                }
            }
        }
    }

    // Check if entity has fallen off the screen
    checkBounds(entity, screenWidth, screenHeight) {
        // Check if fallen off the bottom
        if (entity.y > screenHeight) {
            return 'fell';
        }
        
        // Keep entity within horizontal bounds
        if (entity.x < 0) {
            entity.x = 0;
            entity.velocityX = 0;
        }
        
        return null;
    }
}