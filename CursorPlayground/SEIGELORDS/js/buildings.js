// ============================================
// SIEGE LORDS - Building System
// ============================================

class Building extends Entity {
    constructor(x, y, buildingType, owner) {
        super(x, y, owner);
        
        const def = BUILDINGS[buildingType];
        if (!def) {
            throw new Error(`Unknown building type: ${buildingType}`);
        }
        
        this.type = 'building';
        this.buildingType = buildingType;
        this.definition = def;
        this.name = def.name;
        this.icon = def.icon;
        this.width = def.width * GAME_CONFIG.TILE_SIZE;
        this.height = def.height * GAME_CONFIG.TILE_SIZE;
        this.maxHealth = def.maxHealth;
        this.health = def.maxHealth;
        
        // Building properties
        this.isWall = def.isWall || false;
        this.isGate = def.isGate || false;
        this.isTower = def.isTower || false;
        this.isTrap = def.isTrap || false;
        this.flammable = def.flammable || false;
        this.siegeResist = def.siegeResist || 0;
        
        // Resource gathering
        this.gatherRate = def.gatherRate || 0;
        this.gatherResource = def.gatherResource || null;
        this.gatherProgress = 0;
        
        // Military production
        this.trainsUnits = def.trainsUnits || [];
        this.trainingQueue = [];
        this.trainingProgress = 0;
        this.rallyPoint = null;
        
        // Tower/garrison
        this.garrisonCapacity = def.garrisonCapacity || 0;
        this.garrisonedUnits = [];
        this.rangeBonus = def.rangeBonus || 0;
        this.armorBonus = def.armorBonus || 0;
        this.hasBallista = def.hasBallista || false;
        this.ballistaTarget = null;
        this.ballistaCooldown = 0;
        
        // Trap
        this.trapDamage = def.trapDamage || 0;
        this.trapTriggered = false;
        this.hidden = def.hidden || false;
        
        // State
        this.isOnFire = false;
        this.fireDamage = 0;
        this.isConstructing = false;
        this.constructionProgress = 0;
    }
    
    // Get the tiles this building occupies
    getOccupiedTiles() {
        const tiles = [];
        const startTileX = this.tileX;
        const startTileY = this.tileY;
        const widthTiles = this.definition.width;
        const heightTiles = this.definition.height;
        
        for (let dx = 0; dx < widthTiles; dx++) {
            for (let dy = 0; dy < heightTiles; dy++) {
                tiles.push({ x: startTileX + dx, y: startTileY + dy });
            }
        }
        return tiles;
    }
    
    // Check if this building can gather from terrain at position
    canGatherFrom(tileX, tileY, terrain) {
        if (!this.gatherResource) return false;
        
        const dist = Utils.distance(this.tileX, this.tileY, tileX, tileY);
        if (dist > (this.definition.range || 0)) return false;
        
        // Check terrain matches required type
        const requiredTerrain = this.definition.requiredTerrain;
        return terrain === requiredTerrain;
    }
    
    // Start training a unit
    trainUnit(unitType) {
        if (!this.trainsUnits.includes(unitType)) return false;
        
        const unitDef = UNITS[unitType];
        if (!unitDef) return false;
        
        this.trainingQueue.push({
            type: unitType,
            definition: unitDef,
            timeRequired: unitDef.trainTime * 60, // Convert to frames
            progress: 0
        });
        
        return true;
    }
    
    // Cancel training
    cancelTraining(index = -1) {
        if (index < 0) {
            // Cancel current
            if (this.trainingQueue.length > 0) {
                const cancelled = this.trainingQueue.shift();
                // Refund partial cost?
                return cancelled;
            }
        } else if (index < this.trainingQueue.length) {
            return this.trainingQueue.splice(index, 1)[0];
        }
        return null;
    }
    
    // Garrison a unit in this tower
    garrison(unit) {
        if (!this.isTower || this.garrisonedUnits.length >= this.garrisonCapacity) {
            return false;
        }
        
        // Only ranged units can garrison
        if (!unit.isRanged) return false;
        
        this.garrisonedUnits.push(unit);
        unit.isGarrisoned = true;
        unit.garrisonedIn = this;
        
        // Apply bonuses
        unit.currentRangeBonus = this.rangeBonus;
        unit.currentArmorBonus = this.armorBonus;
        
        return true;
    }
    
    // Remove unit from garrison
    ungarrison(unit) {
        const index = this.garrisonedUnits.indexOf(unit);
        if (index === -1) return false;
        
        this.garrisonedUnits.splice(index, 1);
        unit.isGarrisoned = false;
        unit.garrisonedIn = null;
        unit.currentRangeBonus = 0;
        unit.currentArmorBonus = 0;
        
        // Place unit outside building
        unit.x = this.x + this.width;
        unit.y = this.y + this.height / 2;
        
        return true;
    }
    
