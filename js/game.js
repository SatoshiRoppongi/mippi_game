// Main game class

class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = 800;
        this.height = 600;
        
        // Set canvas size
        this.resizeCanvas();
        
        // Game state
        this.gameState = 'menu'; // 'menu', 'playing', 'paused', 'gameOver', 'victory'
        this.score = 0;
        this.lives = 3;
        
        // Time limit system
        this.timeLimit = 120; // 120 seconds (2 minutes)
        this.timeRemaining = this.timeLimit;
        this.isTimeWarning = false;
        this.timeWarningPlayed = false;
        
        // Game objects
        this.player = new Player(50, 400);
        this.physics = new Physics();
        this.enemyManager = new EnemyManager();
        this.levelManager = new LevelManager();
        this.currentLevel = null;
        
        // Input handling
        this.input = {
            left: false,
            right: false,
            jump: false,
            jumpPressed: false
        };
        
        // Camera
        this.cameraX = 0;
        this.cameraSpeed = 5;
        
        // Audio
        this.audioEnabled = true;
        this.bgm = null;
        this.sounds = {};
        this.audioManager = new AudioManager();
        
        // Performance tracking
        this.lastTime = 0;
        this.fps = 60;
        
        // Loop control
        this.animationId = null;
        this.isLoopRunning = false;
        
        // BGM speed control
        this.originalBGMPlaybackRate = 1.0;
        this.fastBGMPlaybackRate = 1.5;
        
        // Initialize
        this.initializeInput();
        this.loadAssets();
    }

    // Resize canvas to fit container
    resizeCanvas() {
        const container = this.canvas.parentElement;
        const containerRect = container.getBoundingClientRect();
        
        // Calculate scale to fit container while maintaining aspect ratio
        const scaleX = containerRect.width / this.width;
        const scaleY = containerRect.height / this.height;
        const scale = Math.min(scaleX, scaleY);
        
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.canvas.style.width = (this.width * scale) + 'px';
        this.canvas.style.height = (this.height * scale) + 'px';
        
        // Disable image smoothing for pixel art
        this.ctx.imageSmoothingEnabled = false;
    }

    // Initialize input handlers
    initializeInput() {
        // Keyboard input
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
        
        // Mobile touch controls
        const leftBtn = document.getElementById('leftBtn');
        const rightBtn = document.getElementById('rightBtn');
        const jumpBtn = document.getElementById('jumpBtn');
        
        if (leftBtn) {
            leftBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.input.left = true;
            });
            leftBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.input.left = false;
            });
            leftBtn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.input.left = true;
            });
            leftBtn.addEventListener('mouseup', (e) => {
                e.preventDefault();
                this.input.left = false;
            });
        }
        
        if (rightBtn) {
            rightBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.input.right = true;
            });
            rightBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.input.right = false;
            });
            rightBtn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.input.right = true;
            });
            rightBtn.addEventListener('mouseup', (e) => {
                e.preventDefault();
                this.input.right = false;
            });
        }
        
        if (jumpBtn) {
            jumpBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.input.jump = true;
                this.input.jumpPressed = true;
            });
            jumpBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.input.jump = false;
            });
            jumpBtn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.input.jump = true;
                this.input.jumpPressed = true;
            });
            jumpBtn.addEventListener('mouseup', (e) => {
                e.preventDefault();
                this.input.jump = false;
            });
        }
        
        // Prevent default touch behaviors
        document.addEventListener('touchstart', (e) => {
            if (e.target.classList.contains('control-btn')) {
                e.preventDefault();
            }
        }, { passive: false });
        
        document.addEventListener('touchmove', (e) => {
            if (e.target.classList.contains('control-btn')) {
                e.preventDefault();
            }
        }, { passive: false });
    }

    // Handle keyboard input
    handleKeyDown(e) {
        switch (e.code) {
            case 'ArrowLeft':
            case 'KeyA':
                this.input.left = true;
                e.preventDefault();
                break;
            case 'ArrowRight':
            case 'KeyD':
                this.input.right = true;
                e.preventDefault();
                break;
            case 'Space':
            case 'ArrowUp':
            case 'KeyW':
                if (!this.input.jump) {
                    this.input.jumpPressed = true;
                }
                this.input.jump = true;
                e.preventDefault();
                break;
            case 'Enter':
                if (this.gameState === 'menu' || this.gameState === 'gameOver' || this.gameState === 'victory') {
                    this.startGame();
                }
                e.preventDefault();
                break;
            case 'KeyP':
                if (this.gameState === 'playing') {
                    this.gameState = 'paused';
                } else if (this.gameState === 'paused') {
                    this.gameState = 'playing';
                }
                break;
        }
    }

    handleKeyUp(e) {
        switch (e.code) {
            case 'ArrowLeft':
            case 'KeyA':
                this.input.left = false;
                break;
            case 'ArrowRight':
            case 'KeyD':
                this.input.right = false;
                break;
            case 'Space':
            case 'ArrowUp':
            case 'KeyW':
                this.input.jump = false;
                break;
        }
    }

    // Load game assets
    async loadAssets() {
        try {
            // Load player sprite
            await this.player.loadSprite();
            
            // Try to load BGM
            try {
                // Look for MP3 files in both root and assets/audio directories
                const audioFiles = [
                    'bgm.mp3', 'background.mp3', 'music.mp3',
                    'assets/audio/bgm.mp3', 'assets/audio/background.mp3', 'assets/audio/music.mp3'
                ];
                
                console.log('Searching for BGM files...');
                
                for (let filename of audioFiles) {
                    try {
                        console.log(`Trying to load: ${filename}`);
                        this.bgm = await Utils.loadAudio(filename);
                        this.bgm.loop = true;
                        this.bgm.volume = 0.3;
                        console.log(`✅ BGM loaded successfully: ${filename}`);
                        console.log(`BGM properties: duration=${this.bgm.duration}, ready=${this.bgm.readyState}`);
                        break;
                    } catch (e) {
                        console.log(`❌ Failed to load: ${filename} - ${e.message}`);
                    }
                }
                if (!this.bgm) {
                    console.log('❌ No BGM file found in any location, continuing without music');
                    console.log('Available locations tried:', audioFiles);
                }
            } catch (error) {
                console.log('❌ Error loading BGM:', error);
            }
            
        } catch (error) {
            console.log('Error loading assets:', error);
        }
    }

    // Start the game
    startGame() {
        console.log('🎮 ゲーム開始処理中...');
        
        // CRITICAL: ゲームループを停止してリセット
        this.stop();
        
        // ゲーム状態をリセット
        this.gameState = 'playing';
        this.score = 0;
        this.lives = 3;
        
        // 制限時間をリセット
        this.timeRemaining = this.timeLimit;
        this.isTimeWarning = false;
        this.timeWarningPlayed = false;
        
        // Load first level
        this.currentLevel = this.levelManager.loadLevel(0);
        
        // Reset player
        const start = this.currentLevel.playerStart;
        this.player.reset(start.x, start.y);
        
        // Setup enemies
        this.enemyManager.clear();
        for (let enemyData of this.currentLevel.enemies) {
            this.enemyManager.addEnemy(enemyData.x, enemyData.y, enemyData.type);
        }
        
        // Reset camera
        this.cameraX = 0;
        
        // Reset BGM speed
        this.resetBGMSpeed();
        
        // Start BGM (with better error handling)
        this.playBGM();
        
        // Hide menu screens
        document.getElementById('startScreen').classList.add('hidden');
        document.getElementById('gameOverScreen').classList.add('hidden');
        document.getElementById('gameWinScreen').classList.add('hidden');
        
        // CRITICAL: ゲームループを再開（少し遅らせて確実に実行）
        setTimeout(() => {
            console.log('🔄 ゲームループ再開...');
            this.start();
        }, 100);
    }

    // Play BGM with improved error handling
    async playBGM() {
        if (this.bgm && this.audioEnabled) {
            try {
                this.bgm.currentTime = 0;
                this.bgm.volume = 0.3;
                await this.bgm.play();
                console.log('BGM started successfully');
            } catch (error) {
                console.log('BGM play failed:', error.message);
                if (error.name === 'NotAllowedError') {
                    console.log('BGM blocked by browser autoplay policy. User interaction required.');
                    // Try to enable BGM on next user interaction
                    this.setupBGMFallback();
                }
            }
        } else {
            console.log('BGM not available:', { bgm: !!this.bgm, audioEnabled: this.audioEnabled });
        }
    }

    // Setup fallback BGM activation on user interaction
    setupBGMFallback() {
        const enableBGM = async () => {
            if (this.bgm && this.gameState === 'playing') {
                try {
                    await this.bgm.play();
                    console.log('BGM enabled after user interaction');
                    // Remove event listeners after successful play
                    document.removeEventListener('keydown', enableBGM);
                    document.removeEventListener('click', enableBGM);
                    document.removeEventListener('touchstart', enableBGM);
                } catch (e) {
                    console.log('BGM still failed:', e.message);
                }
            }
        };

        // Add event listeners for user interaction
        document.addEventListener('keydown', enableBGM, { once: true });
        document.addEventListener('click', enableBGM, { once: true });
        document.addEventListener('touchstart', enableBGM, { once: true });
    }

    // Update game logic
    update(deltaTime) {
        if (this.gameState !== 'playing') return;
        
        // Update player
        this.player.update(this.input, this.currentLevel.platforms);
        
        // FIXED: Re-enable physics with corrected ground level
        this.physics.applyGravity(this.player);
        this.physics.applyFriction(this.player);
        this.physics.checkPlatformCollisions(this.player, this.currentLevel.platforms);
        this.physics.updatePosition(this.player);
        
        // Check if player fell off the screen
        const boundCheck = this.physics.checkBounds(this.player, this.currentLevel.width, this.currentLevel.height);
        if (boundCheck === 'fell') {
            this.playerDied();
        }
        
        // Update enemies
        this.enemyManager.update(this.currentLevel.platforms, this.physics);
        
        // Check enemy collisions
        const enemyCollision = this.enemyManager.checkPlayerCollisions(this.player);
        if (enemyCollision) {
            if (enemyCollision.type === 'stomp') {
                // Player stomped on enemy
                enemyCollision.enemy.getStomped();
                this.player.jumpOnEnemy();
                this.score += 100;
                // 踏みつけ効果音
                this.audioManager.playStomp();
            } else if (enemyCollision.type === 'damage') {
                // Player takes damage
                this.playerDied();
            }
        }
        
        // Check collectibles collision
        this.checkCollectibles();
        
        // Check goal collision
        if (this.currentLevel.checkGoalCollision(this.player)) {
            this.levelComplete();
        }
        
        // Update camera
        this.updateCamera();
        
        // Update time limit
        this.updateTimeLimit(deltaTime);
        
        // Clear jump pressed flag
        this.input.jumpPressed = false;
    }
    
    // Check collectibles (coins) collision
    checkCollectibles() {
        if (!this.currentLevel || !this.currentLevel.collectibles) return;
        
        for (let collectible of this.currentLevel.collectibles) {
            if (!collectible.collected) {
                // Create collision box for collectible
                const collectibleBox = {
                    x: collectible.x,
                    y: collectible.y,
                    width: 20,
                    height: 20
                };
                
                // Check collision with player
                if (Utils.checkCollision(this.player, collectibleBox)) {
                    // Collect the coin
                    collectible.collected = true;
                    this.score += 100; // Add points
                    
                    // Play coin sound
                    this.audioManager.playCoin();
                    
                    console.log('🪙 コイン取得! スコア: +100');
                }
            }
        }
    }
    
    // Update time limit system
    updateTimeLimit(deltaTime) {
        if (this.gameState !== 'playing') return;
        
        // Decrease time remaining
        this.timeRemaining -= deltaTime;
        
        // Check for time warning (20 seconds remaining)
        if (this.timeRemaining <= 20 && !this.isTimeWarning) {
            this.isTimeWarning = true;
            if (!this.timeWarningPlayed) {
                this.timeWarningPlayed = true;
                // Play warning sound
                this.audioManager.playTimeWarning();
                // Speed up BGM
                this.speedUpBGM();
                console.log('⚠️ 時間警告: 残り20秒!');
            }
        }
        
        // Check for time up
        if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.timeUp();
        }
    }
    
    // Handle time up
    timeUp() {
        console.log('⏰ タイムアウト!');
        // Reset BGM speed
        this.resetBGMSpeed();
        // Lose a life
        this.playerDied();
    }
    
    // Speed up BGM for time warning
    speedUpBGM() {
        if (this.bgm && !this.bgm.paused) {
            try {
                this.bgm.playbackRate = this.fastBGMPlaybackRate;
                console.log('🎵 BGM速度アップ: 1.5x');
            } catch (error) {
                console.log('BGM速度変更エラー:', error);
            }
        }
    }
    
    // Reset BGM speed to normal
    resetBGMSpeed() {
        if (this.bgm) {
            try {
                this.bgm.playbackRate = this.originalBGMPlaybackRate;
                console.log('🎵 BGM速度リセット: 1.0x');
            } catch (error) {
                console.log('BGM速度リセットエラー:', error);
            }
        }
    }

    // Update camera position
    updateCamera() {
        // Follow player with some offset
        const targetX = this.player.x - this.width / 3;
        this.cameraX = Utils.lerp(this.cameraX, targetX, 0.1);
        
        // Keep camera within level bounds
        this.cameraX = Utils.clamp(this.cameraX, 0, this.currentLevel.width - this.width);
    }

    // Handle player death
    playerDied() {
        this.lives--;
        
        // 死亡効果音
        this.audioManager.playDeath();
        
        if (this.lives <= 0) {
            this.gameOver();
        } else {
            // Respawn player
            const start = this.currentLevel.playerStart;
            this.player.reset(start.x, start.y);
            this.cameraX = 0;
        }
    }

    // Handle level completion
    levelComplete() {
        // ゴール効果音
        this.audioManager.playGoal();
        
        // Reset BGM speed on level complete
        this.resetBGMSpeed();
        
        if (this.levelManager.hasNextLevel()) {
            // Load next level
            this.currentLevel = this.levelManager.loadNextLevel();
            const start = this.currentLevel.playerStart;
            this.player.reset(start.x, start.y);
            
            // Setup enemies for new level
            this.enemyManager.clear();
            for (let enemyData of this.currentLevel.enemies) {
                this.enemyManager.addEnemy(enemyData.x, enemyData.y, enemyData.type);
            }
            
            this.cameraX = 0;
            this.score += 1000; // Bonus for completing level
        } else {
            // Game completed
            this.victory();
        }
    }

    // Handle game over
    gameOver() {
        console.log('💯 ゲームオーバー');
        this.gameState = 'gameOver';
        
        // ゲームオーバー効果音
        this.audioManager.playGameOver();
        
        // Stop BGM
        if (this.bgm) {
            this.bgm.pause();
        }
        
        // Update game over score display
        const gameOverScoreElement = document.getElementById('gameOverScoreValue');
        if (gameOverScoreElement) {
            gameOverScoreElement.textContent = this.score.toLocaleString();
        }
        
        // Show game over screen
        document.getElementById('gameOverScreen').classList.remove('hidden');
    }

    // Handle victory
    victory() {
        console.log('🏆 ゲームクリア!');
        this.gameState = 'victory';
        
        // Stop BGM
        if (this.bgm) {
            this.bgm.pause();
        }
        
        // Update final score display
        const finalScoreElement = document.getElementById('finalScoreValue');
        if (finalScoreElement) {
            finalScoreElement.textContent = this.score.toLocaleString();
        }
        
        // Show victory screen
        document.getElementById('gameWinScreen').classList.remove('hidden');
    }

    // Render the game
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        if (this.gameState === 'playing' || this.gameState === 'paused') {
            // Render level
            if (this.currentLevel) {
                this.currentLevel.render(this.ctx, this.cameraX);
            }
            
            // Render enemies
            this.enemyManager.render(this.ctx, this.cameraX);
            
            // Render player
            this.player.render(this.ctx, this.cameraX);
            
            // Render UI
            this.renderUI();
            
            // Render pause overlay
            if (this.gameState === 'paused') {
                this.renderPauseOverlay();
            }
        }
    }

    // Render UI elements
    renderUI() {
        // スコア
        Utils.drawTextWithOutline(this.ctx, `スコア: ${this.score}`, 100, 30, 20);
        
        // ライフ
        Utils.drawTextWithOutline(this.ctx, `残り: ${this.lives}`, 100, 60, 20);
        
        // 制限時間表示
        this.renderTimeLimit();
        
        // 操作ヒント（ゲーム開始時だけ表示）
        if (this.score < 200) {
            Utils.drawTextWithOutline(this.ctx, '矢印キーまたはWASDで移動、スペースキーでジャンプ', 
                this.width / 2, this.height - 30, 16);
        }
    }

    // Render pause overlay
    renderPauseOverlay() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        Utils.drawTextWithOutline(this.ctx, '一時停止', this.width / 2, this.height / 2, 48);
        Utils.drawTextWithOutline(this.ctx, 'Pキーで再開', this.width / 2, this.height / 2 + 60, 24);
    }
    
    // Render time limit display
    renderTimeLimit() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = Math.floor(this.timeRemaining % 60);
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        // Position at top center
        const x = this.width / 2;
        const y = 40;
        
        // Change color and size based on time warning
        if (this.isTimeWarning) {
            // Warning state: red, larger, blinking
            const blinkRate = Math.floor(Date.now() / 250) % 2; // Blink every 250ms
            if (blinkRate === 0) {
                this.ctx.fillStyle = '#FF0000'; // Red
                this.ctx.strokeStyle = '#FFF';
                this.ctx.lineWidth = 2;
                this.ctx.font = 'bold 28px Arial';
                this.ctx.textAlign = 'center';
                
                // Draw background for better visibility
                this.ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
                this.ctx.fillRect(x - 60, y - 20, 120, 30);
                
                // Draw time text
                this.ctx.fillStyle = '#FF0000';
                this.ctx.strokeText(`時間: ${timeString}`, x, y);
                this.ctx.fillText(`時間: ${timeString}`, x, y);
            }
        } else {
            // Normal state: white with outline
            Utils.drawTextWithOutline(this.ctx, `時間: ${timeString}`, x, y, 24);
        }
    }

    // BRAND NEW SINGLETON GAME LOOP SYSTEM
    gameLoop(currentTime) {
        // CRITICAL: Prevent multiple loops by checking if already running
        if (this.isLoopRunning) {
            console.warn('🚫 Loop already running, preventing duplicate');
            return;
        }
        
        this.isLoopRunning = true;
        
        try {
            // Calculate delta time
            if (!this.lastTime) this.lastTime = currentTime;
            const deltaTime = (currentTime - this.lastTime) / 1000;
            this.lastTime = currentTime;
            
            // Update game state
            this.update(deltaTime);
            
            // Render
            this.render();
            
        } catch (error) {
            console.error('Game loop error:', error);
        }
        
        this.isLoopRunning = false;
        
        // Schedule next frame
        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }

    // Start the game loop with complete reset
    start() {
        // EMERGENCY STOP: Cancel ALL possible existing loops
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        // Reset all loop control flags
        this.isLoopRunning = false;
        this.lastTime = 0;
        
        console.log('🔄 COMPLETE GAME LOOP RESET - Starting fresh');
        
        // Start new loop
        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    // Emergency stop method
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.isLoopRunning = false;
        console.log('🛑 Game loop stopped');
    }
}