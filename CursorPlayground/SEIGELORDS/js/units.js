// ============================================
// SIEGE LORDS - Unit System
// ============================================

class Unit extends Entity {
    constructor(x, y, unitType, owner) {
        super(x, y, owner);
        
        const def = UNITS[unitType];
        if (!def) {
            throw new Error(`Unknown unit type: ${unitType}`);
        }
        
        this.type = 'unit';
        this.unitType = unitType;
        this.definition = def;
        this.name = def.name;
        this.icon = def.icon;
        this.category = def.category;
        
        // Size (units are smaller than tiles)
        this.width = GAME_CONFIG.TILE_SIZE * 0.7;
        this.height = GAME_CONFIG.TILE_SIZE * 0.7;
        
        // Stats
        this.maxHealth = def.maxHealth;
        this.health = def.maxHealth;
        this.damage = def.damage;
        this.armor = def.armor;
        this.speed = def.speed;
        this.attackSpeed = def.attackSpeed;
        this.range = def.range * GAME_CONFIG.TILE_SIZE;
        
        // Combat properties
        this.isRanged = def.isRanged || false;
        this.armorPiercing = def.armorPiercing || 0;
        this.bonusVs = def.bonusVs || {};
        this.causesFire = def.causesFire || false;
        this.areaDamage = def.areaDamage || false;
        this.areaRadius = def.areaRadius || 0;
        this.siegeDamageBonus = def.siegeDamageBonus || 1;
        this.blocksProjectiles = def.blocksProjectiles || false;
        this.canMelee = def.canMelee || false;
        this.meleeDamage = def.meleeDamage || 0;
        this.chargeBonus = def.chargeBonus || 1;
        this.tramples = def.tramples || false;
        this.canMoveAndShoot = def.canMoveAndShoot || false;
        this.onlyAttacksBuildings = def.onlyAttacksBuildings || false;
        
        // Siege properties
        this.garrisonCapacity = def.garrisonCapacity || 0;
        this.garrisonedUnits = [];
        this.canScaleWalls = def.canScaleWalls || false;
        this.mustBeStationary = def.mustBeStationary || false;
        this.setupTime = def.setupTime || 0;
        this.isSetup = !def.mustBeStationary;
        this.setupProgress = 0;
        
        // Garrison state
        this.isGarrisoned = false;
        this.garrisonedIn = null;
        this.currentRangeBonus = 0;
        this.currentArmorBonus = 0;
        
        // Movement
        this.targetX = null;
        this.targetY = null;
        this.path = [];
        this.pathIndex = 0;
        this.isMoving = false;
        
        // Combat state
        this.target = null;
        this.attackCooldown = 0;
        this.hasCharged = false;
        
        // Animation
        this.animationFrame = 0;
        this.facingDirection = 0; // 0 = right, PI = left
    }
    
    // Get effective range with bonuses
    get effectiveRange() {
        return this.range * (1 + this.currentRangeBonus);
    }
    
    // Get effective armor with bonuses
    get effectiveArmor() {
        return this.armor + this.currentArmorBonus;
    }
    
    // Get damage with bonuses
    getDamageAgainst(target) {
        let dmg = this.damage;
        
        // Charge bonus (first hit)
        if (!this.hasCharged && this.chargeBonus > 1) {
            dmg *= this.chargeBonus;
            this.hasCharged = true;
        }
        
        // Bonus vs unit type
        if (target.category && this.bonusVs[target.category]) {
            dmg *= this.bonusVs[target.category];
        }
        
        // Siege damage bonus vs buildings
        if (target.type === 'building') {
            dmg *= this.siegeDamageBonus;
        }
        
        return dmg;
    }
    
    // Move to position
    moveTo(x, y, game = null) {
        if (this.mustBeStationary && this.isSetup) {
            // Must pack up first
            this.isSetup = false;
            this.setupProgress = 0;
        }
        
        this.targetX = x;
        this.targetY = y;
        this.isMoving = true;
        this.hasCharged = false; // Reset charge on new move order
        
        // Calculate path if game is provided
        if (game) {
            const startTile = Utils.worldToTile(this.x, this.y);
            const endTile = Utils.worldToTile(x, y);
            
            this.path = Utils.findPath(
                startTile.x, startTile.y,
                endTile.x, endTile.y,
                (tx, ty) => game.isTileWalkable(tx, ty, this)
            );
            this.pathIndex = 0;
        } else {
            // Direct movement
            this.path = [{ x: Math.floor(x / GAME_CONFIG.TILE_SIZE), y: Math.floor(y / GAME_CONFIG.TILE_SIZE) }];
            this.pathIndex = 0;
        }
    }
    
    // Stop moving
    stop() {
        this.targetX = null;
        this.targetY = null;
        this.isMoving = false;
        this.path = [];
        this.pathIndex = 0;
    }
    
    // Attack target
    attackTarget(target) {
        this.target = target;
        
        // Move into range if needed
        const dist = Utils.entityDistance(this, target);
        if (dist > this.effectiveRange) {
            this.moveTo(target.centerX, target.centerY);
        }
    }
    
