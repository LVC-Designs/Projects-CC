// ============================================
// SIEGE LORDS - AI System
// ============================================

class AIController {
    constructor(game, player, difficulty = 'medium') {
        this.game = game;
        this.player = player;
        this.difficulty = difficulty;

        // AI timing
        this.thinkInterval = this.getThinkInterval();
        this.thinkTimer = 0;

        // AI state
        this.state = 'building'; // building, defending, attacking
        this.targetEnemy = null;
        this.lastAttackTime = 0;

        // Grace period - AI won't attack for first X milliseconds
        this.gameStartTime = Date.now();
        this.gracePeriod = this.getGracePeriod();

        // Build priorities
        this.buildQueue = [];
        this.currentBuildGoal = null;
    }

    getGracePeriod() {
        switch (this.difficulty) {
            case 'easy': return 180000; // 3 minutes
            case 'medium': return 120000; // 2 minutes
            case 'hard': return 60000; // 1 minute
            default: return 120000;
        }
    }
    
    getThinkInterval() {
        switch (this.difficulty) {
            case 'easy': return 3000; // 3 seconds
            case 'medium': return 1500; // 1.5 seconds
            case 'hard': return 750; // 0.75 seconds
            default: return 1500;
        }
    }
    
    getResourceMultiplier() {
        switch (this.difficulty) {
            case 'easy': return 1;
            case 'medium': return 1.2;
            case 'hard': return 1.5;
            default: return 1;
        }
    }
    
    update(deltaTime) {
        if (!this.player.isAlive) return;
        
        // Bonus resources for AI (difficulty scaling)
        const mult = this.getResourceMultiplier();
        if (mult > 1) {
            this.player.resources.wood += 0.01 * mult;
            this.player.resources.stone += 0.005 * mult;
            this.player.resources.metal += 0.002 * mult;
        }
        
        // Periodic thinking
        this.thinkTimer += deltaTime;
        if (this.thinkTimer >= this.thinkInterval) {
            this.thinkTimer = 0;
            this.think();
        }
        
        // Continuous unit control
        this.controlUnits();
    }
    
    think() {
        // Analyze situation
        this.analyzeState();
        
        // Execute strategy based on state
        switch (this.state) {
            case 'building':
                this.thinkBuild();
                break;
            case 'defending':
                this.thinkDefend();
                break;
            case 'attacking':
                this.thinkAttack();
                break;
        }
    }
    
    analyzeState() {
        const myPower = this.player.getMilitaryPower();
        const myEconomy = this.player.getEconomyScore();
        const timeSinceStart = Date.now() - this.gameStartTime;
        const graceOver = timeSinceStart > this.gracePeriod;

        // Find enemy
        const enemies = this.game.players.filter(p => p.id !== this.player.id && p.isAlive);
        if (enemies.length > 0) {
            // Target weakest enemy
            this.targetEnemy = enemies.reduce((weakest, e) => {
                return e.getMilitaryPower() < weakest.getMilitaryPower() ? e : weakest;
            }, enemies[0]);
        }

        // Determine state
        const enemyPower = this.targetEnemy ? this.targetEnemy.getMilitaryPower() : 0;

        // Check if being attacked
        const nearbyEnemies = this.game.getEnemiesInRadius(
            this.player.keep?.centerX || 0,
            this.player.keep?.centerY || 0,
            GAME_CONFIG.TILE_SIZE * 15,
            this.player.id
        );

        if (nearbyEnemies.length > 3) {
            // Always defend if attacked, even during grace period
            this.state = 'defending';
        } else if (graceOver && myPower > enemyPower * 1.5 && myPower > 800) {
            // Only attack after grace period and with significant power advantage
            this.state = 'attacking';
        } else {
            this.state = 'building';
        }
    }
    
