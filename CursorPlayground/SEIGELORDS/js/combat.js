// ============================================
// SIEGE LORDS - Combat System
// ============================================

class CombatManager {
    constructor(game) {
        this.game = game;
    }
    
    // Calculate damage between attacker and defender
    calculateDamage(attacker, defender) {
        let damage = attacker.damage;
        
        // Apply bonuses
        if (attacker.getDamageAgainst) {
            damage = attacker.getDamageAgainst(defender);
        }
        
        // Apply armor reduction
        let armor = defender.armor || 0;
        if (defender.effectiveArmor !== undefined) {
            armor = defender.effectiveArmor;
        }
        
        // Armor piercing
        const piercing = attacker.armorPiercing || 0;
        armor = Math.max(0, armor - piercing);
        
        // Final damage
        damage = Math.max(1, damage - armor);
        
        return damage;
    }
    
    // Process an attack
    processAttack(attacker, defender) {
        if (!attacker.isAlive || !defender.isAlive) return null;
        
        const damage = this.calculateDamage(attacker, defender);
        const actualDamage = defender.takeDamage(damage, attacker);
        
        return {
            attacker,
            defender,
            damage: actualDamage,
            killed: !defender.isAlive
        };
    }
    
    // Check if an entity can attack another
    canAttack(attacker, defender) {
        // Can't attack yourself
        if (attacker === defender) return false;
        
        // Can't attack allies
        if (attacker.owner === defender.owner) return false;
        
        // Check if attacker is alive
        if (!attacker.isAlive) return false;
        
        // Check if defender is alive
        if (!defender.isAlive) return false;
        
        // Check unit restrictions
        if (attacker.onlyAttacksBuildings && defender.type !== 'building') {
            return false;
        }
        
        return true;
    }
    
    // Check if defender is in range of attacker
    isInRange(attacker, defender) {
        const dist = Utils.entityDistance(attacker, defender);
        const range = attacker.effectiveRange !== undefined ? 
            attacker.effectiveRange : 
            (attacker.range || GAME_CONFIG.TILE_SIZE);
        
        return dist <= range;
    }
    
    // Find best target for an attacker
    findBestTarget(attacker, potentialTargets) {
        if (potentialTargets.length === 0) return null;
        
        // Filter valid targets
        const validTargets = potentialTargets.filter(t => this.canAttack(attacker, t));
        if (validTargets.length === 0) return null;
        
        // Score targets
        const scoredTargets = validTargets.map(target => {
            let score = 0;
            
            // Distance (closer = better)
            const dist = Utils.entityDistance(attacker, target);
            score -= dist * 0.1;
            
            // Health (lower = better for finishing off)
            const healthPercent = target.health / target.maxHealth;
            score += (1 - healthPercent) * 50;
            
            // Priority targets
            if (target.buildingType === 'keep') {
                score += 100; // High priority
            }
            
            // Bonus damage targets
            if (attacker.bonusVs && target.category) {
                const bonus = attacker.bonusVs[target.category];
                if (bonus) {
                    score += bonus * 20;
                }
            }
            
            // Buildings for siege units
            if (attacker.siegeDamageBonus > 1 && target.type === 'building') {
                score += 50;
            }
            
            return { target, score };
        });
        
        // Sort by score descending
        scoredTargets.sort((a, b) => b.score - a.score);
        
        return scoredTargets[0]?.target || null;
    }
    
    // Process area damage
    processAreaDamage(centerX, centerY, radius, damage, owner) {
        const entities = this.game.getEntitiesInRadius(centerX, centerY, radius);
        const results = [];
        
        for (const entity of entities) {
            if (entity.owner !== owner && entity.isAlive) {
                // Damage falls off with distance
                const dist = Utils.distance(centerX, centerY, entity.centerX, entity.centerY);
                const falloff = 1 - (dist / radius) * 0.5;
                const actualDamage = Math.floor(damage * falloff);
                
                if (actualDamage > 0) {
                    entity.takeDamage(actualDamage);
                    results.push({
                        entity,
                        damage: actualDamage,
                        killed: !entity.isAlive
                    });
                }
            }
        }
        
        return results;
    }
    
    // Check if a projectile hits a shield bearer
    checkProjectileBlock(projectile, path) {
        // Find shield bearers along the projectile path
        for (const unit of this.game.units) {
            if (unit.owner === projectile.owner) continue;
            if (!unit.blocksProjectiles) continue;
            if (!unit.isAlive) continue;
            
            // Check if unit is along the path
            const dist = this.pointToLineDistance(
                unit.centerX, unit.centerY,
                projectile.x, projectile.y,
                projectile.targetX, projectile.targetY
            );
            
            if (dist < unit.width) {
                return unit;
            }
        }
        
        return null;
    }
    
    // Calculate distance from point to line
    pointToLineDistance(px, py, x1, y1, x2, y2) {
        const A = px - x1;
        const B = py - y1;
        const C = x2 - x1;
        const D = y2 - y1;
        
        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        let param = -1;
        
        if (lenSq !== 0) {
            param = dot / lenSq;
        }
        
        let xx, yy;
        
        if (param < 0) {
            xx = x1;
            yy = y1;
        } else if (param > 1) {
            xx = x2;
            yy = y2;
        } else {
            xx = x1 + param * C;
            yy = y1 + param * D;
        }
        
        const dx = px - xx;
        const dy = py - yy;
        
        return Math.sqrt(dx * dx + dy * dy);
    }
}
