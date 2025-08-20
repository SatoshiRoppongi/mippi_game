// Main initialization script

class GameManager {
    constructor() {
        this.game = null;
        this.canvas = null;
    }

    // Initialize the game
    async initialize() {
        // Get canvas element
        this.canvas = document.getElementById('gameCanvas');
        if (!this.canvas) {
            console.error('Canvas element not found!');
            return;
        }

        // Create game instance
        this.game = new Game(this.canvas);
        
        // グローバルアクセス用にゲームインスタンスを保存
        window.gameInstance = this.game;

        // Setup UI event listeners
        this.setupUI();

        // Handle window resize
        window.addEventListener('resize', () => {
            this.game.resizeCanvas();
        });

        // CRITICAL: Ensure only ONE game loop starts
        console.log('🎮 About to start game loop - ensuring clean start');
        this.game.start();

        console.log('✅ Mippi Adventure Game initialized with singleton loop!');
    }

    // Setup UI event listeners
    setupUI() {
        // Start button with loop protection
        const startButton = document.getElementById('startButton');
        if (startButton) {
            startButton.addEventListener('click', () => {
                console.log('🎮 Start button clicked');
                this.game.startGame();
            });
        }

        // Restart button with loop protection
        const restartButton = document.getElementById('restartButton');
        if (restartButton) {
            restartButton.addEventListener('click', () => {
                console.log('🔄 再開ボタンがクリックされました');
                this.game.startGame(); // 直接startGameを呼び出し
            });
        }

        // Play again button with loop protection
        const playAgainButton = document.getElementById('playAgainButton');
        if (playAgainButton) {
            playAgainButton.addEventListener('click', () => {
                console.log('🎮 もう一度ボタンがクリックされました');
                this.game.startGame(); // 直接startGameを呼び出し
            });
        }

        // BGM toggle button
        const bgmToggle = document.getElementById('bgmToggle');
        if (bgmToggle) {
            bgmToggle.addEventListener('click', () => {
                this.toggleBGM();
            });
        }

        // Prevent context menu on right click (for mobile)
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });

        // Handle focus/blur for audio
        window.addEventListener('focus', () => {
            if (this.game && this.game.bgm && this.game.gameState === 'playing') {
                this.game.bgm.play().catch(e => console.log('Could not resume BGM:', e));
            }
        });

        window.addEventListener('blur', () => {
            if (this.game && this.game.bgm) {
                this.game.bgm.pause();
            }
        });
    }

    // Toggle BGM on/off
    async toggleBGM() {
        if (!this.game || !this.game.bgm) {
            console.log('BGM not available');
            return;
        }

        const bgmToggle = document.getElementById('bgmToggle');
        
        if (this.game.bgm.paused) {
            // Try to play BGM
            try {
                await this.game.bgm.play();
                console.log('BGM enabled by user');
                bgmToggle.textContent = '🔊 音楽';
                bgmToggle.classList.remove('muted');
            } catch (error) {
                console.log('Failed to play BGM:', error.message);
                bgmToggle.textContent = '🔇 音楽 (エラー)';
                bgmToggle.classList.add('muted');
            }
        } else {
            // Pause BGM
            this.game.bgm.pause();
            console.log('BGM disabled by user');
            bgmToggle.textContent = '🔇 音楽';
            bgmToggle.classList.add('muted');
        }
    }
}

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', async () => {
    const gameManager = new GameManager();
    await gameManager.initialize();
});

// Handle loading state
window.addEventListener('load', () => {
    console.log('All resources loaded, game ready to play!');
});