    thinkBuild() {
        // Check what we need to build
        const buildings = this.player.buildings;
        const hasLumberyard = buildings.some(b => b.buildingType === 'lumberyard');
        const hasQuarry = buildings.some(b => b.buildingType === 'quarry');
        const hasMine = buildings.some(b => b.buildingType === 'mine');
        const hasBarracks = buildings.some(b => b.buildingType === 'barracks');
        const hasArcheryRange = buildings.some(b => b.buildingType === 'archeryRange');
        const hasStable = buildings.some(b => b.buildingType === 'stable');
        
        const walls = buildings.filter(b => b.isWall).length;
        
        // Priority: Resources -> Military -> Defense
        if (!hasLumberyard) {
            this.tryBuild('lumberyard');
        } else if (!hasBarracks && this.player.resources.wood >= 30) {
            this.tryBuild('barracks');
        } else if (!hasQuarry && this.player.resources.wood >= 50) {
            this.tryBuild('quarry');
        } else if (walls < 10 && this.player.resources.wood >= 5) {
            this.tryBuildWalls();
        } else if (!hasArcheryRange && this.player.resources.wood >= 40 && this.player.resources.stone >= 20) {
            this.tryBuild('archeryRange');
        } else if (!hasMine && this.player.resources.wood >= 30 && this.player.resources.stone >= 40) {
            this.tryBuild('mine');
        } else if (!hasStable && this.player.resources.stone >= 30 && this.player.resources.metal >= 10) {
            this.tryBuild('stable');
        }
        
        // Train units if we have military buildings
        this.trainUnits();
    }
    
    thinkDefend() {
        // Rally units to keep
        if (this.player.keep) {
            for (const unit of this.player.units) {
                if (!unit.target) {
                    const dist = Utils.entityDistance(unit, this.player.keep);
                    if (dist > GAME_CONFIG.TILE_SIZE * 8) {
                        unit.moveTo(this.player.keep.centerX, this.player.keep.centerY, this.game);
                    }
                }
            }
        }
        
        // Train defensive units
        this.trainUnits(true);
    }
    
    thinkAttack() {
        if (!this.targetEnemy || !this.targetEnemy.keep) return;

        const targetKeep = this.targetEnemy.keep;
        const myUnits = this.player.units;

        // Send units to attack - require more units for a proper attack wave
        const idleUnits = myUnits.filter(u => !u.isMoving && !u.target);
        const minUnitsForAttack = this.difficulty === 'hard' ? 6 : (this.difficulty === 'medium' ? 8 : 10);
        const attackCooldown = this.difficulty === 'hard' ? 45000 : (this.difficulty === 'medium' ? 60000 : 90000);

        if (idleUnits.length >= minUnitsForAttack ||
            (idleUnits.length >= 3 && Date.now() - this.lastAttackTime > attackCooldown)) {
            for (const unit of idleUnits) {
                unit.moveTo(targetKeep.centerX, targetKeep.centerY, this.game);
            }
            this.lastAttackTime = Date.now();
        }
    }
    
    trainUnits(defensive = false) {
        const barracks = this.player.buildings.find(b => b.buildingType === 'barracks' && b.trainingQueue.length < 3);
        const archeryRange = this.player.buildings.find(b => b.buildingType === 'archeryRange' && b.trainingQueue.length < 3);
        const stable = this.player.buildings.find(b => b.buildingType === 'stable' && b.trainingQueue.length < 3);
        
        // Train infantry
        if (barracks) {
            if (this.player.canAfford(UNITS.infantry.cost)) {
                this.player.spend(UNITS.infantry.cost);
                barracks.trainUnit('infantry');
            }
        }
        
        // Train archers (good for defense)
        if (archeryRange && defensive) {
            if (this.player.canAfford(UNITS.archer.cost)) {
                this.player.spend(UNITS.archer.cost);
                archeryRange.trainUnit('archer');
            }
        }
        
        // Train cavalry for attacks
        if (stable && !defensive) {
            if (this.player.canAfford(UNITS.lightCavalry.cost)) {
                this.player.spend(UNITS.lightCavalry.cost);
                stable.trainUnit('lightCavalry');
            }
        }
    }
    
    controlUnits() {
        for (const unit of this.player.units) {
            if (!unit.isAlive) continue;
            if (unit.isGarrisoned) continue;
            
            // Auto-attack nearby enemies
            if (!unit.target) {
                const nearby = this.game.getEnemiesInRadius(
                    unit.centerX, unit.centerY,
                    unit.effectiveRange || GAME_CONFIG.TILE_SIZE * 5,
                    this.player.id
                );
                
                if (nearby.length > 0) {
                    unit.attackTarget(nearby[0]);
                }
            }
        }
    }
    
