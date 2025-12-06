// ============================================
// SIEGE LORDS - Base Entity Classes
// ============================================

// Base class for all game entities (buildings, units, resources)
class Entity {
    constructor(x, y, owner = null) {
        this.id = Utils.generateId();
        this.x = x;
        this.y = y;
        this.width = GAME_CONFIG.TILE_SIZE;
        this.height = GAME_CONFIG.TILE_SIZE;
        this.owner = owner; // Player who owns this entity
        this.health = 100;
        this.maxHealth = 100;
        this.isAlive = true;
        this.isSelected = false;
        this.type = 'entity';
    }
    
    // Get center position
    get centerX() {
        return this.x + this.width / 2;
    }
    
    get centerY() {
        return this.y + this.height / 2;
    }
    
    // Get tile position
    get tileX() {
        return Math.floor(this.x / GAME_CONFIG.TILE_SIZE);
    }
    
    get tileY() {
        return Math.floor(this.y / GAME_CONFIG.TILE_SIZE);
    }
    
    // Get bounding box
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
    
    // Check if point is inside entity
    containsPoint(px, py) {
        return Utils.pointInRect(px, py, this.x, this.y, this.width, this.height);
    }
    
    // Check collision with another entity
    collidesWith(other) {
        return Utils.rectsOverlap(
            this.x, this.y, this.width, this.height,
            other.x, other.y, other.width, other.height
        );
    }
    
    // Take damage
    takeDamage(amount, attacker = null) {
        if (!this.isAlive) return;
        
        // Apply armor reduction if entity has armor
        if (this.armor) {
            // Armor piercing from attacker
            const piercing = attacker?.armorPiercing || 0;
            const effectiveArmor = Math.max(0, this.armor - piercing);
            amount = Math.max(1, amount - effectiveArmor);
        }
        
        this.health -= amount;
        
        if (this.health <= 0) {
            this.health = 0;
            this.die();
        }
        
        return amount;
    }
    
    // Heal
    heal(amount) {
        if (!this.isAlive) return;
        this.health = Math.min(this.maxHealth, this.health + amount);
    }
    
    // Die
    die() {
        this.isAlive = false;
        this.onDeath();
    }
    
    // Override in subclasses
    onDeath() {
        // Emit death event
    }
    
    // Update (called every frame)
    update(deltaTime, game) {
        // Override in subclasses
    }
    
    // Render (called every frame)
    render(ctx, camera) {
        // Override in subclasses
    }
    
    // Render health bar
    renderHealthBar(ctx, camera) {
        if (!this.isAlive || this.health >= this.maxHealth) return;
        
        const screenX = (this.x - camera.x) * camera.zoom;
        const screenY = (this.y - camera.y) * camera.zoom;
        const barWidth = this.width * camera.zoom;
        const barHeight = 4 * camera.zoom;
        const barY = screenY - 8 * camera.zoom;
        
        // Background
        ctx.fillStyle = '#333';
        ctx.fillRect(screenX, barY, barWidth, barHeight);
        
        // Health fill
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = Utils.getHealthColor(this.health, this.maxHealth);
        ctx.fillRect(screenX, barY, barWidth * healthPercent, barHeight);
        
        // Border
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.strokeRect(screenX, barY, barWidth, barHeight);
    }
    
    // Render selection indicator
    renderSelection(ctx, camera) {
        if (!this.isSelected) return;
        
        const screenX = (this.x - camera.x) * camera.zoom;
        const screenY = (this.y - camera.y) * camera.zoom;
        const screenW = this.width * camera.zoom;
        const screenH = this.height * camera.zoom;
        
        ctx.strokeStyle = COLORS.SELECTION;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 3]);
        ctx.strokeRect(screenX - 2, screenY - 2, screenW + 4, screenH + 4);
        ctx.setLineDash([]);
    }
}

