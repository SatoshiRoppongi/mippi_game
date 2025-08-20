// Player character class (Mippi)

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 64;  // Doubled from 32
        this.height = 96; // Doubled from 48
        this.velocityX = 0;
        this.velocityY = 0;
        this.speed = 5;
        this.jumpPower = -12;
        this.onGround = false;
        this.canJump = false;
        this.facing = 1; // 1 for right, -1 for left
        this.isAlive = true;
        this.invulnerable = false;
        this.invulnerabilityTimer = 0;
        
        // Animation properties
        this.currentAnimation = 'idle';
        this.animationFrame = 0;
        this.animationTimer = 0;
        this.animationSpeed = 8;
        
        // Sprite properties (based on mippi.png - 3x4 grid)
        this.sprite = null;
        this.spriteWidth = 0; // Will be calculated from image
        this.spriteHeight = 0; // Will be calculated from image
        this.spriteCols = 3;
        this.spriteRows = 4;
        
        // FINAL SOLUTION: All states use row 0 (only working row)
        this.animations = {
            idle: { frames: 1, row: 0, startFrame: 1 },    // Row 0 middle frame - most stable
            walk: { frames: 3, row: 0, startFrame: 0 },    // Row 0 all frames - animation
            jump: { frames: 1, row: 0, startFrame: 0 },    // Row 0 first frame - jumping
            fall: { frames: 1, row: 0, startFrame: 2 }     // Row 0 last frame - falling
        };
    }

    // Load player sprite
    async loadSprite() {
        try {
            // Try to load the mippi.png file
            this.sprite = await Utils.loadImage('assets/images/mippi.png');
            
            // Calculate sprite dimensions based on the loaded image
            // CRITICAL FIX: Use exact division to prevent coordinate overflow
            this.spriteWidth = this.sprite.width / this.spriteCols;  // 1024/3 = 341.333...
            this.spriteHeight = this.sprite.height / this.spriteRows; // 1536/4 = 384
            
            console.log(`🎨 Mippi sprite loaded:`);
            console.log(`  Total image size: ${this.sprite.width}x${this.sprite.height}`);
            console.log(`  Grid: ${this.spriteCols}x${this.spriteRows}`);
            console.log(`  Calculated frame size: ${this.spriteWidth}x${this.spriteHeight}`);
            console.log(`  Player display size: ${this.width}x${this.height}`);
            console.log(`  Animation rows:`, this.animations);
        } catch (error) {
            console.log('Could not load mippi.png, using placeholder');
            this.createPlaceholderSprite();
        }
    }

    // Create a simple placeholder sprite if image can't be loaded
    createPlaceholderSprite() {
        this.spriteWidth = 64;
        this.spriteHeight = 96;
        
        const canvas = document.createElement('canvas');
        canvas.width = this.spriteWidth * this.spriteCols; // 3 columns
        canvas.height = this.spriteHeight * this.spriteRows; // 4 rows
        const ctx = canvas.getContext('2d');
        
        // Draw simple character representations for different animations
        for (let row = 0; row < this.spriteRows; row++) {
            for (let col = 0; col < this.spriteCols; col++) {
                const x = col * this.spriteWidth;
                const y = row * this.spriteHeight;
                
                // Body
                ctx.fillStyle = '#4CAF50';
                ctx.fillRect(x + 8, y + 16, 16, 24);
                
                // Head
                ctx.fillStyle = '#FFC107';
                ctx.fillRect(x + 10, y + 8, 12, 12);
                
                // Eyes
                ctx.fillStyle = '#000';
                ctx.fillRect(x + 12, y + 10, 2, 2);
                ctx.fillRect(x + 18, y + 10, 2, 2);
                
                // Legs (slightly different for walking animation)
                ctx.fillStyle = '#2196F3';
                if (row === 1 && col % 2 === 1) { // Walking animation
                    ctx.fillRect(x + 10, y + 40, 4, 6);
                    ctx.fillRect(x + 18, y + 38, 4, 8);
                } else {
                    ctx.fillRect(x + 10, y + 40, 4, 6);
                    ctx.fillRect(x + 18, y + 40, 4, 6);
                }
            }
        }
        
        this.sprite = canvas;
    }

    // Update player state
    update(input, platforms) {
        if (!this.isAlive) return;

        // Handle invulnerability
        if (this.invulnerable) {
            this.invulnerabilityTimer--;
            if (this.invulnerabilityTimer <= 0) {
                this.invulnerable = false;
            }
        }

        // Handle input
        this.handleInput(input);

        // Update animation
        this.updateAnimation();

        // Apply physics (handled by Physics class in game.js)
    }

    // Handle player input
    handleInput(input) {
        // Horizontal movement
        if (input.left) {
            this.velocityX = -this.speed;
            this.facing = -1;
            if (this.onGround && this.currentAnimation !== 'walk') {
                this.currentAnimation = 'walk';
                this.animationFrame = 0;
            }
        } else if (input.right) {
            this.velocityX = this.speed;
            this.facing = 1;
            if (this.onGround && this.currentAnimation !== 'walk') {
                this.currentAnimation = 'walk';
                this.animationFrame = 0;
            }
        } else {
            // IMMEDIATE STOP when no input
            this.velocityX = 0;
            if (this.onGround && this.currentAnimation === 'walk') {
                this.currentAnimation = 'idle';
                this.animationFrame = 0;
            }
        }

        // Jump
        if (input.jump && this.canJump && this.onGround) {
            this.velocityY = this.jumpPower;
            this.onGround = false;
            this.canJump = false;
            this.currentAnimation = 'jump';
            this.animationFrame = 0;
            
            // ジャンプ効果音を再生（グローバルのaudioManagerを使用）
            if (window.gameInstance && window.gameInstance.audioManager) {
                window.gameInstance.audioManager.playJump();
            }
        }

        // Update animation based on vertical movement
        if (!this.onGround) {
            if (this.velocityY < 0 && this.currentAnimation !== 'jump') {
                this.currentAnimation = 'jump';
                this.animationFrame = 0;
            } else if (this.velocityY > 0 && this.currentAnimation !== 'fall') {
                this.currentAnimation = 'fall';
                this.animationFrame = 0;
            }
        }
    }

    // Update animation frames
    updateAnimation() {
        this.animationTimer++;
        if (this.animationTimer >= this.animationSpeed) {
            this.animationTimer = 0;
            const maxFrames = this.animations[this.currentAnimation].frames;
            this.animationFrame = (this.animationFrame + 1) % maxFrames;
        }
    }

    // Take damage
    takeDamage() {
        if (!this.invulnerable && this.isAlive) {
            this.isAlive = false;
            return true;
        }
        return false;
    }

    // Make player invulnerable for a short time
    makeInvulnerable(duration = 60) { // 60 frames = 1 second at 60fps
        this.invulnerable = true;
        this.invulnerabilityTimer = duration;
    }

    // Jump on enemy (Mario-style)
    jumpOnEnemy() {
        this.velocityY = this.jumpPower * 0.7; // Smaller bounce
    }

    // Reset player position and state
    reset(x, y) {
        this.x = x;
        this.y = y;
        this.velocityX = 0;
        this.velocityY = 0;
        this.isAlive = true;
        this.invulnerable = false;
        this.invulnerabilityTimer = 0;
        this.onGround = false;
        this.canJump = false;
        this.currentAnimation = 'idle';
        this.animationFrame = 0;
        this.facing = 1;
    }

    // Render the player with PROPER sprite handling
    render(ctx, cameraX = 0) {
        if (!this.isAlive) return;

        // Apply invulnerability flashing effect
        if (this.invulnerable && Math.floor(this.invulnerabilityTimer / 5) % 2 === 0) {
            return; // Skip rendering to create flashing effect
        }

        const renderX = this.x - cameraX;
        const renderY = this.y;

        if (this.sprite) {
            ctx.save();
            
            // Get current animation
            const anim = this.animations[this.currentAnimation];
            const currentFrame = this.animationFrame % anim.frames;
            
            // FIXED: Use proper frame calculations
            const frameWidth = Math.floor(this.sprite.width / this.spriteCols);  // 341
            const frameHeight = Math.floor(this.sprite.height / this.spriteRows); // 384
            
            // Calculate source coordinates - ALWAYS use row 0 (only working row)
            const srcX = (anim.startFrame + currentFrame) * frameWidth;
            const srcY = 0; // Force row 0 - only working row
            
            // Flip sprite horizontally if facing left
            if (this.facing === -1) {
                ctx.scale(-1, 1);
                ctx.drawImage(
                    this.sprite,
                    srcX, srcY, frameWidth, frameHeight,
                    -renderX - this.width, renderY, this.width, this.height
                );
            } else {
                ctx.drawImage(
                    this.sprite,
                    srcX, srcY, frameWidth, frameHeight,
                    renderX, renderY, this.width, this.height
                );
            }
            
            ctx.restore();
        } else {
            // Fallback rendering if sprite is not loaded
            Utils.drawRect(ctx, renderX, renderY, this.width, this.height, '#4CAF50');
            
            // Draw simple face (scaled for larger size)
            ctx.fillStyle = '#FFF';
            ctx.fillRect(renderX + 16, renderY + 16, 8, 8);
            ctx.fillRect(renderX + 40, renderY + 16, 8, 8);
            
            // Draw simple smile
            ctx.fillStyle = '#000';
            ctx.fillRect(renderX + 20, renderY + 50, 24, 4);
        }
    }
}