    // Garrison in building or siege unit
    enterGarrison(building) {
        if (building.garrison) {
            return building.garrison(this);
        }
        return false;
    }
    
    // Leave garrison
    leaveGarrison() {
        if (this.garrisonedIn) {
            return this.garrisonedIn.ungarrison(this);
        }
        return false;
    }
    
    // Take damage
    takeDamage(amount, attacker = null) {
        // Use effective armor
        const effectiveArmor = this.effectiveArmor;
        const piercing = attacker?.armorPiercing || 0;
        const finalArmor = Math.max(0, effectiveArmor - piercing);
        amount = Math.max(1, amount - finalArmor);
        
        this.health -= amount;
        
        if (this.health <= 0) {
            this.health = 0;
            this.die();
        }
        
        return amount;
    }
    
    // Update unit
    update(deltaTime, game) {
        if (!this.isAlive) return;
        if (this.isGarrisoned) {
            // Garrisoned units can still attack
            this.updateCombat(game);
            return;
        }
        
        // Setup for stationary siege units
        if (this.mustBeStationary && !this.isSetup && !this.isMoving) {
            this.setupProgress += deltaTime / 1000;
            if (this.setupProgress >= this.setupTime) {
                this.isSetup = true;
            }
            return;
        }
        
        // Movement
        if (this.isMoving && this.path.length > 0) {
            this.updateMovement(game);
        }
        
        // Combat
        this.updateCombat(game);
        
        // Animation
        this.animationFrame += 0.1;
    }
    