// Resource node (trees, rocks, ore)
class ResourceNode extends Entity {
    constructor(x, y, resourceType, amount = 100) {
        super(x, y, null);
        this.type = 'resource';
        this.resourceType = resourceType;
        this.amount = amount;
        this.maxAmount = amount;
        this.health = amount;
        this.maxHealth = amount;
        
        // Set appearance based on type
        switch (resourceType) {
            case RESOURCE_TYPE.WOOD:
                this.icon = '🌲';
                this.color = '#2d5a27';
                break;
            case RESOURCE_TYPE.STONE:
                this.icon = '🪨';
                this.color = '#6b6b6b';
                break;
            case RESOURCE_TYPE.METAL:
                this.icon = '⛰️';
                this.color = '#4a4a6a';
                break;
        }
    }
    
    // Harvest resources from this node
    harvest(harvestAmount) {
        const harvested = Math.min(this.amount, harvestAmount);
        this.amount -= harvested;
        this.health = this.amount;
        
        if (this.amount <= 0) {
            this.die();
        }
        
        return harvested;
    }
    
    render(ctx, camera) {
        if (!this.isAlive) return;
        
        const screenX = (this.x - camera.x) * camera.zoom;
        const screenY = (this.y - camera.y) * camera.zoom;
        const size = this.width * camera.zoom;
        
        // Draw base
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(screenX + size/2, screenY + size/2, size/2 - 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw icon
        ctx.font = `${size * 0.6}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.icon, screenX + size/2, screenY + size/2);
        
        // Draw amount indicator (fading as depleted)
        const opacity = this.amount / this.maxAmount;
        if (opacity < 1) {
            ctx.fillStyle = `rgba(255, 0, 0, ${1 - opacity})`;
            ctx.beginPath();
            ctx.arc(screenX + size/2, screenY + size/2, size/2 - 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// Projectile (arrows, rocks, etc)
class Projectile extends Entity {
    constructor(x, y, targetX, targetY, damage, owner, config = {}) {
        super(x, y, owner);
        this.type = 'projectile';
        this.width = 8;
        this.height = 8;
        this.targetX = targetX;
        this.targetY = targetY;
        this.damage = damage;
        this.speed = config.speed || 8;
        this.causesFire = config.causesFire || false;
        this.areaDamage = config.areaDamage || false;
        this.areaRadius = config.areaRadius || 0;
        this.icon = config.icon || '•';
        
        // Calculate velocity
        const angle = Utils.angle(x, y, targetX, targetY);
        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;
        this.rotation = angle;
    }
    
    update(deltaTime, game) {
        if (!this.isAlive) return;
        
        // Move towards target
        this.x += this.vx;
        this.y += this.vy;
        
        // Check if reached target (or close enough)
        const dist = Utils.distance(this.x, this.y, this.targetX, this.targetY);
        if (dist < 10) {
            this.impact(game);
        }
        
        // Check if out of bounds
        if (this.x < 0 || this.x > GAME_CONFIG.MAP_WIDTH ||
            this.y < 0 || this.y > GAME_CONFIG.MAP_HEIGHT) {
            this.die();
        }
    }
    
    impact(game) {
        // Deal damage to entities at target
        if (this.areaDamage) {
            // Area damage
            game.getEntitiesInRadius(this.targetX, this.targetY, this.areaRadius * GAME_CONFIG.TILE_SIZE)
                .filter(e => e.owner !== this.owner && e.isAlive)
                .forEach(e => e.takeDamage(this.damage, this));
        } else {
            // Single target - find closest enemy
            const target = game.getClosestEnemy(this.targetX, this.targetY, this.owner, GAME_CONFIG.TILE_SIZE);
            if (target) {
                target.takeDamage(this.damage, this);
                
                // Fire effect
                if (this.causesFire && target.flammable) {
                    target.setOnFire();
                }
            }
        }
        
        this.die();
    }
    
    render(ctx, camera) {
        if (!this.isAlive) return;
        
        const screenX = (this.x - camera.x) * camera.zoom;
        const screenY = (this.y - camera.y) * camera.zoom;
        
        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.rotate(this.rotation);
        
        // Draw projectile
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        ctx.ellipse(0, 0, 6 * camera.zoom, 2 * camera.zoom, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}
