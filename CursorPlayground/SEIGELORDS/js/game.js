// ============================================
// SIEGE LORDS - Main Game Class
// ============================================

class Game {
    constructor() {
        // Game state
        this.state = GAME_STATE.LOADING;
        this.isPaused = false;
        this.gameTime = 0;
        this.frameCount = 0;
        
        // Map
        this.mapWidth = GAME_CONFIG.MAP_WIDTH;
        this.mapHeight = GAME_CONFIG.MAP_HEIGHT;
        this.terrain = [];
        this.occupiedTiles = new Set();
        
        // Entities
        this.players = [];
        this.buildings = [];
        this.units = [];
        this.projectiles = [];
        this.resourceNodes = [];
        
        // Managers
        this.resourceManager = null;
        this.combatManager = null;
        this.aiControllers = [];
        
        // Generate map
        this.generateMap();
    }
    
    // Initialize game
    init() {
        // Create managers
        this.resourceManager = new ResourceManager(this);
        this.combatManager = new CombatManager(this);
        
        // Create players
        this.createPlayer(1, 'You', COLORS.PLAYER_1, true);
        this.createPlayer(2, 'Enemy', COLORS.PLAYER_2, false);
        
        // Spawn starting positions
        this.spawnPlayerStart(1, 300, 300);
        this.spawnPlayerStart(2, this.mapWidth - 400, this.mapHeight - 400);
        
        // Create AI for enemy
        const enemyPlayer = this.getPlayer(2);
        if (enemyPlayer) {
            const ai = new AIController(this, enemyPlayer, 'medium');
            this.aiControllers.push(ai);
        }
        
        this.state = GAME_STATE.PLAYING;
        
        Utils.showMessage('Game Started! Build your empire!', 'success');
    }
    
    // Create player
    createPlayer(id, name, color, isHuman) {
        const player = new Player(id, name, color, isHuman);
        this.players.push(player);
        return player;
    }
    
    // Get player by ID
    getPlayer(id) {
        return this.players.find(p => p.id === id);
    }
    
    // Generate map terrain
    generateMap() {
        const tilesX = Math.ceil(this.mapWidth / GAME_CONFIG.TILE_SIZE);
        const tilesY = Math.ceil(this.mapHeight / GAME_CONFIG.TILE_SIZE);
        
        // Initialize terrain grid
        this.terrain = [];
        for (let x = 0; x < tilesX; x++) {
            this.terrain[x] = [];
            for (let y = 0; y < tilesY; y++) {
                this.terrain[x][y] = TERRAIN.GRASS;
            }
        }
        
        // Generate forests (clusters)
        this.generateTerrainClusters(TERRAIN.FOREST, 15, 8, 15);
        
        // Generate rock deposits
        this.generateTerrainClusters(TERRAIN.ROCK, 10, 5, 10);
        
        // Generate metal deposits (rarer, in center)
        this.generateTerrainClusters(TERRAIN.METAL_DEPOSIT, 6, 3, 6, true);
        
        // Generate water (optional)
        // this.generateTerrainClusters(TERRAIN.WATER, 3, 10, 20);
        
        // Create resource nodes on terrain
        this.createResourceNodes();
    }
    
    generateTerrainClusters(terrainType, count, minSize, maxSize, centerBias = false) {
        const tilesX = Math.ceil(this.mapWidth / GAME_CONFIG.TILE_SIZE);
        const tilesY = Math.ceil(this.mapHeight / GAME_CONFIG.TILE_SIZE);
        
        for (let i = 0; i < count; i++) {
            let cx, cy;
            
            if (centerBias) {
                // Spawn more towards center
                cx = Math.floor(tilesX / 4 + Math.random() * tilesX / 2);
                cy = Math.floor(tilesY / 4 + Math.random() * tilesY / 2);
            } else {
                cx = Math.floor(Math.random() * tilesX);
                cy = Math.floor(Math.random() * tilesY);
            }
            
            const size = Utils.randomInt(minSize, maxSize);
            
            // Create cluster using random walk
            for (let j = 0; j < size; j++) {
                const tx = cx + Utils.randomInt(-3, 3);
                const ty = cy + Utils.randomInt(-3, 3);
                
                if (tx >= 0 && tx < tilesX && ty >= 0 && ty < tilesY) {
                    this.terrain[tx][ty] = terrainType;
                }
            }
        }
    }
    