    // Ungarrison all units
    ungarrisonAll() {
        while (this.garrisonedUnits.length > 0) {
            this.ungarrison(this.garrisonedUnits[0]);
        }
    }
    
    // Set building on fire
    setOnFire() {
        if (!this.flammable || this.isOnFire) return;
        
        this.isOnFire = true;
        this.fireDamage = 2; // Damage per second while burning
    }
    
    // Extinguish fire
    extinguish() {
        this.isOnFire = false;
        this.fireDamage = 0;
    }
    
    // Take damage with siege resistance
    takeDamage(amount, attacker = null) {
        // Apply siege resistance
        if (attacker && attacker.siegeDamageBonus && this.siegeResist > 0) {
            amount *= (1 - this.siegeResist);
        }
        
        return super.takeDamage(amount, attacker);
    }
    
    // Update building
    update(deltaTime, game) {
        if (!this.isAlive) return;
        
        // Fire damage
        if (this.isOnFire) {
            this.health -= this.fireDamage / 60; // Per frame
            if (this.health <= 0) {
                this.die();
                return;
            }
            
            // Chance to spread fire to adjacent flammable buildings
            if (Math.random() < 0.001) {
                const nearby = game.getBuildingsInRadius(this.centerX, this.centerY, GAME_CONFIG.TILE_SIZE * 2);
                for (const building of nearby) {
                    if (building !== this && building.flammable && !building.isOnFire) {
                        building.setOnFire();
                        break;
                    }
                }
            }
        }
        
        // Resource gathering
        if (this.gatherResource && this.gatherRate > 0) {
            this.gatherProgress += this.gatherRate / 60; // Per frame
            if (this.gatherProgress >= 1) {
                const gathered = Math.floor(this.gatherProgress);
                this.gatherProgress -= gathered;
                
                // Add to player resources
                const player = game.getPlayer(this.owner);
                if (player) {
                    player.resources[this.gatherResource] += gathered;
                }
            }
        }
        
        // Unit training
        if (this.trainingQueue.length > 0) {
            const current = this.trainingQueue[0];
            current.progress++;
            this.trainingProgress = current.progress / current.timeRequired;
            
            if (current.progress >= current.timeRequired) {
                // Unit complete!
                this.trainingQueue.shift();
                this.trainingProgress = 0;
                
                // Spawn unit
                const spawnX = this.rallyPoint ? this.rallyPoint.x : this.x + this.width;
                const spawnY = this.rallyPoint ? this.rallyPoint.y : this.y + this.height / 2;
                
                game.spawnUnit(current.type, spawnX, spawnY, this.owner);
                
                if (this.rallyPoint) {
                    // Auto-move to rally point
                    const unit = game.units[game.units.length - 1];
                    unit.moveTo(this.rallyPoint.x, this.rallyPoint.y);
                }
            }
        }
        
        // Tower ballista
        if (this.hasBallista && this.ballistaCooldown > 0) {
            this.ballistaCooldown--;
        }
        
        if (this.hasBallista && this.ballistaCooldown <= 0) {
            // Find target
            const range = 10 * GAME_CONFIG.TILE_SIZE;
            const enemies = game.getEnemiesInRadius(this.centerX, this.centerY, range, this.owner);
            
            if (enemies.length > 0) {
                // Target closest enemy
                const target = enemies.reduce((closest, enemy) => {
                    const dist = Utils.entityDistance(this, enemy);
                    return dist < Utils.entityDistance(this, closest) ? enemy : closest;
                }, enemies[0]);
                
                // Fire ballista
                game.createProjectile(
                    this.centerX, this.centerY,
                    target.centerX, target.centerY,
                    40, // High damage
                    this.owner,
                    { speed: 12, icon: '🔩' }
                );
                
                this.ballistaCooldown = 180; // 3 second cooldown
            }
        }
        
        // Update garrisoned units (they can attack)
        for (const unit of this.garrisonedUnits) {
            unit.x = this.centerX;
            unit.y = this.centerY;
            unit.update(deltaTime, game);
        }
        
        // Trap detection
        if (this.isTrap && !this.trapTriggered) {
            const enemies = game.getEnemiesInRadius(this.centerX, this.centerY, GAME_CONFIG.TILE_SIZE / 2, this.owner);
            const infantry = enemies.filter(e => e.category === 'infantry');
            
            if (infantry.length > 0) {
                this.triggerTrap(infantry[0], game);
            }
        }
    }
    
    // Trigger trap
    triggerTrap(victim, game) {
        this.trapTriggered = true;
        this.hidden = false;
        
        victim.takeDamage(this.trapDamage, this);
        
        // Trap is destroyed after triggering
        this.die();
    }
    
