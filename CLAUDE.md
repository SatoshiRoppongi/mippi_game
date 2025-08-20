# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Mippi Adventure Game - A Mario-style 2D side-scrolling platformer game built with HTML5 Canvas and vanilla JavaScript. The game features:

- 2D platformer gameplay with jumping, enemy stomping, and goal reaching
- PC and mobile device support with touch controls
- BGM and sound effect support
- Modular architecture with separate classes for game systems
- Canvas-based rendering with placeholder sprite generation

## Development Commands

### Running the Game
- Open `index.html` in a web browser
- No build process required - pure vanilla JavaScript

### File Structure
```
mippi_game/
├── index.html          # Main HTML file
├── css/style.css       # Responsive styling
├── js/                 # Game logic
│   ├── main.js         # Game initialization
│   ├── game.js         # Main game class
│   ├── player.js       # Player character (Mippi)
│   ├── enemy.js        # Enemy classes and manager
│   ├── level.js        # Level design and rendering
│   ├── physics.js      # Physics engine
│   └── utils.js        # Utility functions
└── assets/             # Game assets
    ├── images/         # Sprites (mippi.png goes here)
    └── audio/          # BGM files (bgm.mp3, etc.)
```

## Architecture

### Core Classes

**Game Class (`js/game.js`)**
- Main game loop and state management
- Handles input processing for keyboard and touch
- Manages camera, scoring, lives system
- Coordinates between all game systems

**Player Class (`js/player.js`)**
- Character movement and animation
- Sprite handling with automatic placeholder generation
- Physics integration (gravity, collision response)
- Animation states: idle, walk, jump, fall

**Physics Class (`js/physics.js`)**
- Gravity and friction simulation
- Platform collision detection
- Boundary checking
- Velocity-based movement

**Level/LevelManager Classes (`js/level.js`)**
- Level data structure and rendering
- Platform types: ground, brick, pipe
- Background elements: clouds, hills
- Enemy and collectible placement

**Enemy/EnemyManager Classes (`js/enemy.js`)**  
- AI behavior for enemy movement
- Collision detection with player
- Enemy types: goomba, koopa
- Stomping mechanics

### Input System
- Keyboard: Arrow keys/WASD for movement, Space/Up for jump
- Mobile: Touch buttons automatically shown on mobile devices
- Cross-platform input normalization

### Asset Loading
- Automatic sprite loading with fallback to generated placeholders
- BGM detection (tries bgm.mp3, background.mp3, music.mp3)
- Graceful degradation when assets are missing

### Rendering Pipeline
1. Background elements (sky, clouds, hills)
2. Level platforms and decorations
3. Enemies
4. Player character
5. UI elements (score, lives)
6. Game state overlays (menu, pause, game over)

## Key Features

- **Responsive Design**: Scales to fit different screen sizes
- **Mobile Support**: Touch controls with visual feedback
- **State Management**: Menu, playing, paused, game over, victory states
- **Physics**: Realistic gravity, jumping, and collision detection
- **Camera System**: Smooth following camera with level boundaries
- **Asset Flexibility**: Works with or without provided assets

## Adding New Levels

Levels are defined in `LevelManager.createLevels()` method in `js/level.js`. Each level contains:
- Platform layout with different types
- Enemy placement and types  
- Player starting position
- Goal location
- Background color

## Customization Points

- **Player Character**: Replace placeholder sprite by adding `assets/images/mippi.png`
- **Background Music**: Add `bgm.mp3` (or similar) to root directory
- **Level Design**: Modify level data in `js/level.js`
- **Enemy Types**: Add new enemy behaviors in `js/enemy.js`
- **Visual Styling**: Adjust rendering methods in respective classes