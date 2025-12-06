// ============================================
// SIEGE LORDS - Resource & Player Management
// ============================================

class Player {
    constructor(id, name, color, isHuman = true) {
        this.id = id;
        this.name = name;
        this.color = color;
        this.isHuman = isHuman;
        this.isAlive = true;
        
        // Resources
        this.resources = {
            wood: GAME_CONFIG.START_WOOD,
            stone: GAME_CONFIG.START_STONE,
            metal: GAME_CONFIG.START_METAL
        };
        
        // Stats
        this.stats = {
            unitsCreated: 0,
            unitsLost: 0,
            unitsKilled: 0,
            buildingsBuilt: 0,
            buildingsLost: 0,
            buildingsDestroyed: 0,
            resourcesGathered: {
                wood: 0,
                stone: 0,
                metal: 0
            }
        };
        
        // References
        this.keep = null;
        this.buildings = [];
        this.units = [];
    }
    
    // Check if player can afford something
    canAfford(cost) {
        return Utils.canAfford(this.resources, cost);
    }
    
    // Spend resources
    spend(cost) {
        if (!this.canAfford(cost)) return false;
        Utils.subtractCost(this.resources, cost);
        return true;
    }
    
    // Add resources
    addResources(type, amount) {
        this.resources[type] += amount;
        this.stats.resourcesGathered[type] += amount;
    }
    
    // Get total military power (simplified)
    getMilitaryPower() {
        let power = 0;
        for (const unit of this.units) {
            if (unit.isAlive) {
                power += unit.maxHealth + unit.damage * 5;
            }
        }
        return power;
    }
    
    // Get economy score
    getEconomyScore() {
        return this.resources.wood + 
               this.resources.stone * 1.5 + 
               this.resources.metal * 2.5;
    }
    
    // Check if player is defeated
    checkDefeat() {
        if (!this.keep || !this.keep.isAlive) {
            this.isAlive = false;
            return true;
        }
        return false;
    }
    
    // Update player (called each frame)
    update(game) {
        // Update building and unit references
        this.buildings = game.buildings.filter(b => b.owner === this.id && b.isAlive);
        this.units = game.units.filter(u => u.owner === this.id && u.isAlive);
        
        // Find keep
        this.keep = this.buildings.find(b => b.buildingType === 'keep');
        
        // Check defeat
        this.checkDefeat();
    }
}

// Resource gathering system
class ResourceManager {
    constructor(game) {
        this.game = game;
    }
    
    // Check if a resource building can gather
    canBuildingGather(building) {
        if (!building.gatherResource || building.gatherRate <= 0) return false;
        
        const requiredTerrain = building.definition.requiredTerrain;
        const range = building.definition.range || 3;
        
        // Check surrounding tiles for required terrain
        for (let dx = -range; dx <= range; dx++) {
            for (let dy = -range; dy <= range; dy++) {
                const tileX = building.tileX + dx;
                const tileY = building.tileY + dy;
                
                if (this.game.getTerrain(tileX, tileY) === requiredTerrain) {
                    // Check if there's a resource node
                    const node = this.game.getResourceNodeAt(tileX, tileY);
                    if (node && node.isAlive) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    // Get the efficiency of a resource building (0-1)
    getBuildingEfficiency(building) {
        if (!building.gatherResource) return 0;
        
        const requiredTerrain = building.definition.requiredTerrain;
        const range = building.definition.range || 3;
        
        let totalResources = 0;
        let maxResources = 0;
        
        for (let dx = -range; dx <= range; dx++) {
            for (let dy = -range; dy <= range; dy++) {
                const tileX = building.tileX + dx;
                const tileY = building.tileY + dy;
                
                if (this.game.getTerrain(tileX, tileY) === requiredTerrain) {
                    maxResources += 100;
                    
                    const node = this.game.getResourceNodeAt(tileX, tileY);
                    if (node && node.isAlive) {
                        totalResources += node.amount;
                    }
                }
            }
        }
        
        return maxResources > 0 ? totalResources / maxResources : 0;
    }
    
    // Process resource gathering for a building
    processGathering(building, deltaTime) {
        if (!building.gatherResource || building.gatherRate <= 0) return 0;
        if (!this.canBuildingGather(building)) return 0;
        
        const player = this.game.getPlayer(building.owner);
        if (!player) return 0;
        
        // Calculate gather rate based on efficiency
        const efficiency = this.getBuildingEfficiency(building);
        const actualRate = building.gatherRate * efficiency;
        
        // Gather resources
        const gathered = actualRate * deltaTime;
        player.addResources(building.gatherResource, gathered);
        
        // Deplete resource nodes
        const range = building.definition.range || 3;
        const requiredTerrain = building.definition.requiredTerrain;
        
        for (let dx = -range; dx <= range; dx++) {
            for (let dy = -range; dy <= range; dy++) {
                const tileX = building.tileX + dx;
                const tileY = building.tileY + dy;
                
                if (this.game.getTerrain(tileX, tileY) === requiredTerrain) {
                    const node = this.game.getResourceNodeAt(tileX, tileY);
                    if (node && node.isAlive) {
                        // Deplete proportionally
                        node.harvest(gathered * 0.1);
                        break;
                    }
                }
            }
        }
        
        return gathered;
    }
}