    updateMovement(game) {
        if (this.pathIndex >= this.path.length) {
            this.stop();
            return;
        }
        
        const targetTile = this.path[this.pathIndex];
        const targetPos = Utils.tileCenterWorld(targetTile.x, targetTile.y);
        
        const dx = targetPos.x - this.centerX;
        const dy = targetPos.y - this.centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 5) {
            // Reached waypoint
            this.pathIndex++;
            
            // Trample damage for cavalry
            if (this.tramples) {
                const enemies = game.getEnemiesInRadius(this.centerX, this.centerY, this.width, this.owner);
                const infantry = enemies.filter(e => e.category === 'infantry');
                for (const enemy of infantry) {
                    enemy.takeDamage(this.damage * 0.5, this);
                }
            }
        } else {
            // Move towards waypoint
            const moveX = (dx / dist) * this.speed;
            const moveY = (dy / dist) * this.speed;
            
            this.x += moveX;
            this.y += moveY;
            
            // Update facing direction
            this.facingDirection = Math.atan2(dy, dx);
        }
    }
    
    updateCombat(game) {
        // Reduce attack cooldown
        if (this.attackCooldown > 0) {
            this.attackCooldown -= 1/60;
        }

        // Find target if we don't have one
        if (!this.target || !this.target.isAlive) {
            this.target = null;

            // Auto-acquire target - use larger search range for melee units
            // Melee units should see enemies from further away to engage them
            const minSearchRange = GAME_CONFIG.TILE_SIZE * 6; // At least 6 tiles vision
            const searchRange = Math.max(minSearchRange, this.effectiveRange * 1.5);
            const enemies = game.getEnemiesInRadius(this.centerX, this.centerY, searchRange, this.owner);
            
            // Filter based on unit type
            let validTargets = enemies;
            if (this.onlyAttacksBuildings) {
                validTargets = enemies.filter(e => e.type === 'building');
            }
            
            if (validTargets.length > 0) {
                // Target closest
                this.target = validTargets.reduce((closest, enemy) => {
                    const dist = Utils.entityDistance(this, enemy);
                    return dist < Utils.entityDistance(this, closest) ? enemy : closest;
                }, validTargets[0]);
            }
        }
        
        // Attack target
        if (this.target && this.target.isAlive) {
            const dist = Utils.entityDistance(this, this.target);
            
            // Check range
            if (dist <= this.effectiveRange) {
                // In range - attack if cooldown ready
                if (this.attackCooldown <= 0) {
                    this.performAttack(this.target, game);
                }
                
                // Stop moving unless can move and shoot
                if (!this.canMoveAndShoot) {
                    this.stop();
                }
            } else {
                // Out of range - move closer
                if (!this.isMoving) {
                    this.moveTo(this.target.centerX, this.target.centerY, game);
                }
            }
        }
    }
    
    performAttack(target, game) {
        const damage = this.getDamageAgainst(target);
        
        if (this.isRanged) {
            // Create projectile
            game.createProjectile(
                this.centerX,
                this.centerY,
                target.centerX,
                target.centerY,
                damage,
                this.owner,
                {
                    speed: 6,
                    causesFire: this.causesFire,
                    areaDamage: this.areaDamage,
                    areaRadius: this.areaRadius
                }
            );
        } else {
            // Melee attack
            target.takeDamage(damage, this);
            
            // Fire effect for melee with fire (like torches)
            if (this.causesFire && target.flammable) {
                target.setOnFire();
            }
        }
        
        // Set cooldown
        this.attackCooldown = this.attackSpeed;
    }
    
    // Handle death
    onDeath() {
        // Remove from garrison if garrisoned
        if (this.garrisonedIn) {
            this.garrisonedIn.ungarrison(this);
        }
        
        // Eject garrisoned units
        for (const unit of this.garrisonedUnits) {
            unit.isGarrisoned = false;
            unit.garrisonedIn = null;
            unit.x = this.x + Math.random() * 20;
            unit.y = this.y + Math.random() * 20;
        }
        this.garrisonedUnits = [];
    }
    
    // Render unit
    render(ctx, camera) {
        if (!this.isAlive || this.isGarrisoned) return;
        
        const screenX = (this.x - camera.x) * camera.zoom;
        const screenY = (this.y - camera.y) * camera.zoom;
        const screenW = this.width * camera.zoom;
        const screenH = this.height * camera.zoom;
        
        // Get player color
        const playerColor = this.owner ? 
            COLORS[`PLAYER_${this.owner}`] || COLORS.NEUTRAL : 
            COLORS.NEUTRAL;
        
        // Draw unit based on category
        this.renderUnit(ctx, screenX, screenY, screenW, screenH, playerColor);
        
        // Setup progress for siege units
        if (this.mustBeStationary && !this.isSetup) {
            const progress = this.setupProgress / this.setupTime;
            ctx.fillStyle = 'rgba(255, 255, 0, 0.5)';
            ctx.fillRect(screenX, screenY + screenH + 2, screenW * progress, 4);
        }
        
        // Selection and health
        this.renderSelection(ctx, camera);
        this.renderHealthBar(ctx, camera);
        
        // Attack range indicator when selected
        if (this.isSelected && this.isRanged) {
            ctx.strokeStyle = 'rgba(255, 100, 100, 0.3)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(
                screenX + screenW/2,
                screenY + screenH/2,
                this.effectiveRange * camera.zoom,
                0, Math.PI * 2
            );
            ctx.stroke();
        }
    }
    
    renderUnit(ctx, x, y, w, h, color) {
        const centerX = x + w/2;
        const centerY = y + h/2;
        const radius = w/2 - 2;

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(centerX + 2, centerY + h * 0.35, radius * 0.8, radius * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Body gradient
        const bodyGradient = ctx.createRadialGradient(
            centerX - radius * 0.3, centerY - radius * 0.3, 0,
            centerX, centerY, radius
        );
        bodyGradient.addColorStop(0, this.lightenColor(color, 40));
        bodyGradient.addColorStop(0.7, color);
        bodyGradient.addColorStop(1, this.darkenColor(color, 40));

        ctx.fillStyle = bodyGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();

        // Outer ring (border)
        ctx.strokeStyle = this.darkenColor(color, 60);
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner highlight
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(centerX - radius * 0.2, centerY - radius * 0.2, radius * 0.6, Math.PI * 0.8, Math.PI * 1.8);
        ctx.stroke();

        // Category indicator with gradient
        let categoryColor;
        switch (this.category) {
            case 'infantry':
                categoryColor = '#e0e0e0';
                break;
            case 'ranged':
                categoryColor = '#ffcc44';
                break;
            case 'cavalry':
                categoryColor = '#44ccff';
                break;
            case 'siege':
                categoryColor = '#cc66ff';
                break;
            default:
                categoryColor = '#888888';
        }

        const innerGradient = ctx.createRadialGradient(
            centerX - w * 0.05, centerY - w * 0.05, 0,
            centerX, centerY, w/4
        );
        innerGradient.addColorStop(0, this.lightenColor(categoryColor, 30));
        innerGradient.addColorStop(1, categoryColor);

        ctx.fillStyle = innerGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, w/4, 0, Math.PI * 2);
        ctx.fill();

        // Icon with shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.font = `bold ${w * 0.45}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.icon, centerX + 1, centerY + 1);

        ctx.fillStyle = '#fff';
        ctx.fillText(this.icon, centerX, centerY);

        // Direction indicator (arrow)
        const arrowLength = w * 0.35;
        const arrowX = centerX + Math.cos(this.facingDirection) * arrowLength;
        const arrowY = centerY + Math.sin(this.facingDirection) * arrowLength;

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(arrowX, arrowY);
        ctx.stroke();

        // Arrow head
        const headAngle = 0.5;
        const headLength = 5;
        ctx.beginPath();
        ctx.moveTo(arrowX, arrowY);
        ctx.lineTo(
            arrowX - Math.cos(this.facingDirection - headAngle) * headLength,
            arrowY - Math.sin(this.facingDirection - headAngle) * headLength
        );
        ctx.moveTo(arrowX, arrowY);
        ctx.lineTo(
            arrowX - Math.cos(this.facingDirection + headAngle) * headLength,
            arrowY - Math.sin(this.facingDirection + headAngle) * headLength
        );
        ctx.stroke();
        ctx.lineCap = 'butt';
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

// Factory function
function createUnit(unitType, x, y, owner) {
    return new Unit(x, y, unitType, owner);
}