    createResourceNodes() {
        const tilesX = Math.ceil(this.mapWidth / GAME_CONFIG.TILE_SIZE);
        const tilesY = Math.ceil(this.mapHeight / GAME_CONFIG.TILE_SIZE);
        
        for (let x = 0; x < tilesX; x++) {
            for (let y = 0; y < tilesY; y++) {
                const terrain = this.terrain[x][y];
                let resourceType = null;
                let amount = 100;
                
                switch (terrain) {
                    case TERRAIN.FOREST:
                        resourceType = RESOURCE_TYPE.WOOD;
                        amount = Utils.randomInt(80, 150);
                        break;
                    case TERRAIN.ROCK:
                        resourceType = RESOURCE_TYPE.STONE;
                        amount = Utils.randomInt(60, 120);
                        break;
                    case TERRAIN.METAL_DEPOSIT:
                        resourceType = RESOURCE_TYPE.METAL;
                        amount = Utils.randomInt(40, 80);
                        break;
                }
                
                if (resourceType) {
                    const node = new ResourceNode(
                        x * GAME_CONFIG.TILE_SIZE,
                        y * GAME_CONFIG.TILE_SIZE,
                        resourceType,
                        amount
                    );
                    this.resourceNodes.push(node);
                }
            }
        }
    }
    
    // Spawn player starting position
    spawnPlayerStart(playerId, x, y) {
        // Clear area around spawn
        const clearRadius = 8;
        const tileX = Math.floor(x / GAME_CONFIG.TILE_SIZE);
        const tileY = Math.floor(y / GAME_CONFIG.TILE_SIZE);
        
        for (let dx = -clearRadius; dx <= clearRadius; dx++) {
            for (let dy = -clearRadius; dy <= clearRadius; dy++) {
                const tx = tileX + dx;
                const ty = tileY + dy;
                if (this.terrain[tx] && this.terrain[tx][ty] !== undefined) {
                    this.terrain[tx][ty] = TERRAIN.GRASS;
                }
            }
        }
        
        // Remove resource nodes in spawn area
        this.resourceNodes = this.resourceNodes.filter(node => {
            const dist = Utils.distance(node.x, node.y, x, y);
            return dist > clearRadius * GAME_CONFIG.TILE_SIZE;
        });
        
        // Add some forest near spawn for resources
        for (let i = 0; i < 5; i++) {
            const angle = (i / 5) * Math.PI * 2;
            const dist = 5;
            const fx = tileX + Math.floor(Math.cos(angle) * dist);
            const fy = tileY + Math.floor(Math.sin(angle) * dist);
            
            if (this.terrain[fx] && this.terrain[fx][fy] !== undefined) {
                // Small forest cluster
                for (let dx = -1; dx <= 1; dx++) {
                    for (let dy = -1; dy <= 1; dy++) {
                        if (this.terrain[fx + dx] && this.terrain[fx + dx][fy + dy] !== undefined) {
                            this.terrain[fx + dx][fy + dy] = TERRAIN.FOREST;
                            
                            const node = new ResourceNode(
                                (fx + dx) * GAME_CONFIG.TILE_SIZE,
                                (fy + dy) * GAME_CONFIG.TILE_SIZE,
                                RESOURCE_TYPE.WOOD,
                                Utils.randomInt(80, 120)
                            );
                            this.resourceNodes.push(node);
                        }
                    }
                }
            }
        }
        
        // Add some rocks near spawn
        for (let i = 0; i < 3; i++) {
            const angle = (i / 3) * Math.PI * 2 + Math.PI / 6;
            const dist = 6;
            const rx = tileX + Math.floor(Math.cos(angle) * dist);
            const ry = tileY + Math.floor(Math.sin(angle) * dist);
            
            if (this.terrain[rx] && this.terrain[rx][ry] !== undefined) {
                this.terrain[rx][ry] = TERRAIN.ROCK;
                
                const node = new ResourceNode(
                    rx * GAME_CONFIG.TILE_SIZE,
                    ry * GAME_CONFIG.TILE_SIZE,
                    RESOURCE_TYPE.STONE,
                    Utils.randomInt(60, 100)
                );
                this.resourceNodes.push(node);
            }
        }
        
        // Place Keep
        this.placeBuilding('keep', x, y, playerId);
        
        // Give starting units
        const player = this.getPlayer(playerId);
        if (player) {
            // Spawn some starting militia
            for (let i = 0; i < 3; i++) {
                this.spawnUnit('militia', x + 100 + i * 30, y + 100, playerId);
            }
        }
    }
    