    tryBuild(buildingType) {
        const def = BUILDINGS[buildingType];
        if (!def) return false;
        
        if (!this.player.canAfford(def.cost)) return false;
        
        // Find valid placement
        const pos = this.findBuildPosition(buildingType);
        if (!pos) return false;
        
        // Build
        this.player.spend(def.cost);
        this.game.placeBuilding(buildingType, pos.x, pos.y, this.player.id);
        
        return true;
    }
    
    tryBuildWalls() {
        if (!this.player.keep) return false;
        
        const woodCost = BUILDINGS.woodWall.cost;
        const stoneCost = BUILDINGS.stoneWall.cost;
        
        // Build stone walls if possible, otherwise wood
        let wallType = 'woodWall';
        let cost = woodCost;
        
        if (this.player.canAfford(stoneCost)) {
            wallType = 'stoneWall';
            cost = stoneCost;
        } else if (!this.player.canAfford(woodCost)) {
            return false;
        }
        
        // Find position around keep
        const keepX = this.player.keep.tileX;
        const keepY = this.player.keep.tileY;
        const radius = 5;
        
        // Try to build in a ring around keep
        const directions = [
            { dx: 1, dy: 0 }, { dx: -1, dy: 0 },
            { dx: 0, dy: 1 }, { dx: 0, dy: -1 },
            { dx: 1, dy: 1 }, { dx: -1, dy: 1 },
            { dx: 1, dy: -1 }, { dx: -1, dy: -1 }
        ];
        
        for (const dir of Utils.shuffleArray(directions)) {
            for (let r = radius; r <= radius + 2; r++) {
                const tileX = keepX + dir.dx * r;
                const tileY = keepY + dir.dy * r;
                
                if (this.game.canPlaceBuilding(wallType, tileX, tileY)) {
                    this.player.spend(cost);
                    this.game.placeBuilding(wallType, tileX * GAME_CONFIG.TILE_SIZE, tileY * GAME_CONFIG.TILE_SIZE, this.player.id);
                    return true;
                }
            }
        }
        
        return false;
    }
    
    findBuildPosition(buildingType) {
        const def = BUILDINGS[buildingType];
        if (!def) return null;
        
        const keep = this.player.keep;
        if (!keep) return null;
        
        const keepTileX = keep.tileX;
        const keepTileY = keep.tileY;
        
        // For resource buildings, find appropriate terrain
        if (def.requiredTerrain !== undefined) {
            return this.findTerrainPosition(buildingType, def.requiredTerrain);
        }
        
        // For other buildings, find spot near keep
        for (let radius = 3; radius < 15; radius++) {
            for (let dx = -radius; dx <= radius; dx++) {
                for (let dy = -radius; dy <= radius; dy++) {
                    if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
                    
                    const tileX = keepTileX + dx;
                    const tileY = keepTileY + dy;
                    
                    if (this.game.canPlaceBuilding(buildingType, tileX, tileY)) {
                        return {
                            x: tileX * GAME_CONFIG.TILE_SIZE,
                            y: tileY * GAME_CONFIG.TILE_SIZE
                        };
                    }
                }
            }
        }
        
        return null;
    }
    
    findTerrainPosition(buildingType, terrain) {
        const def = BUILDINGS[buildingType];
        const keep = this.player.keep;
        if (!keep) return null;
        
        // Find terrain near keep
        for (let radius = 1; radius < 20; radius++) {
            for (let dx = -radius; dx <= radius; dx++) {
                for (let dy = -radius; dy <= radius; dy++) {
                    const tileX = keep.tileX + dx;
                    const tileY = keep.tileY + dy;
                    
                    // Check if terrain matches within range
                    const range = def.range || 3;
                    let hasRequiredTerrain = false;
                    
                    for (let rx = -range; rx <= range; rx++) {
                        for (let ry = -range; ry <= range; ry++) {
                            if (this.game.getTerrain(tileX + rx, tileY + ry) === terrain) {
                                hasRequiredTerrain = true;
                                break;
                            }
                        }
                        if (hasRequiredTerrain) break;
                    }
                    
                    if (hasRequiredTerrain && this.game.canPlaceBuilding(buildingType, tileX, tileY)) {
                        return {
                            x: tileX * GAME_CONFIG.TILE_SIZE,
                            y: tileY * GAME_CONFIG.TILE_SIZE
                        };
                    }
                }
            }
        }
        
        return null;
    }
}
