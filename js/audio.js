// Audio manager for generating sound effects

class AudioManager {
    constructor() {
        this.audioContext = null;
        this.sounds = {};
        this.volume = 0.3;
        
        // Initialize Web Audio API
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (error) {
            console.log('Web Audio API not supported:', error);
        }
    }
    
    // Generate jump sound effect
    generateJumpSound() {
        if (!this.audioContext) return null;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Jump sound: quick frequency sweep upward
        oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(600, this.audioContext.currentTime + 0.1);
        oscillator.frequency.exponentialRampToValueAtTime(300, this.audioContext.currentTime + 0.2);
        
        // Volume envelope
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
        
        oscillator.type = 'square';
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.2);
        
        return oscillator;
    }
    
    // Generate stomp sound effect (for enemy defeat)
    generateStompSound() {
        if (!this.audioContext) return null;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Stomp sound: low frequency thump
        oscillator.frequency.setValueAtTime(80, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(40, this.audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 1.2, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);
        
        oscillator.type = 'sawtooth';
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.15);
        
        return oscillator;
    }
    
    // Generate goal/victory sound effect
    generateGoalSound() {
        if (!this.audioContext) return null;
        
        const oscillator1 = this.audioContext.createOscillator();
        const oscillator2 = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator1.connect(gainNode);
        oscillator2.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Victory fanfare: ascending notes
        oscillator1.frequency.setValueAtTime(523, this.audioContext.currentTime); // C
        oscillator1.frequency.setValueAtTime(659, this.audioContext.currentTime + 0.15); // E
        oscillator1.frequency.setValueAtTime(784, this.audioContext.currentTime + 0.3); // G
        oscillator1.frequency.setValueAtTime(1047, this.audioContext.currentTime + 0.45); // C (higher)
        
        oscillator2.frequency.setValueAtTime(262, this.audioContext.currentTime); // C (lower)
        oscillator2.frequency.setValueAtTime(330, this.audioContext.currentTime + 0.15); // E (lower)
        oscillator2.frequency.setValueAtTime(392, this.audioContext.currentTime + 0.3); // G (lower)
        oscillator2.frequency.setValueAtTime(523, this.audioContext.currentTime + 0.45); // C
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume, this.audioContext.currentTime + 0.05);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.8, this.audioContext.currentTime + 0.5);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.7);
        
        oscillator1.type = 'triangle';
        oscillator2.type = 'triangle';
        
        oscillator1.start(this.audioContext.currentTime);
        oscillator2.start(this.audioContext.currentTime);
        oscillator1.stop(this.audioContext.currentTime + 0.7);
        oscillator2.stop(this.audioContext.currentTime + 0.7);
        
        return { oscillator1, oscillator2 };
    }
    
    // Generate game over sound effect
    generateGameOverSound() {
        if (!this.audioContext) return null;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Game over: descending dramatic tone
        oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime); // A
        oscillator.frequency.exponentialRampToValueAtTime(220, this.audioContext.currentTime + 0.5); // A (lower)
        oscillator.frequency.exponentialRampToValueAtTime(110, this.audioContext.currentTime + 1.0); // A (even lower)
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.8, this.audioContext.currentTime + 0.1);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.5, this.audioContext.currentTime + 0.8);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1.2);
        
        oscillator.type = 'sawtooth';
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 1.2);
        
        return oscillator;
    }
    
    // Generate death sound effect
    generateDeathSound() {
        if (!this.audioContext) return null;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Death sound: quick downward sweep
        oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.3);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.7, this.audioContext.currentTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);
        
        oscillator.type = 'square';
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.4);
        
        return oscillator;
    }
    
    // Play jump sound
    playJump() {
        try {
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.generateJumpSound();
        } catch (error) {
            console.log('ジャンプ効果音再生エラー:', error);
        }
    }
    
    // Play stomp sound
    playStomp() {
        try {
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.generateStompSound();
        } catch (error) {
            console.log('踏みつけ効果音再生エラー:', error);
        }
    }
    
    // Play goal sound
    playGoal() {
        try {
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.generateGoalSound();
        } catch (error) {
            console.log('ゴール効果音再生エラー:', error);
        }
    }
    
    // Play game over sound
    playGameOver() {
        try {
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.generateGameOverSound();
        } catch (error) {
            console.log('ゲームオーバー効果音再生エラー:', error);
        }
    }
    
    // Play death sound
    playDeath() {
        try {
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.generateDeathSound();
        } catch (error) {
            console.log('死亡効果音再生エラー:', error);
        }
    }
    
    // Generate coin collect sound effect
    generateCoinSound() {
        if (!this.audioContext) return null;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Coin sound: pleasant ascending chime
        oscillator.frequency.setValueAtTime(523, this.audioContext.currentTime); // C
        oscillator.frequency.setValueAtTime(659, this.audioContext.currentTime + 0.1); // E
        oscillator.frequency.setValueAtTime(784, this.audioContext.currentTime + 0.2); // G
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.6, this.audioContext.currentTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        oscillator.type = 'sine';
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);
        
        return oscillator;
    }
    
    // Play coin collect sound
    playCoin() {
        try {
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.generateCoinSound();
        } catch (error) {
            console.log('コイン効果音再生エラー:', error);
        }
    }
    
    // Generate time warning sound effect
    generateTimeWarningSound() {
        if (!this.audioContext) return null;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Warning sound: urgent beeping
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime + 0.1);
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime + 0.2);
        oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime + 0.3);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.8, this.audioContext.currentTime + 0.02);
        gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.1);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.8, this.audioContext.currentTime + 0.12);
        gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.2);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.8, this.audioContext.currentTime + 0.22);
        gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.3);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.8, this.audioContext.currentTime + 0.32);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);
        
        oscillator.type = 'square';
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.4);
        
        return oscillator;
    }
    
    // Play time warning sound
    playTimeWarning() {
        try {
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.generateTimeWarningSound();
        } catch (error) {
            console.log('時間警告音再生エラー:', error);
        }
    }
    
    // Set volume
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
    }
}