    // Get terrain at tile position
    getTerrain(tileX, tileY) {
        if (this.terrain[tileX] && this.terrain[tileX][tileY] !== undefined) {
            return this.terrain[tileX][tileY];
        }
        return TERRAIN.GRASS;
    }
    
    // Get resource node at tile
    getResourceNodeAt(tileX, tileY) {
        const worldX = tileX * GAME_CONFIG.TILE_SIZE;
        const worldY = tileY * GAME_CONFIG.TILE_SIZE;
        
        return this.resourceNodes.find(node => 
            node.isAlive &&
            Math.floor(node.x / GAME_CONFIG.TILE_SIZE) === tileX &&
            Math.floor(node.y / GAME_CONFIG.TILE_SIZE) === tileY
        );
    }
    
    // Check if tile is walkable
    isTileWalkable(tileX, tileY, unit = null) {
        // Check bounds
        if (tileX < 0 || tileY < 0 || 
            tileX >= this.mapWidth / GAME_CONFIG.TILE_SIZE ||
            tileY >= this.mapHeight / GAME_CONFIG.TILE_SIZE) {
            return false;
        }
        
        // Check terrain
        const terrain = this.getTerrain(tileX, tileY);
        if (terrain === TERRAIN.WATER) return false;
        
        // Check buildings
        const key = `${tileX},${tileY}`;
        if (this.occupiedTiles.has(key)) {
            // Check if it's a gate owned by same player
            const building = this.getBuildingAt(tileX, tileY);
            if (building && building.isGate && unit && building.owner === unit.owner) {
                return true; // Can walk through own gates
            }
            return false;
        }
        
        return true;
    }
    
    // Check if can place building
    canPlaceBuilding(buildingType, tileX, tileY) {
        const def = BUILDINGS[buildingType];
        if (!def) return false;
        
        // Check all tiles the building would occupy
        for (let dx = 0; dx < def.width; dx++) {
            for (let dy = 0; dy < def.height; dy++) {
                const tx = tileX + dx;
                const ty = tileY + dy;
                
                // Check bounds
                if (tx < 0 || ty < 0 ||
                    tx >= this.mapWidth / GAME_CONFIG.TILE_SIZE ||
                    ty >= this.mapHeight / GAME_CONFIG.TILE_SIZE) {
                    return false;
                }
                
                // Check if already occupied
                if (this.occupiedTiles.has(`${tx},${ty}`)) {
                    return false;
                }
                
                // Check terrain
                const terrain = this.getTerrain(tx, ty);
                if (terrain === TERRAIN.WATER) {
                    return false;
                }
            }
        }
        
        return true;
    }
    
    // Place building
    placeBuilding(buildingType, x, y, owner) {
        const building = createBuilding(buildingType, x, y, owner);
        this.buildings.push(building);
        
        // Mark tiles as occupied
        for (const tile of building.getOccupiedTiles()) {
            this.occupiedTiles.add(`${tile.x},${tile.y}`);
        }
        
        // Update player reference
        const player = this.getPlayer(owner);
        if (player) {
            player.buildings.push(building);
            if (buildingType === 'keep') {
                player.keep = building;
            }
        }
        
        return building;
    }
    
    // Get building at tile
    getBuildingAt(tileX, tileY) {
        return this.buildings.find(b => {
            if (!b.isAlive) return false;
            const tiles = b.getOccupiedTiles();
            return tiles.some(t => t.x === tileX && t.y === tileY);
        });
    }
    
    // Spawn unit
    spawnUnit(unitType, x, y, owner) {
        const unit = createUnit(unitType, x, y, owner);
        this.units.push(unit);
        
        const player = this.getPlayer(owner);
        if (player) {
            player.units.push(unit);
            player.stats.unitsCreated++;
        }
        
        return unit;
    }
    
    // Create projectile
    createProjectile(x, y, targetX, targetY, damage, owner, config = {}) {
        const projectile = new Projectile(x, y, targetX, targetY, damage, owner, config);
        this.projectiles.push(projectile);
        return projectile;
    }
    
