// ============================================
// SIEGE LORDS - Isometric 3D Rendering System
// ============================================

class Renderer {
    constructor(game) {
        this.game = game;
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.minimapCanvas = document.getElementById('minimap');
        this.minimapCtx = this.minimapCanvas.getContext('2d');

        // Camera
        this.camera = {
            x: 0,
            y: 0,
            zoom: 1,
            targetX: 0,
            targetY: 0
        };

        // Selection box
        this.selectionBox = null;

        // Build preview
        this.buildPreview = null;

        // Animation time for visual effects
        this.animTime = 0;

        // Resize handling
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.minimapCanvas.width = 150;
        this.minimapCanvas.height = 150;
    }

    // Convert screen coordinates to world coordinates
    screenToWorld(screenX, screenY) {
        return {
            x: screenX / this.camera.zoom + this.camera.x,
            y: screenY / this.camera.zoom + this.camera.y
        };
    }

    // Convert world coordinates to screen coordinates
    worldToScreen(worldX, worldY) {
        return {
            x: (worldX - this.camera.x) * this.camera.zoom,
            y: (worldY - this.camera.y) * this.camera.zoom
        };
    }

    // Center camera on position
    centerOn(x, y) {
        this.camera.targetX = x - this.canvas.width / 2 / this.camera.zoom;
        this.camera.targetY = y - this.canvas.height / 2 / this.camera.zoom;
    }

    // Update camera (smooth movement)
    updateCamera() {
        const lerp = 0.1;
        this.camera.x = Utils.lerp(this.camera.x, this.camera.targetX, lerp);
        this.camera.y = Utils.lerp(this.camera.y, this.camera.targetY, lerp);

        // Clamp camera to map bounds
        this.camera.x = Utils.clamp(this.camera.x, 0, GAME_CONFIG.MAP_WIDTH - this.canvas.width / this.camera.zoom);
        this.camera.y = Utils.clamp(this.camera.y, 0, GAME_CONFIG.MAP_HEIGHT - this.canvas.height / this.camera.zoom);
        this.camera.targetX = Utils.clamp(this.camera.targetX, 0, GAME_CONFIG.MAP_WIDTH - this.canvas.width / this.camera.zoom);
        this.camera.targetY = Utils.clamp(this.camera.targetY, 0, GAME_CONFIG.MAP_HEIGHT - this.canvas.height / this.camera.zoom);
    }

    // Move camera
    moveCamera(dx, dy) {
        this.camera.targetX += dx / this.camera.zoom;
        this.camera.targetY += dy / this.camera.zoom;
    }

    // Zoom camera
    zoomCamera(delta, centerX, centerY) {
        const oldZoom = this.camera.zoom;
        this.camera.zoom = Utils.clamp(
            this.camera.zoom + delta * GAME_CONFIG.ZOOM_SPEED,
            GAME_CONFIG.ZOOM_MIN,
            GAME_CONFIG.ZOOM_MAX
        );

        // Zoom towards mouse position
        const zoomRatio = this.camera.zoom / oldZoom;
        this.camera.x += (centerX / oldZoom) * (1 - 1/zoomRatio);
        this.camera.y += (centerY / oldZoom) * (1 - 1/zoomRatio);
        this.camera.targetX = this.camera.x;
        this.camera.targetY = this.camera.y;
    }

    // Main render function
    render() {
        // Update animation time
        this.animTime += 0.016;

        // Clear canvas with sky gradient
        const skyGradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        skyGradient.addColorStop(0, '#87CEEB');
        skyGradient.addColorStop(0.3, '#98D8E8');
        skyGradient.addColorStop(1, '#E0F4FF');
        this.ctx.fillStyle = skyGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Update camera
        this.updateCamera();

        // Calculate visible area
        const visibleX = this.camera.x;
        const visibleY = this.camera.y;
        const visibleW = this.canvas.width / this.camera.zoom;
        const visibleH = this.canvas.height / this.camera.zoom;

        // Render terrain with 3D depth
        this.renderTerrain3D(visibleX, visibleY, visibleW, visibleH);

        // Collect all entities for depth sorting
        const entities = [];

        // Add resource nodes
        for (const node of this.game.resourceNodes) {
            if (this.isVisible(node, visibleX, visibleY, visibleW, visibleH)) {
                entities.push({ entity: node, y: node.y + node.height, type: 'node' });
            }
        }

        // Add buildings
        for (const building of this.game.buildings) {
            if (this.isVisible(building, visibleX, visibleY, visibleW, visibleH)) {
                entities.push({ entity: building, y: building.y + building.height, type: 'building' });
            }
        }

        // Add units
        for (const unit of this.game.units) {
            if (this.isVisible(unit, visibleX, visibleY, visibleW, visibleH)) {
                entities.push({ entity: unit, y: unit.y + unit.height, type: 'unit' });
            }
        }

        // Sort by Y position for proper depth (painter's algorithm)
        entities.sort((a, b) => a.y - b.y);

        // Render entities in order
        for (const item of entities) {
            if (item.type === 'unit') {
                this.renderUnit3D(item.entity);
            } else if (item.type === 'building') {
                this.renderBuilding3D(item.entity);
            } else {
                item.entity.render(this.ctx, this.camera);
            }
        }

        // Render projectiles on top
        for (const proj of this.game.projectiles) {
            if (this.isVisible(proj, visibleX, visibleY, visibleW, visibleH)) {
                this.renderProjectile3D(proj);
            }
        }

        // Render selection box
        if (this.selectionBox) {
            this.renderSelectionBox();
        }

        // Render build preview
        if (this.buildPreview) {
            this.renderBuildPreview3D();
        }

        // Render minimap
        this.renderMinimap();
    }