    // Handle death
    onDeath() {
        // Ungarrison all units
        this.ungarrisonAll();
        
        // Check if this was the Keep
        if (this.buildingType === 'keep') {
            // Player loses!
            // This will be handled by the game logic
        }
    }
    
    // Render building
    render(ctx, camera) {
        if (!this.isAlive) return;
        
        // Don't render hidden traps to enemies (simplified - always show for now)
        if (this.hidden && this.isTrap && !this.isSelected) {
            return;
        }
        
        const screenX = (this.x - camera.x) * camera.zoom;
        const screenY = (this.y - camera.y) * camera.zoom;
        const screenW = this.width * camera.zoom;
        const screenH = this.height * camera.zoom;
        
        // Get player color
        const playerColor = this.owner ? 
            COLORS[`PLAYER_${this.owner}`] || COLORS.NEUTRAL : 
            COLORS.NEUTRAL;
        
        // Draw building base
        if (this.isWall) {
            this.renderWall(ctx, screenX, screenY, screenW, screenH, playerColor);
        } else if (this.isTower) {
            this.renderTower(ctx, screenX, screenY, screenW, screenH, playerColor);
        } else {
            this.renderBuilding(ctx, screenX, screenY, screenW, screenH, playerColor);
        }
        
        // Fire effect
        if (this.isOnFire) {
            ctx.fillStyle = `rgba(255, ${Math.random() * 100}, 0, 0.6)`;
            ctx.fillRect(screenX, screenY, screenW, screenH);
            
            // Fire particles (simple)
            for (let i = 0; i < 3; i++) {
                ctx.fillStyle = `rgba(255, ${100 + Math.random() * 100}, 0, ${0.5 + Math.random() * 0.5})`;
                const px = screenX + Math.random() * screenW;
                const py = screenY + Math.random() * screenH - 10;
                ctx.beginPath();
                ctx.arc(px, py, 3 + Math.random() * 5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        // Training progress bar
        if (this.trainingQueue.length > 0) {
            const barY = screenY + screenH + 5;
            const barWidth = screenW;
            const barHeight = 6 * camera.zoom;
            
            ctx.fillStyle = '#333';
            ctx.fillRect(screenX, barY, barWidth, barHeight);
            
            ctx.fillStyle = '#4a9eff';
            ctx.fillRect(screenX, barY, barWidth * this.trainingProgress, barHeight);
            
            ctx.strokeStyle = '#000';
            ctx.strokeRect(screenX, barY, barWidth, barHeight);
        }
        
        // Selection and health bar
        this.renderSelection(ctx, camera);
        this.renderHealthBar(ctx, camera);
    }
    
    renderWall(ctx, x, y, w, h, color) {
        // Wall appearance based on tier
        let fillColor, borderColor;
        
        switch (this.definition.wallTier) {
            case 1: // Wood
                fillColor = '#8B4513';
                borderColor = '#5D2E0C';
                break;
            case 2: // Stone
                fillColor = '#808080';
                borderColor = '#505050';
                break;
            case 3: // Metal
                fillColor = '#4a4a6a';
                borderColor = '#2a2a4a';
                break;
            default:
                fillColor = '#666';
                borderColor = '#333';
        }
        
        ctx.fillStyle = fillColor;
        ctx.fillRect(x, y, w, h);
        
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
        
        // Gate indicator
        if (this.isGate) {
            ctx.fillStyle = '#222';
            ctx.fillRect(x + w * 0.2, y + h * 0.1, w * 0.6, h * 0.8);
        }
        
        // Owner color stripe
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, 4);
    }
    
    renderTower(ctx, x, y, w, h, color) {
        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(x + w/2 + 4, y + h + 3, w * 0.45, h * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tower base with gradient
        const baseColor = this.flammable ? '#8B4513' : '#707070';
        const baseGradient = ctx.createLinearGradient(x, y, x + w, y);
        baseGradient.addColorStop(0, this.lightenColor(baseColor, 20));
        baseGradient.addColorStop(0.5, baseColor);
        baseGradient.addColorStop(1, this.darkenColor(baseColor, 30));

        ctx.fillStyle = baseGradient;
        ctx.fillRect(x, y, w, h);

        // Stone/wood texture lines
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.lineWidth = 1;
        for (let i = 1; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(x, y + h * i * 0.25);
            ctx.lineTo(x + w, y + h * i * 0.25);
            ctx.stroke();
        }

        // Battlements with 3D effect
        ctx.fillStyle = this.darkenColor(baseColor, 20);
        const bw = w / 5;
        for (let i = 0; i < 5; i += 2) {
            ctx.fillRect(x + i * bw, y - 6, bw, 10);
            // Highlight
            ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.fillRect(x + i * bw, y - 6, bw, 2);
            ctx.fillStyle = this.darkenColor(baseColor, 20);
        }

        // Owner banner with wave effect
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x + w/2 - 6, y + h * 0.35);
        ctx.lineTo(x + w/2 + 6, y + h * 0.35);
        ctx.lineTo(x + w/2 + 8, y + h * 0.55);
        ctx.lineTo(x + w/2 - 4, y + h * 0.55);
        ctx.closePath();
        ctx.fill();

        // Garrison count with background
        if (this.garrisonedUnits.length > 0) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
            ctx.beginPath();
            ctx.arc(x + w/2, y + h * 0.72, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = `bold ${11}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.garrisonedUnits.length.toString(), x + w/2, y + h * 0.72);
        }

        // Ballista indicator
        if (this.hasBallista) {
            ctx.fillStyle = '#333';
            ctx.fillRect(x + w * 0.25, y + h * 0.5, w * 0.5, h * 0.15);
            ctx.fillStyle = '#555';
            ctx.fillRect(x + w * 0.4, y + h * 0.45, w * 0.2, h * 0.1);
        }

        // Border with depth
        ctx.strokeStyle = this.darkenColor(baseColor, 50);
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
    }

    renderBuilding(ctx, x, y, w, h, color) {
        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.beginPath();
        ctx.ellipse(x + w/2 + 3, y + h + 2, w * 0.4, h * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();

        // Building base with gradient
        const wallGradient = ctx.createLinearGradient(x, y, x + w, y + h);
        wallGradient.addColorStop(0, '#7a6a5a');
        wallGradient.addColorStop(0.5, '#5a4a3a');
        wallGradient.addColorStop(1, '#4a3a2a');
        ctx.fillStyle = wallGradient;
        ctx.fillRect(x, y + h * 0.25, w, h * 0.75);

        // Roof with gradient
        const roofGradient = ctx.createLinearGradient(x, y, x + w/2, y + h * 0.3);
        roofGradient.addColorStop(0, '#a05a2a');
        roofGradient.addColorStop(0.5, '#8B4513');
        roofGradient.addColorStop(1, '#6a3010');
        ctx.fillStyle = roofGradient;
        ctx.beginPath();
        ctx.moveTo(x - 3, y + h * 0.3);
        ctx.lineTo(x + w/2, y - 2);
        ctx.lineTo(x + w + 3, y + h * 0.3);
        ctx.closePath();
        ctx.fill();

        // Roof highlight
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - 3, y + h * 0.3);
        ctx.lineTo(x + w/2, y - 2);
        ctx.stroke();

        // Door with depth
        ctx.fillStyle = '#2a1a0a';
        ctx.fillRect(x + w * 0.35, y + h * 0.5, w * 0.3, h * 0.5);
        ctx.fillStyle = '#3a2a1a';
        ctx.fillRect(x + w * 0.37, y + h * 0.52, w * 0.26, h * 0.46);

        // Windows
        ctx.fillStyle = '#ffffcc';
        ctx.globalAlpha = 0.6;
        ctx.fillRect(x + w * 0.15, y + h * 0.4, w * 0.12, h * 0.15);
        ctx.fillRect(x + w * 0.73, y + h * 0.4, w * 0.12, h * 0.15);
        ctx.globalAlpha = 1.0;

        // Owner color banner
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x + w/2 - 10, y + h * 0.12);
        ctx.lineTo(x + w/2 + 10, y + h * 0.12);
        ctx.lineTo(x + w/2 + 8, y + h * 0.28);
        ctx.lineTo(x + w/2 - 8, y + h * 0.28);
        ctx.closePath();
        ctx.fill();

        // Icon with shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.font = `bold ${Math.min(w, h) * 0.35}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.icon, x + w/2 + 1, y + h * 0.6 + 1);

        ctx.fillStyle = '#fff';
        ctx.fillText(this.icon, x + w/2, y + h * 0.6);

        // Border
        ctx.strokeStyle = '#2a1a0a';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y + h * 0.25, w, h * 0.75);
    }

    lightenColor(color, amount) {
        const hex = color.replace('#', '');
        const r = Math.min(255, parseInt(hex.substr(0, 2), 16) + amount);
        const g = Math.min(255, parseInt(hex.substr(2, 2), 16) + amount);
        const b = Math.min(255, parseInt(hex.substr(4, 2), 16) + amount);
        return `rgb(${r}, ${g}, ${b})`;
    }

    darkenColor(color, amount) {
        const hex = color.replace('#', '');
        const r = Math.max(0, parseInt(hex.substr(0, 2), 16) - amount);
        const g = Math.max(0, parseInt(hex.substr(2, 2), 16) - amount);
        const b = Math.max(0, parseInt(hex.substr(4, 2), 16) - amount);
        return `rgb(${r}, ${g}, ${b})`;
    }
}

// Factory function to create buildings
function createBuilding(buildingType, x, y, owner) {
    return new Building(x, y, buildingType, owner);
}
