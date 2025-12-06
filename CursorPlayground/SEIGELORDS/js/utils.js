// ============================================
// SIEGE LORDS - Utility Functions
// ============================================

const Utils = {
    // Generate unique ID
    generateId() {
        return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    },
    
    // Distance between two points
    distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    },
    
    // Distance between two entities
    entityDistance(entity1, entity2) {
        return this.distance(
            entity1.x + entity1.width / 2,
            entity1.y + entity1.height / 2,
            entity2.x + entity2.width / 2,
            entity2.y + entity2.height / 2
        );
    },
    
    // Check if point is inside rectangle
    pointInRect(px, py, rx, ry, rw, rh) {
        return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
    },
    
    // Check if two rectangles overlap
    rectsOverlap(r1x, r1y, r1w, r1h, r2x, r2y, r2w, r2h) {
        return r1x < r2x + r2w &&
               r1x + r1w > r2x &&
               r1y < r2y + r2h &&
               r1y + r1h > r2y;
    },
    
    // Clamp value between min and max
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },
    
    // Linear interpolation
    lerp(start, end, t) {
        return start + (end - start) * t;
    },
    
    // Convert world coordinates to tile coordinates
    worldToTile(worldX, worldY, tileSize = GAME_CONFIG.TILE_SIZE) {
        return {
            x: Math.floor(worldX / tileSize),
            y: Math.floor(worldY / tileSize)
        };
    },
    
    // Convert tile coordinates to world coordinates
    tileToWorld(tileX, tileY, tileSize = GAME_CONFIG.TILE_SIZE) {
        return {
            x: tileX * tileSize,
            y: tileY * tileSize
        };
    },
    
    // Get tile center in world coordinates
    tileCenterWorld(tileX, tileY, tileSize = GAME_CONFIG.TILE_SIZE) {
        return {
            x: tileX * tileSize + tileSize / 2,
            y: tileY * tileSize + tileSize / 2
        };
    },
    
    // Snap world position to tile grid
    snapToGrid(worldX, worldY, tileSize = GAME_CONFIG.TILE_SIZE) {
        return {
            x: Math.floor(worldX / tileSize) * tileSize,
            y: Math.floor(worldY / tileSize) * tileSize
        };
    },
    
    // Get angle between two points (in radians)
    angle(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    },
    
    // Normalize angle to 0-2PI range
    normalizeAngle(angle) {
        while (angle < 0) angle += Math.PI * 2;
        while (angle >= Math.PI * 2) angle -= Math.PI * 2;
        return angle;
    },
    
    // Get direction vector from angle
    directionFromAngle(angle) {
        return {
            x: Math.cos(angle),
            y: Math.sin(angle)
        };
    },
    
    // Random integer between min and max (inclusive)
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },
    
    // Random float between min and max
    randomFloat(min, max) {
        return Math.random() * (max - min) + min;
    },
    
    // Pick random element from array
    randomElement(array) {
        return array[Math.floor(Math.random() * array.length)];
    },
    
    // Shuffle array (Fisher-Yates)
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    },
    
    // Deep clone object
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },
    
    // Format number with commas
    formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },
    
    // Format time in MM:SS
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },
    
    // Check if can afford cost
    canAfford(resources, cost) {
        return (resources.wood >= (cost.wood || 0)) &&
               (resources.stone >= (cost.stone || 0)) &&
               (resources.metal >= (cost.metal || 0));
    },
    
    // Subtract cost from resources
    subtractCost(resources, cost) {
        resources.wood -= cost.wood || 0;
        resources.stone -= cost.stone || 0;
        resources.metal -= cost.metal || 0;
    },
    
    // Get health bar color based on percentage
    getHealthColor(current, max) {
        const percent = current / max;
        if (percent > 0.6) return COLORS.HEALTH_HIGH;
        if (percent > 0.3) return COLORS.HEALTH_MED;
        return COLORS.HEALTH_LOW;
    },
    
    // Simple A* pathfinding
    findPath(startX, startY, endX, endY, isWalkable) {
        const openSet = [];
        const closedSet = new Set();
        const cameFrom = new Map();
        
        const gScore = new Map();
        const fScore = new Map();
        
        const startKey = `${startX},${startY}`;
        const endKey = `${endX},${endY}`;
        
        gScore.set(startKey, 0);
        fScore.set(startKey, this.distance(startX, startY, endX, endY));
        openSet.push({ x: startX, y: startY, f: fScore.get(startKey) });
        
        const neighbors = [
            { dx: 0, dy: -1 }, { dx: 0, dy: 1 },
            { dx: -1, dy: 0 }, { dx: 1, dy: 0 },
            { dx: -1, dy: -1 }, { dx: 1, dy: -1 },
            { dx: -1, dy: 1 }, { dx: 1, dy: 1 }
        ];
        
        let iterations = 0;
        const maxIterations = 1000;
        
        while (openSet.length > 0 && iterations < maxIterations) {
            iterations++;
            
            // Get node with lowest fScore
            openSet.sort((a, b) => a.f - b.f);
            const current = openSet.shift();
            const currentKey = `${current.x},${current.y}`;
            
            if (current.x === endX && current.y === endY) {
                // Reconstruct path
                const path = [];
                let key = endKey;
                while (cameFrom.has(key)) {
                    const [x, y] = key.split(',').map(Number);
                    path.unshift({ x, y });
                    key = cameFrom.get(key);
                }
                return path;
            }
            
            closedSet.add(currentKey);
            
            for (const neighbor of neighbors) {
                const nx = current.x + neighbor.dx;
                const ny = current.y + neighbor.dy;
                const neighborKey = `${nx},${ny}`;
                
                if (closedSet.has(neighborKey)) continue;
                if (!isWalkable(nx, ny)) continue;
                
                // Diagonal movement costs more
                const moveCost = (neighbor.dx !== 0 && neighbor.dy !== 0) ? 1.414 : 1;
                const tentativeG = gScore.get(currentKey) + moveCost;
                
                if (!gScore.has(neighborKey) || tentativeG < gScore.get(neighborKey)) {
                    cameFrom.set(neighborKey, currentKey);
                    gScore.set(neighborKey, tentativeG);
                    const f = tentativeG + this.distance(nx, ny, endX, endY);
                    fScore.set(neighborKey, f);
                    
                    if (!openSet.find(n => n.x === nx && n.y === ny)) {
                        openSet.push({ x: nx, y: ny, f });
                    }
                }
            }
        }
        
        // No path found - return direct line
        return [{ x: endX, y: endY }];
    },
    
    // Bresenham's line algorithm for wall drawing
    getLinePoints(x0, y0, x1, y1) {
        const points = [];
        const dx = Math.abs(x1 - x0);
        const dy = Math.abs(y1 - y0);
        const sx = x0 < x1 ? 1 : -1;
        const sy = y0 < y1 ? 1 : -1;
        let err = dx - dy;
        
        while (true) {
            points.push({ x: x0, y: y0 });
            
            if (x0 === x1 && y0 === y1) break;
            
            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                x0 += sx;
            }
            if (e2 < dx) {
                err += dx;
                y0 += sy;
            }
        }
        
        return points;
    },
    
    // Show game message
    showMessage(text, type = 'info') {
        const messageArea = document.getElementById('message-area');
        if (!messageArea) return;
        
        const message = document.createElement('div');
        message.className = `game-message ${type}`;
        message.textContent = text;
        
        messageArea.appendChild(message);
        
        // Remove after animation
        setTimeout(() => {
            message.remove();
        }, 3000);
    },
    
    // Debounce function
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Throttle function
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
};