    // Get entities in radius
    getEntitiesInRadius(x, y, radius) {
        const entities = [];
        
        for (const unit of this.units) {
            if (unit.isAlive && Utils.distance(x, y, unit.centerX, unit.centerY) <= radius) {
                entities.push(unit);
            }
        }
        
        for (const building of this.buildings) {
            if (building.isAlive && Utils.distance(x, y, building.centerX, building.centerY) <= radius) {
                entities.push(building);
            }
        }
        
        return entities;
    }
    
    // Get enemies in radius
    getEnemiesInRadius(x, y, radius, excludeOwner) {
        return this.getEntitiesInRadius(x, y, radius)
            .filter(e => e.owner !== excludeOwner);
    }
    
    // Get buildings in radius
    getBuildingsInRadius(x, y, radius) {
        return this.buildings.filter(b => 
            b.isAlive && Utils.distance(x, y, b.centerX, b.centerY) <= radius
        );
    }
    
    // Get closest enemy
    getClosestEnemy(x, y, excludeOwner, maxRadius = Infinity) {
        let closest = null;
        let closestDist = maxRadius;
        
        for (const unit of this.units) {
            if (unit.owner === excludeOwner || !unit.isAlive) continue;
            const dist = Utils.distance(x, y, unit.centerX, unit.centerY);
            if (dist < closestDist) {
                closest = unit;
                closestDist = dist;
            }
        }
        
        for (const building of this.buildings) {
            if (building.owner === excludeOwner || !building.isAlive) continue;
            const dist = Utils.distance(x, y, building.centerX, building.centerY);
            if (dist < closestDist) {
                closest = building;
                closestDist = dist;
            }
        }
        
        return closest;
    }
    
    // Update game
    update(deltaTime) {
        if (this.state !== GAME_STATE.PLAYING || this.isPaused) return;
        
        this.gameTime += deltaTime;
        this.frameCount++;
        
        // Update players
        for (const player of this.players) {
            player.update(this);
        }
        
        // Update AI
        for (const ai of this.aiControllers) {
            ai.update(deltaTime);
        }
        
        // Update buildings
        for (const building of this.buildings) {
            building.update(deltaTime, this);
        }
        
        // Update units
        for (const unit of this.units) {
            unit.update(deltaTime, this);
        }
        
        // Update projectiles
        for (const proj of this.projectiles) {
            proj.update(deltaTime, this);
        }
        
        // Resource gathering
        for (const building of this.buildings) {
            if (building.gatherResource && building.isAlive) {
                this.resourceManager.processGathering(building, deltaTime / 1000);
            }
        }
        
        // Clean up dead entities
        this.cleanup();
        
        // Check win/lose conditions
        this.checkGameEnd();
        
        // Update UI
        this.updateUI();
    }
    
    cleanup() {
        // Remove dead units
        this.units = this.units.filter(u => u.isAlive);
        
        // Remove dead projectiles
        this.projectiles = this.projectiles.filter(p => p.isAlive);
        
        // Handle dead buildings
        for (const building of this.buildings) {
            if (!building.isAlive) {
                // Free occupied tiles
                for (const tile of building.getOccupiedTiles()) {
                    this.occupiedTiles.delete(`${tile.x},${tile.y}`);
                }
            }
        }
        this.buildings = this.buildings.filter(b => b.isAlive);
        
        // Remove depleted resource nodes
        this.resourceNodes = this.resourceNodes.filter(n => n.isAlive);
    }
    
    checkGameEnd() {
        // Check if human player lost
        const human = this.getPlayer(1);
        if (human && !human.isAlive) {
            this.state = GAME_STATE.DEFEAT;
            Utils.showMessage('DEFEAT! Your Keep was destroyed!', 'error');
        }
        
        // Check if all enemies defeated
        const enemies = this.players.filter(p => p.id !== 1 && p.isAlive);
        if (enemies.length === 0) {
            this.state = GAME_STATE.VICTORY;
            Utils.showMessage('VICTORY! All enemies defeated!', 'success');
        }
    }
    
    updateUI() {
        const player = this.getPlayer(1);
        if (!player) return;
        
        document.getElementById('wood-count').textContent = Math.floor(player.resources.wood);
        document.getElementById('stone-count').textContent = Math.floor(player.resources.stone);
        document.getElementById('metal-count').textContent = Math.floor(player.resources.metal);
    }
}
