// ============================================
// SIEGE LORDS - Main Entry Point
// ============================================

// Global game instance
let game;
let renderer;
let inputManager;

// Performance tracking
let lastTime = 0;
let deltaTime = 0;
let fps = 0;
let fpsCounter = 0;
let fpsTime = 0;

// Initialize game
function init() {
    console.log('🏰 Siege Lords - Initializing...');
    
    // Create game instance
    game = new Game();
    
    // Create renderer
    renderer = new Renderer(game);
    
    // Create input manager
    inputManager = new InputManager(game, renderer);
    
    // Initialize game
    game.init();
    
    // Center camera on player keep
    const player = game.getPlayer(1);
    if (player && player.keep) {
        renderer.centerOn(player.keep.centerX, player.keep.centerY);
    }
    
    console.log('🏰 Siege Lords - Ready!');
    
    // Start game loop
    requestAnimationFrame(gameLoop);
}

// Main game loop
function gameLoop(timestamp) {
    // Calculate delta time
    deltaTime = timestamp - lastTime;
    lastTime = timestamp;
    
    // Cap delta time to prevent spiral of death
    if (deltaTime > 100) deltaTime = 100;
    
    // FPS counter
    fpsCounter++;
    fpsTime += deltaTime;
    if (fpsTime >= 1000) {
        fps = fpsCounter;
        fpsCounter = 0;
        fpsTime = 0;
    }
    
    // Update input
    inputManager.update();
    
    // Update game
    game.update(deltaTime);
    
    // Render
    renderer.render();
    
    // Continue loop
    requestAnimationFrame(gameLoop);
}

// Start when DOM is ready
document.addEventListener('DOMContentLoaded', init);

// Prevent default touch behaviors
document.addEventListener('touchmove', (e) => {
    if (e.target.closest('#game-canvas')) {
        e.preventDefault();
    }
}, { passive: false });

// Handle visibility change (pause when tab hidden)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        game.isPaused = true;
    } else {
        game.isPaused = false;
        lastTime = performance.now();
    }
});

// Debug functions (available in console)
window.debugGame = {
    // Give resources
    giveResources: (wood = 1000, stone = 1000, metal = 1000) => {
        const player = game.getPlayer(1);
        if (player) {
            player.resources.wood += wood;
            player.resources.stone += stone;
            player.resources.metal += metal;
            Utils.showMessage(`Added ${wood} wood, ${stone} stone, ${metal} metal`, 'success');
        }
    },
    
    // Spawn unit
    spawnUnit: (type, count = 1) => {
        const player = game.getPlayer(1);
        if (player && player.keep) {
            for (let i = 0; i < count; i++) {
                game.spawnUnit(
                    type,
                    player.keep.centerX + Math.random() * 100,
                    player.keep.centerY + Math.random() * 100,
                    1
                );
            }
            Utils.showMessage(`Spawned ${count} ${type}`, 'success');
        }
    },
    
    // Kill all enemies
    killEnemies: () => {
        for (const unit of game.units) {
            if (unit.owner !== 1) unit.die();
        }
        for (const building of game.buildings) {
            if (building.owner !== 1) building.die();
        }
        Utils.showMessage('All enemies eliminated!', 'success');
    },
    
    // Toggle AI
    toggleAI: () => {
        for (const ai of game.aiControllers) {
            ai.player.isAlive = !ai.player.isAlive;
        }
        Utils.showMessage('AI toggled', 'info');
    },
    
    // Get FPS
    getFPS: () => fps,
    
    // Get game stats
    getStats: () => ({
        units: game.units.length,
        buildings: game.buildings.length,
        projectiles: game.projectiles.length,
        resourceNodes: game.resourceNodes.length,
        fps: fps
    })
};

console.log('🎮 Debug commands available: window.debugGame');
console.log('   - debugGame.giveResources(wood, stone, metal)');
console.log('   - debugGame.spawnUnit(type, count)');
console.log('   - debugGame.killEnemies()');
console.log('   - debugGame.getStats()');