    isVisible(entity, vx, vy, vw, vh) {
        return entity.x + entity.width > vx &&
               entity.x < vx + vw &&
               entity.y + entity.height > vy &&
               entity.y < vy + vh;
    }

    // 3D Terrain rendering
    renderTerrain3D(vx, vy, vw, vh) {
        const tileSize = GAME_CONFIG.TILE_SIZE;
        const startTileX = Math.floor(vx / tileSize);
        const startTileY = Math.floor(vy / tileSize);
        const endTileX = Math.ceil((vx + vw) / tileSize);
        const endTileY = Math.ceil((vy + vh) / tileSize);

        for (let ty = startTileY; ty <= endTileY; ty++) {
            for (let tx = startTileX; tx <= endTileX; tx++) {
                const terrain = this.game.getTerrain(tx, ty);
                const screenX = (tx * tileSize - this.camera.x) * this.camera.zoom;
                const screenY = (ty * tileSize - this.camera.y) * this.camera.zoom;
                const screenSize = tileSize * this.camera.zoom;

                this.renderTile3D(tx, ty, screenX, screenY, screenSize, terrain);
            }
        }
    }

    renderTile3D(tx, ty, screenX, screenY, size, terrain) {
        const ctx = this.ctx;

        // Pseudo-random for consistent decoration
        const seed = tx * 1000 + ty;
        const rand = (n) => {
            const x = Math.sin(seed + n) * 10000;
            return x - Math.floor(x);
        };

        // Base colors for each terrain type
        const terrainConfigs = {
            [TERRAIN.GRASS]: {
                base: '#5a8f4a',
                light: '#6aaf5a',
                dark: '#4a7f3a',
                accent: '#7ac06a'
            },
            [TERRAIN.FOREST]: {
                base: '#3a6a30',
                light: '#4a7a40',
                dark: '#2a5a20',
                accent: '#5a8a50'
            },
            [TERRAIN.ROCK]: {
                base: '#8a8a8a',
                light: '#aaaaaa',
                dark: '#6a6a6a',
                accent: '#9a9a9a'
            },
            [TERRAIN.METAL]: {
                base: '#6a6a8a',
                light: '#8a8aaa',
                dark: '#5a5a7a',
                accent: '#7a7a9a'
            },
            [TERRAIN.WATER]: {
                base: '#4a7aaa',
                light: '#6a9aca',
                dark: '#3a6a9a',
                accent: '#5a8aba'
            }
        };

        const config = terrainConfigs[terrain] || terrainConfigs[TERRAIN.GRASS];

        // Draw base tile with slight 3D effect
        const gradient = ctx.createLinearGradient(screenX, screenY, screenX + size, screenY + size);
        gradient.addColorStop(0, config.light);
        gradient.addColorStop(0.4, config.base);
        gradient.addColorStop(1, config.dark);

        ctx.fillStyle = gradient;
        ctx.fillRect(screenX, screenY, size + 1, size + 1);

        // Add tile border for depth
        ctx.strokeStyle = config.dark;
        ctx.lineWidth = 0.5;
        ctx.strokeRect(screenX, screenY, size, size);

        // Terrain-specific 3D details
        if (terrain === TERRAIN.GRASS) {
            // Draw 3D grass tufts
            for (let i = 0; i < 4; i++) {
                const gx = screenX + rand(i) * size * 0.8 + size * 0.1;
                const gy = screenY + rand(i + 10) * size * 0.8 + size * 0.1;
                this.drawGrassTuft(gx, gy, size * 0.15);
            }
        } else if (terrain === TERRAIN.FOREST) {
            // Draw 3D tree
            const treeX = screenX + size / 2;
            const treeY = screenY + size * 0.7;
            this.drawTree3D(treeX, treeY, size * 0.8);
        } else if (terrain === TERRAIN.ROCK) {
            // Draw 3D rocks
            for (let i = 0; i < 2; i++) {
                const rx = screenX + rand(i) * size * 0.5 + size * 0.25;
                const ry = screenY + rand(i + 5) * size * 0.5 + size * 0.25;
                this.drawRock3D(rx, ry, size * (0.15 + rand(i + 10) * 0.1));
            }
        } else if (terrain === TERRAIN.METAL) {
            // Draw ore deposits
            this.drawOreDeposit(screenX + size/2, screenY + size/2, size * 0.3);
        } else if (terrain === TERRAIN.WATER) {
            // Animated water
            this.drawWater3D(screenX, screenY, size);
        }
    }

    drawGrassTuft(x, y, size) {
        const ctx = this.ctx;
        ctx.strokeStyle = '#3a7a30';
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';

        // Multiple grass blades
        for (let i = -1; i <= 1; i++) {
            const sway = Math.sin(this.animTime * 2 + x * 0.1) * 2;
            ctx.beginPath();
            ctx.moveTo(x + i * 2, y);
            ctx.quadraticCurveTo(
                x + i * 2 + sway,
                y - size * 0.5,
                x + i * 3 + sway,
                y - size
            );
            ctx.stroke();
        }
        ctx.lineCap = 'butt';
    }

    drawTree3D(x, y, size) {
        const ctx = this.ctx;

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(x + 3, y + 2, size * 0.25, size * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();

        // Trunk
        ctx.fillStyle = '#5a4030';
        ctx.fillRect(x - size * 0.05, y - size * 0.3, size * 0.1, size * 0.35);

        // Trunk highlight
        ctx.fillStyle = '#7a6050';
        ctx.fillRect(x - size * 0.05, y - size * 0.3, size * 0.03, size * 0.35);

        // Foliage layers (3D effect with multiple layers)
        const foliageLayers = [
            { y: -size * 0.2, radius: size * 0.25, color: '#2a5020' },
            { y: -size * 0.35, radius: size * 0.22, color: '#3a6a30' },
            { y: -size * 0.5, radius: size * 0.18, color: '#4a8040' }
        ];

        for (const layer of foliageLayers) {
            // Shadow side
            ctx.fillStyle = layer.color;
            ctx.beginPath();
            ctx.arc(x, y + layer.y, layer.radius, 0, Math.PI * 2);
            ctx.fill();

            // Highlight
            ctx.fillStyle = this.lightenColor(layer.color, 20);
            ctx.beginPath();
            ctx.arc(x - layer.radius * 0.2, y + layer.y - layer.radius * 0.2, layer.radius * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawRock3D(x, y, size) {
        const ctx = this.ctx;

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(x + 2, y + size * 0.3, size * 0.8, size * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Main rock body
        ctx.fillStyle = '#7a7a7a';
        ctx.beginPath();
        ctx.moveTo(x - size, y);
        ctx.lineTo(x - size * 0.5, y - size * 0.8);
        ctx.lineTo(x + size * 0.5, y - size * 0.7);
        ctx.lineTo(x + size, y);
        ctx.lineTo(x + size * 0.7, y + size * 0.3);
        ctx.lineTo(x - size * 0.7, y + size * 0.3);
        ctx.closePath();
        ctx.fill();

        // Light face
        ctx.fillStyle = '#9a9a9a';
        ctx.beginPath();
        ctx.moveTo(x - size * 0.5, y - size * 0.8);
        ctx.lineTo(x + size * 0.5, y - size * 0.7);
        ctx.lineTo(x, y - size * 0.2);
        ctx.closePath();
        ctx.fill();

        // Dark face
        ctx.fillStyle = '#5a5a5a';
        ctx.beginPath();
        ctx.moveTo(x + size * 0.5, y - size * 0.7);
        ctx.lineTo(x + size, y);
        ctx.lineTo(x, y - size * 0.2);
        ctx.closePath();
        ctx.fill();
    }

    drawOreDeposit(x, y, size) {
        const ctx = this.ctx;

        // Shimmer effect
        const shimmer = Math.sin(this.animTime * 3 + x * 0.1) * 0.3 + 0.7;

        // Base ore
        ctx.fillStyle = '#5a5a7a';
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();

        // Metallic highlights
        ctx.fillStyle = `rgba(180, 180, 220, ${shimmer})`;
        ctx.beginPath();
        ctx.arc(x - size * 0.3, y - size * 0.3, size * 0.4, 0, Math.PI * 2);
        ctx.fill();

        // Crystal formations
        ctx.fillStyle = '#8a8aaa';
        for (let i = 0; i < 3; i++) {
            const angle = (i / 3) * Math.PI * 2;
            const cx = x + Math.cos(angle) * size * 0.5;
            const cy = y + Math.sin(angle) * size * 0.5;

            ctx.beginPath();
            ctx.moveTo(cx, cy - size * 0.4);
            ctx.lineTo(cx - size * 0.15, cy + size * 0.1);
            ctx.lineTo(cx + size * 0.15, cy + size * 0.1);
            ctx.closePath();
            ctx.fill();
        }
    }

    drawWater3D(x, y, size) {
        const ctx = this.ctx;

        // Animated waves
        const waveOffset = Math.sin(this.animTime * 2) * 2;

        // Draw wave lines
        ctx.strokeStyle = 'rgba(100, 150, 200, 0.4)';
        ctx.lineWidth = 2;

        for (let i = 0; i < 3; i++) {
            const wy = y + size * 0.2 + i * size * 0.25 + waveOffset * (i % 2 ? 1 : -1);
            ctx.beginPath();
            ctx.moveTo(x, wy);
            ctx.quadraticCurveTo(x + size * 0.5, wy - 3, x + size, wy);
            ctx.stroke();
        }

        // Sparkles
        const sparkle = Math.sin(this.animTime * 5 + x * 0.1);
        if (sparkle > 0.7) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.arc(x + size * 0.3, y + size * 0.4, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // 3D Unit rendering
    renderUnit3D(unit) {
        if (!unit.isAlive || unit.isGarrisoned) return;

        const ctx = this.ctx;
        const screen = this.worldToScreen(unit.x, unit.y);
        const x = screen.x;
        const y = screen.y;
        const size = unit.width * this.camera.zoom;

        // Get player color
        const playerColor = unit.owner ?
            COLORS[`PLAYER_${unit.owner}`] || '#888888' :
            '#888888';

        // Draw shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(x + size/2 + 3, y + size + 2, size * 0.4, size * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();

        // Render based on unit category
        if (unit.category === 'cavalry') {
            this.drawCavalryUnit(x, y, size, playerColor, unit);
        } else if (unit.category === 'siege') {
            this.drawSiegeUnit(x, y, size, playerColor, unit);
        } else if (unit.category === 'ranged') {
            this.drawRangedUnit(x, y, size, playerColor, unit);
        } else {
            this.drawInfantryUnit(x, y, size, playerColor, unit);
        }

        // Draw selection indicator
        if (unit.isSelected) {
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(x + size/2, y + size, size * 0.5, size * 0.2, 0, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Draw health bar
        if (unit.health < unit.maxHealth) {
            this.drawHealthBar(x, y - 8, size, unit.health / unit.maxHealth);
        }
    }

    drawInfantryUnit(x, y, size, color, unit) {
        const ctx = this.ctx;
        const walkCycle = unit.isMoving ? Math.sin(this.animTime * 10 + unit.x) * 0.3 : 0;
        const facing = unit.facingDirection;

        // Legs
        ctx.fillStyle = '#4a3a2a';
        const legSpread = size * 0.15;
        const leftLegX = x + size * 0.35 - legSpread * walkCycle;
        const rightLegX = x + size * 0.65 + legSpread * walkCycle;

        // Left leg
        ctx.fillRect(leftLegX, y + size * 0.6, size * 0.12, size * 0.4);
        // Right leg
        ctx.fillRect(rightLegX, y + size * 0.6, size * 0.12, size * 0.4);

        // Body/Torso
        const bodyGradient = ctx.createLinearGradient(x, y, x + size, y);
        bodyGradient.addColorStop(0, this.darkenColor(color, 20));
        bodyGradient.addColorStop(0.5, color);
        bodyGradient.addColorStop(1, this.darkenColor(color, 30));
        ctx.fillStyle = bodyGradient;

        ctx.beginPath();
        ctx.moveTo(x + size * 0.25, y + size * 0.7);
        ctx.lineTo(x + size * 0.2, y + size * 0.35);
        ctx.lineTo(x + size * 0.35, y + size * 0.25);
        ctx.lineTo(x + size * 0.65, y + size * 0.25);
        ctx.lineTo(x + size * 0.8, y + size * 0.35);
        ctx.lineTo(x + size * 0.75, y + size * 0.7);
        ctx.closePath();
        ctx.fill();

        // Armor highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.moveTo(x + size * 0.3, y + size * 0.35);
        ctx.lineTo(x + size * 0.35, y + size * 0.28);
        ctx.lineTo(x + size * 0.5, y + size * 0.28);
        ctx.lineTo(x + size * 0.45, y + size * 0.4);
        ctx.closePath();
        ctx.fill();

        // Head
        ctx.fillStyle = '#e8c8a8';
        ctx.beginPath();
        ctx.arc(x + size * 0.5, y + size * 0.18, size * 0.12, 0, Math.PI * 2);
        ctx.fill();

        // Helmet
        ctx.fillStyle = '#6a6a6a';
        ctx.beginPath();
        ctx.arc(x + size * 0.5, y + size * 0.15, size * 0.13, Math.PI, 0);
        ctx.fill();

        // Arms
        ctx.fillStyle = color;
        const armSwing = walkCycle * 0.5;
        // Left arm
        ctx.save();
        ctx.translate(x + size * 0.25, y + size * 0.35);
        ctx.rotate(-0.3 + armSwing);
        ctx.fillRect(-size * 0.04, 0, size * 0.08, size * 0.25);
        ctx.restore();
        // Right arm with weapon
        ctx.save();
        ctx.translate(x + size * 0.75, y + size * 0.35);
        ctx.rotate(0.3 - armSwing);
        ctx.fillRect(-size * 0.04, 0, size * 0.08, size * 0.25);
        // Sword
        ctx.fillStyle = '#c0c0c0';
        ctx.fillRect(-size * 0.02, size * 0.2, size * 0.04, size * 0.3);
        ctx.fillStyle = '#8a7a60';
        ctx.fillRect(-size * 0.04, size * 0.18, size * 0.08, size * 0.06);
        ctx.restore();
    }

    drawRangedUnit(x, y, size, color, unit) {
        const ctx = this.ctx;
        const walkCycle = unit.isMoving ? Math.sin(this.animTime * 10 + unit.x) * 0.3 : 0;

        // Legs (lighter armor)
        ctx.fillStyle = '#5a4a3a';
        const legSpread = size * 0.15;
        ctx.fillRect(x + size * 0.35 - legSpread * walkCycle, y + size * 0.6, size * 0.1, size * 0.4);
        ctx.fillRect(x + size * 0.55 + legSpread * walkCycle, y + size * 0.6, size * 0.1, size * 0.4);

        // Body (lighter tunic)
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x + size * 0.3, y + size * 0.7);
        ctx.lineTo(x + size * 0.25, y + size * 0.35);
        ctx.lineTo(x + size * 0.4, y + size * 0.28);
        ctx.lineTo(x + size * 0.6, y + size * 0.28);
        ctx.lineTo(x + size * 0.75, y + size * 0.35);
        ctx.lineTo(x + size * 0.7, y + size * 0.7);
        ctx.closePath();
        ctx.fill();

        // Hood/cap
        ctx.fillStyle = this.darkenColor(color, 30);
        ctx.beginPath();
        ctx.arc(x + size * 0.5, y + size * 0.22, size * 0.13, 0, Math.PI * 2);
        ctx.fill();

        // Face
        ctx.fillStyle = '#e8c8a8';
        ctx.beginPath();
        ctx.arc(x + size * 0.5, y + size * 0.22, size * 0.08, 0, Math.PI * 2);
        ctx.fill();

        // Bow
        ctx.strokeStyle = '#8a6a40';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x + size * 0.8, y + size * 0.4, size * 0.25, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();

        // Bowstring
        ctx.strokeStyle = '#c0c0c0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + size * 0.72, y + size * 0.2);
        ctx.lineTo(x + size * 0.72, y + size * 0.6);
        ctx.stroke();

        // Quiver
        ctx.fillStyle = '#6a5040';
        ctx.fillRect(x + size * 0.15, y + size * 0.3, size * 0.08, size * 0.3);
        // Arrows in quiver
        ctx.fillStyle = '#c0a080';
        for (let i = 0; i < 3; i++) {
            ctx.fillRect(x + size * 0.16 + i * 0.02 * size, y + size * 0.25, size * 0.015, size * 0.1);
        }
    }

    drawCavalryUnit(x, y, size, color, unit) {
        const ctx = this.ctx;
        const gallop = unit.isMoving ? Math.sin(this.animTime * 12 + unit.x) * 0.2 : 0;

        // Horse body
        ctx.fillStyle = '#8a6a4a';
        ctx.beginPath();
        ctx.ellipse(x + size * 0.5, y + size * 0.65, size * 0.4, size * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Horse legs
        ctx.fillStyle = '#7a5a3a';
        const legPositions = [0.2, 0.35, 0.65, 0.8];
        legPositions.forEach((pos, i) => {
            const legY = y + size * 0.75 + (i % 2 ? gallop : -gallop) * size * 0.1;
            ctx.fillRect(x + size * pos, legY, size * 0.06, size * 0.25);
        });

        // Horse head
        ctx.fillStyle = '#8a6a4a';
        ctx.beginPath();
        ctx.moveTo(x + size * 0.85, y + size * 0.5);
        ctx.lineTo(x + size * 1.0, y + size * 0.4);
        ctx.lineTo(x + size * 1.05, y + size * 0.5);
        ctx.lineTo(x + size * 0.9, y + size * 0.6);
        ctx.closePath();
        ctx.fill();

        // Horse eye
        ctx.fillStyle = '#2a2a2a';
        ctx.beginPath();
        ctx.arc(x + size * 0.95, y + size * 0.45, size * 0.02, 0, Math.PI * 2);
        ctx.fill();

        // Rider body
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x + size * 0.4, y + size * 0.55);
        ctx.lineTo(x + size * 0.35, y + size * 0.3);
        ctx.lineTo(x + size * 0.65, y + size * 0.3);
        ctx.lineTo(x + size * 0.6, y + size * 0.55);
        ctx.closePath();
        ctx.fill();

        // Rider head with helmet
        ctx.fillStyle = '#6a6a6a';
        ctx.beginPath();
        ctx.arc(x + size * 0.5, y + size * 0.22, size * 0.1, 0, Math.PI * 2);
        ctx.fill();

        // Lance
        ctx.fillStyle = '#8a7a60';
        ctx.save();
        ctx.translate(x + size * 0.7, y + size * 0.35);
        ctx.rotate(-0.3);
        ctx.fillRect(0, -size * 0.5, size * 0.03, size * 0.8);
        ctx.fillStyle = '#c0c0c0';
        ctx.beginPath();
        ctx.moveTo(size * 0.015, -size * 0.5);
        ctx.lineTo(0, -size * 0.6);
        ctx.lineTo(size * 0.03, -size * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    drawSiegeUnit(x, y, size, color, unit) {
        const ctx = this.ctx;

        // Wheels
        ctx.fillStyle = '#5a4a3a';
        ctx.beginPath();
        ctx.arc(x + size * 0.2, y + size * 0.85, size * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + size * 0.8, y + size * 0.85, size * 0.12, 0, Math.PI * 2);
        ctx.fill();

        // Wheel spokes
        ctx.strokeStyle = '#4a3a2a';
        ctx.lineWidth = 2;
        [0.2, 0.8].forEach(wx => {
            for (let i = 0; i < 4; i++) {
                const angle = (i / 4) * Math.PI * 2 + this.animTime * (unit.isMoving ? 2 : 0);
                ctx.beginPath();
                ctx.moveTo(x + size * wx, y + size * 0.85);
                ctx.lineTo(
                    x + size * wx + Math.cos(angle) * size * 0.1,
                    y + size * 0.85 + Math.sin(angle) * size * 0.1
                );
                ctx.stroke();
            }
        });

        // Main body/frame
        ctx.fillStyle = '#6a5a4a';
        ctx.fillRect(x + size * 0.1, y + size * 0.5, size * 0.8, size * 0.25);

        // Catapult arm
        ctx.fillStyle = '#5a4a3a';
        const armAngle = unit.attackCooldown > 0 ? -0.5 : -1.2;
        ctx.save();
        ctx.translate(x + size * 0.5, y + size * 0.5);
        ctx.rotate(armAngle);
        ctx.fillRect(-size * 0.04, 0, size * 0.08, size * 0.5);
        // Bucket
        ctx.fillStyle = '#4a3a2a';
        ctx.beginPath();
        ctx.arc(0, size * 0.5, size * 0.08, 0, Math.PI);
        ctx.fill();
        ctx.restore();

        // Color banner
        ctx.fillStyle = color;
        ctx.fillRect(x + size * 0.45, y + size * 0.35, size * 0.1, size * 0.15);
    }

    // 3D Building rendering
    renderBuilding3D(building) {
        if (!building.isAlive) return;

        const ctx = this.ctx;
        const screen = this.worldToScreen(building.x, building.y);
        const x = screen.x;
        const y = screen.y;
        const w = building.width * this.camera.zoom;
        const h = building.height * this.camera.zoom;

        const playerColor = building.owner ?
            COLORS[`PLAYER_${building.owner}`] || '#888888' :
            '#888888';

        // Draw shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.beginPath();
        ctx.ellipse(x + w/2 + 5, y + h + 3, w * 0.45, h * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();

        if (building.isWall) {
            this.drawWall3D(x, y, w, h, building);
        } else if (building.isTower) {
            this.drawTower3D(x, y, w, h, playerColor, building);
        } else if (building.buildingType === 'keep') {
            this.drawKeep3D(x, y, w, h, playerColor, building);
        } else {
            this.drawBuilding3D(x, y, w, h, playerColor, building);
        }

        // Selection indicator
        if (building.isSelected) {
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
        }

        // Health bar
        if (building.health < building.maxHealth) {
            this.drawHealthBar(x, y - 10, w, building.health / building.maxHealth);
        }
    }

    drawWall3D(x, y, w, h, building) {
        const ctx = this.ctx;
        const wallHeight = h * 0.6;

        // Wall material based on type
        let baseColor, lightColor, darkColor;
        if (building.buildingType === 'stoneWall') {
            baseColor = '#8a8a8a';
            lightColor = '#aaaaaa';
            darkColor = '#6a6a6a';
        } else if (building.buildingType === 'metalWall') {
            baseColor = '#7a7a8a';
            lightColor = '#9a9aaa';
            darkColor = '#5a5a6a';
        } else {
            baseColor = '#8a6a4a';
            lightColor = '#aa8a6a';
            darkColor = '#6a4a2a';
        }

        // Front face
        ctx.fillStyle = baseColor;
        ctx.fillRect(x, y + h - wallHeight, w, wallHeight);

        // Top face (3D effect)
        ctx.fillStyle = lightColor;
        ctx.beginPath();
        ctx.moveTo(x, y + h - wallHeight);
        ctx.lineTo(x + w * 0.1, y + h - wallHeight - h * 0.15);
        ctx.lineTo(x + w + w * 0.1, y + h - wallHeight - h * 0.15);
        ctx.lineTo(x + w, y + h - wallHeight);
        ctx.closePath();
        ctx.fill();

        // Right face
        ctx.fillStyle = darkColor;
        ctx.beginPath();
        ctx.moveTo(x + w, y + h - wallHeight);
        ctx.lineTo(x + w + w * 0.1, y + h - wallHeight - h * 0.15);
        ctx.lineTo(x + w + w * 0.1, y + h - h * 0.15);
        ctx.lineTo(x + w, y + h);
        ctx.closePath();
        ctx.fill();

        // Battlements
        ctx.fillStyle = baseColor;
        const bCount = 3;
        const bWidth = w / (bCount * 2);
        for (let i = 0; i < bCount; i++) {
            ctx.fillRect(x + i * bWidth * 2, y + h - wallHeight - h * 0.1, bWidth, h * 0.1);
        }
    }

    drawTower3D(x, y, w, h, color, building) {
        const ctx = this.ctx;

        const baseColor = building.flammable ? '#8a6a4a' : '#7a7a7a';
        const lightColor = building.flammable ? '#aa8a6a' : '#9a9a9a';
        const darkColor = building.flammable ? '#6a4a2a' : '#5a5a5a';

        // Tower body - front
        ctx.fillStyle = baseColor;
        ctx.fillRect(x, y + h * 0.2, w, h * 0.8);

        // Tower body - right side (3D)
        ctx.fillStyle = darkColor;
        ctx.beginPath();
        ctx.moveTo(x + w, y + h * 0.2);
        ctx.lineTo(x + w + w * 0.15, y + h * 0.1);
        ctx.lineTo(x + w + w * 0.15, y + h - h * 0.1);
        ctx.lineTo(x + w, y + h);
        ctx.closePath();
        ctx.fill();

        // Tower top platform
        ctx.fillStyle = lightColor;
        ctx.beginPath();
        ctx.moveTo(x - w * 0.05, y + h * 0.2);
        ctx.lineTo(x + w * 0.1, y + h * 0.05);
        ctx.lineTo(x + w + w * 0.2, y + h * 0.05);
        ctx.lineTo(x + w + w * 0.05, y + h * 0.2);
        ctx.closePath();
        ctx.fill();

        // Battlements
        ctx.fillStyle = baseColor;
        for (let i = 0; i < 3; i++) {
            ctx.fillRect(x + i * w * 0.35, y, w * 0.2, h * 0.15);
        }

        // Banner
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.5, y + h * 0.25);
        ctx.lineTo(x + w * 0.5, y + h * 0.5);
        ctx.lineTo(x + w * 0.7, y + h * 0.4);
        ctx.closePath();
        ctx.fill();

        // Flag pole
        ctx.fillStyle = '#5a4a3a';
        ctx.fillRect(x + w * 0.48, y - h * 0.1, w * 0.04, h * 0.35);

        // Window
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(x + w * 0.4, y + h * 0.55, w * 0.2, h * 0.15);
        ctx.fillStyle = '#ffffaa';
        ctx.globalAlpha = 0.5;
        ctx.fillRect(x + w * 0.42, y + h * 0.57, w * 0.16, h * 0.11);
        ctx.globalAlpha = 1.0;

        // Garrison indicator
        if (building.garrisonedUnits && building.garrisonedUnits.length > 0) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.beginPath();
            ctx.arc(x + w * 0.5, y + h * 0.75, w * 0.12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = `bold ${w * 0.15}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(building.garrisonedUnits.length.toString(), x + w * 0.5, y + h * 0.75);
        }
    }

    drawKeep3D(x, y, w, h, color, building) {
        const ctx = this.ctx;

        // Main castle body
        ctx.fillStyle = '#7a7a7a';
        ctx.fillRect(x, y + h * 0.3, w, h * 0.7);

        // Right wall (3D)
        ctx.fillStyle = '#5a5a5a';
        ctx.beginPath();
        ctx.moveTo(x + w, y + h * 0.3);
        ctx.lineTo(x + w + w * 0.1, y + h * 0.2);
        ctx.lineTo(x + w + w * 0.1, y + h - h * 0.1);
        ctx.lineTo(x + w, y + h);
        ctx.closePath();
        ctx.fill();

        // Roof/top
        ctx.fillStyle = '#9a9a9a';
        ctx.beginPath();
        ctx.moveTo(x - w * 0.05, y + h * 0.3);
        ctx.lineTo(x + w * 0.05, y + h * 0.15);
        ctx.lineTo(x + w + w * 0.15, y + h * 0.15);
        ctx.lineTo(x + w + w * 0.05, y + h * 0.3);
        ctx.closePath();
        ctx.fill();

        // Central tower
        ctx.fillStyle = '#8a8a8a';
        ctx.fillRect(x + w * 0.35, y, w * 0.3, h * 0.4);

        // Tower roof
        ctx.fillStyle = '#6a4a3a';
        ctx.beginPath();
        ctx.moveTo(x + w * 0.3, y + h * 0.08);
        ctx.lineTo(x + w * 0.5, y - h * 0.1);
        ctx.lineTo(x + w * 0.7, y + h * 0.08);
        ctx.closePath();
        ctx.fill();

        // Battlements on main walls
        ctx.fillStyle = '#7a7a7a';
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(x + i * w * 0.25 + w * 0.05, y + h * 0.25, w * 0.1, h * 0.08);
        }

        // Gate
        ctx.fillStyle = '#4a3a2a';
        ctx.beginPath();
        ctx.moveTo(x + w * 0.35, y + h);
        ctx.lineTo(x + w * 0.35, y + h * 0.55);
        ctx.arc(x + w * 0.5, y + h * 0.55, w * 0.15, Math.PI, 0);
        ctx.lineTo(x + w * 0.65, y + h);
        ctx.closePath();
        ctx.fill();

        // Gate details
        ctx.strokeStyle = '#3a2a1a';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(x + w * 0.38 + i * w * 0.1, y + h * 0.6);
            ctx.lineTo(x + w * 0.38 + i * w * 0.1, y + h);
            ctx.stroke();
        }

        // Banner
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.5, y - h * 0.1);
        ctx.lineTo(x + w * 0.5, y + h * 0.05);
        ctx.lineTo(x + w * 0.7, y - h * 0.02);
        ctx.closePath();
        ctx.fill();
    }

    drawBuilding3D(x, y, w, h, color, building) {
        const ctx = this.ctx;

        // Foundation
        ctx.fillStyle = '#6a6a6a';
        ctx.fillRect(x - 2, y + h - h * 0.1, w + 4, h * 0.1);

        // Main walls
        ctx.fillStyle = '#8a7a6a';
        ctx.fillRect(x, y + h * 0.35, w, h * 0.55);

        // Right wall (3D)
        ctx.fillStyle = '#6a5a4a';
        ctx.beginPath();
        ctx.moveTo(x + w, y + h * 0.35);
        ctx.lineTo(x + w + w * 0.1, y + h * 0.25);
        ctx.lineTo(x + w + w * 0.1, y + h - h * 0.1);
        ctx.lineTo(x + w, y + h - h * 0.1);
        ctx.closePath();
        ctx.fill();

        // Roof
        const roofGradient = ctx.createLinearGradient(x, y, x + w, y + h * 0.4);
        roofGradient.addColorStop(0, '#aa6a3a');
        roofGradient.addColorStop(0.5, '#8a5a2a');
        roofGradient.addColorStop(1, '#6a4a1a');
        ctx.fillStyle = roofGradient;
        ctx.beginPath();
        ctx.moveTo(x - w * 0.05, y + h * 0.35);
        ctx.lineTo(x + w * 0.5, y + h * 0.1);
        ctx.lineTo(x + w + w * 0.15, y + h * 0.35);
        ctx.closePath();
        ctx.fill();

        // Roof right side
        ctx.fillStyle = '#5a3a1a';
        ctx.beginPath();
        ctx.moveTo(x + w * 0.5, y + h * 0.1);
        ctx.lineTo(x + w + w * 0.15, y + h * 0.35);
        ctx.lineTo(x + w + w * 0.1, y + h * 0.25);
        ctx.closePath();
        ctx.fill();

        // Door
        ctx.fillStyle = '#4a3020';
        ctx.fillRect(x + w * 0.35, y + h * 0.55, w * 0.3, h * 0.35);
        ctx.fillStyle = '#5a4030';
        ctx.fillRect(x + w * 0.37, y + h * 0.57, w * 0.26, h * 0.31);

        // Windows
        ctx.fillStyle = '#3a3a5a';
        ctx.fillRect(x + w * 0.1, y + h * 0.45, w * 0.15, h * 0.15);
        ctx.fillRect(x + w * 0.75, y + h * 0.45, w * 0.15, h * 0.15);

        // Window glow
        ctx.fillStyle = 'rgba(255, 255, 200, 0.4)';
        ctx.fillRect(x + w * 0.11, y + h * 0.46, w * 0.13, h * 0.13);
        ctx.fillRect(x + w * 0.76, y + h * 0.46, w * 0.13, h * 0.13);

        // Banner
        ctx.fillStyle = color;
        ctx.fillRect(x + w * 0.45, y + h * 0.2, w * 0.1, h * 0.12);
    }

    renderProjectile3D(proj) {
        const ctx = this.ctx;
        const screen = this.worldToScreen(proj.x, proj.y);

        ctx.save();
        ctx.translate(screen.x, screen.y);
        ctx.rotate(proj.angle || 0);

        // Arrow/projectile
        ctx.fillStyle = '#8a7a60';
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-8, -3);
        ctx.lineTo(-8, 3);
        ctx.closePath();
        ctx.fill();

        // Arrow head
        ctx.fillStyle = '#c0c0c0';
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(10, -2);
        ctx.lineTo(10, 2);
        ctx.closePath();
        ctx.fill();

        // Fletching
        ctx.fillStyle = '#aa4444';
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(-12, -4);
        ctx.lineTo(-10, 0);
        ctx.lineTo(-12, 4);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    drawHealthBar(x, y, width, percent) {
        const ctx = this.ctx;
        const barHeight = 4;

        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(x, y, width, barHeight);

        // Health fill
        const healthColor = percent > 0.6 ? '#44ff44' : percent > 0.3 ? '#ffff44' : '#ff4444';
        ctx.fillStyle = healthColor;
        ctx.fillRect(x + 1, y + 1, (width - 2) * percent, barHeight - 2);

        // Border
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, width, barHeight);
    }

    renderSelectionBox() {
        const box = this.selectionBox;
        const screenStart = this.worldToScreen(box.startX, box.startY);
        const screenEnd = this.worldToScreen(box.endX, box.endY);

        const x = Math.min(screenStart.x, screenEnd.x);
        const y = Math.min(screenStart.y, screenEnd.y);
        const w = Math.abs(screenEnd.x - screenStart.x);
        const h = Math.abs(screenEnd.y - screenStart.y);

        this.ctx.fillStyle = 'rgba(74, 158, 255, 0.2)';
        this.ctx.fillRect(x, y, w, h);

        this.ctx.strokeStyle = 'rgba(74, 158, 255, 0.8)';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x, y, w, h);
    }

    renderBuildPreview3D() {
        const preview = this.buildPreview;
        const def = BUILDINGS[preview.type];
        if (!def) return;

        const screenX = (preview.x - this.camera.x) * this.camera.zoom;
        const screenY = (preview.y - this.camera.y) * this.camera.zoom;
        const screenW = def.width * GAME_CONFIG.TILE_SIZE * this.camera.zoom;
        const screenH = def.height * GAME_CONFIG.TILE_SIZE * this.camera.zoom;

        const tileX = Math.floor(preview.x / GAME_CONFIG.TILE_SIZE);
        const tileY = Math.floor(preview.y / GAME_CONFIG.TILE_SIZE);
        const canPlace = this.game.canPlaceBuilding(preview.type, tileX, tileY);

        this.ctx.globalAlpha = 0.6;
        this.ctx.fillStyle = canPlace ? '#44ff44' : '#ff4444';
        this.ctx.fillRect(screenX, screenY, screenW, screenH);

        this.ctx.strokeStyle = canPlace ? '#228822' : '#882222';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(screenX, screenY, screenW, screenH);
        this.ctx.globalAlpha = 1.0;

        if (def.range) {
            this.ctx.strokeStyle = 'rgba(255, 255, 0, 0.3)';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.arc(
                screenX + screenW/2,
                screenY + screenH/2,
                def.range * GAME_CONFIG.TILE_SIZE * this.camera.zoom,
                0, Math.PI * 2
            );
            this.ctx.stroke();
        }
    }

    renderMinimap() {
        const ctx = this.minimapCtx;
        const canvas = this.minimapCanvas;

        ctx.fillStyle = '#2a4a2a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const scaleX = canvas.width / GAME_CONFIG.MAP_WIDTH;
        const scaleY = canvas.height / GAME_CONFIG.MAP_HEIGHT;

        // Draw terrain simplified
        const step = 5;
        for (let tx = 0; tx < GAME_CONFIG.MAP_WIDTH / GAME_CONFIG.TILE_SIZE; tx += step) {
            for (let ty = 0; ty < GAME_CONFIG.MAP_HEIGHT / GAME_CONFIG.TILE_SIZE; ty += step) {
                const terrain = this.game.getTerrain(tx, ty);
                const colors = {
                    [TERRAIN.GRASS]: '#4a7a3a',
                    [TERRAIN.FOREST]: '#2a5a20',
                    [TERRAIN.ROCK]: '#7a7a7a',
                    [TERRAIN.METAL]: '#6a6a8a',
                    [TERRAIN.WATER]: '#3a6a9a'
                };
                ctx.fillStyle = colors[terrain] || colors[TERRAIN.GRASS];
                ctx.fillRect(
                    tx * GAME_CONFIG.TILE_SIZE * scaleX,
                    ty * GAME_CONFIG.TILE_SIZE * scaleY,
                    GAME_CONFIG.TILE_SIZE * step * scaleX,
                    GAME_CONFIG.TILE_SIZE * step * scaleY
                );
            }
        }

        // Buildings
        for (const building of this.game.buildings) {
            ctx.fillStyle = COLORS[`PLAYER_${building.owner}`] || '#888';
            ctx.fillRect(
                building.x * scaleX,
                building.y * scaleY,
                Math.max(3, building.width * scaleX),
                Math.max(3, building.height * scaleY)
            );
        }

        // Units
        for (const unit of this.game.units) {
            ctx.fillStyle = COLORS[`PLAYER_${unit.owner}`] || '#888';
            ctx.beginPath();
            ctx.arc(unit.centerX * scaleX, unit.centerY * scaleY, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // Camera
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(
            this.camera.x * scaleX,
            this.camera.y * scaleY,
            (this.canvas.width / this.camera.zoom) * scaleX,
            (this.canvas.height / this.camera.zoom) * scaleY
        );
    }

    // Utility functions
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

    setSelectionBox(startX, startY, endX, endY) {
        this.selectionBox = { startX, startY, endX, endY };
    }

    clearSelectionBox() {
        this.selectionBox = null;
    }

    setBuildPreview(type, x, y) {
        this.buildPreview = { type, x, y };
    }

    clearBuildPreview() {
        this.buildPreview = null;
    }
}
