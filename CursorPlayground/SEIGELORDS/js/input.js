// ============================================
// SIEGE LORDS - Input System
// ============================================

class InputManager {
    constructor(game, renderer) {
        this.game = game;
        this.renderer = renderer;
        
        // Mouse state
        this.mouse = {
            x: 0,
            y: 0,
            worldX: 0,
            worldY: 0,
            isDown: false,
            button: 0,
            dragStartX: 0,
            dragStartY: 0,
            isDragging: false
        };
        
        // Touch state
        this.touches = [];
        this.lastPinchDist = 0;
        this.isPinching = false;
        
        // Keyboard state
        this.keys = {};
        
        // Build mode
        this.buildMode = BUILD_MODE.NONE;
        this.selectedBuildingType = null;
        this.wallStartTile = null;
        
        // Selection
        this.selectedEntities = [];
        
        // Setup event listeners
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        const canvas = this.renderer.canvas;
        
        // Mouse events
        canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
        canvas.addEventListener('wheel', (e) => this.onWheel(e));
        canvas.addEventListener('contextmenu', (e) => e.preventDefault());
        
        // Touch events
        canvas.addEventListener('touchstart', (e) => this.onTouchStart(e));
        canvas.addEventListener('touchmove', (e) => this.onTouchMove(e));
        canvas.addEventListener('touchend', (e) => this.onTouchEnd(e));
        
        // Keyboard events
        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));
        
        // UI events
        this.setupUIListeners();
    }
    
    setupUIListeners() {
        // Menu tabs
        document.querySelectorAll('.menu-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.menu-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                
                tab.classList.add('active');
                const tabId = tab.dataset.tab + '-tab';
                document.getElementById(tabId)?.classList.add('active');
            });
        });
        
        // Build buttons
        document.querySelectorAll('.build-btn[data-building]').forEach(btn => {
            btn.addEventListener('click', () => {
                const buildingType = btn.dataset.building;
                this.startBuildMode(buildingType);
            });
        });
        
        // Unit buttons
        document.querySelectorAll('.build-btn[data-unit]').forEach(btn => {
            btn.addEventListener('click', () => {
                const unitType = btn.dataset.unit;
                this.trainUnit(unitType);
            });
        });
        
        // Minimap click
        const minimap = document.getElementById('minimap');
        minimap.addEventListener('click', (e) => {
            const rect = minimap.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width * GAME_CONFIG.MAP_WIDTH;
            const y = (e.clientY - rect.top) / rect.height * GAME_CONFIG.MAP_HEIGHT;
            this.renderer.centerOn(x, y);
        });
    }
    
    // Update world coordinates
    updateWorldCoords() {
        const world = this.renderer.screenToWorld(this.mouse.x, this.mouse.y);
        this.mouse.worldX = world.x;
        this.mouse.worldY = world.y;
    }
    
    // Mouse handlers
    onMouseDown(e) {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
        this.mouse.isDown = true;
        this.mouse.button = e.button;
        this.mouse.dragStartX = e.clientX;
        this.mouse.dragStartY = e.clientY;
        this.updateWorldCoords();
        
        if (e.button === 0) { // Left click
            if (this.buildMode === BUILD_MODE.PLACING) {
                this.tryPlaceBuilding();
            } else if (this.buildMode === BUILD_MODE.WALL_DRAWING) {
                this.startWallDraw();
            } else {
                // Start selection
                this.renderer.setSelectionBox(
                    this.mouse.worldX, this.mouse.worldY,
                    this.mouse.worldX, this.mouse.worldY
                );
            }
        } else if (e.button === 2) { // Right click
            this.cancelBuildMode();
            this.issueCommand();
        }
    }
    
    onMouseMove(e) {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
        this.updateWorldCoords();
        
        // Check if dragging
        if (this.mouse.isDown) {
            const dx = e.clientX - this.mouse.dragStartX;
            const dy = e.clientY - this.mouse.dragStartY;
            
            if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
                this.mouse.isDragging = true;
            }
        }
        
        if (this.mouse.isDown && this.mouse.button === 0) {
            if (this.buildMode === BUILD_MODE.NONE && this.mouse.isDragging) {
                // Update selection box
                this.renderer.setSelectionBox(
                    this.renderer.screenToWorld(this.mouse.dragStartX, this.mouse.dragStartY).x,
                    this.renderer.screenToWorld(this.mouse.dragStartX, this.mouse.dragStartY).y,
                    this.mouse.worldX,
                    this.mouse.worldY
                );
            }
        } else if (this.mouse.isDown && this.mouse.button === 1) {
            // Middle mouse - pan camera
            this.renderer.moveCamera(
                -(e.clientX - this.mouse.dragStartX),
                -(e.clientY - this.mouse.dragStartY)
            );
            this.mouse.dragStartX = e.clientX;
            this.mouse.dragStartY = e.clientY;
        }
        
        // Update build preview
        if (this.buildMode === BUILD_MODE.PLACING) {
            const snapped = Utils.snapToGrid(this.mouse.worldX, this.mouse.worldY);
            this.renderer.setBuildPreview(this.selectedBuildingType, snapped.x, snapped.y);
        }
    }
    
    onMouseUp(e) {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
        this.updateWorldCoords();
        
        if (e.button === 0 && this.buildMode === BUILD_MODE.NONE) {
            // Finish selection
            if (this.mouse.isDragging) {
                this.selectEntitiesInBox();
            } else {
                this.selectEntityAt(this.mouse.worldX, this.mouse.worldY);
            }
            this.renderer.clearSelectionBox();
        }
        
        if (e.button === 0 && this.buildMode === BUILD_MODE.WALL_DRAWING) {
            this.finishWallDraw();
        }
        
        this.mouse.isDown = false;
        this.mouse.isDragging = false;
    }
    
    onWheel(e) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -1 : 1;
        this.renderer.zoomCamera(delta, e.clientX, e.clientY);
    }
    
    // Touch handlers
    onTouchStart(e) {
        e.preventDefault();
        this.touches = Array.from(e.touches);
        
        if (this.touches.length === 1) {
            // Single touch - like mouse down
            this.mouse.x = this.touches[0].clientX;
            this.mouse.y = this.touches[0].clientY;
            this.mouse.isDown = true;
            this.mouse.button = 0;
            this.mouse.dragStartX = this.touches[0].clientX;
            this.mouse.dragStartY = this.touches[0].clientY;
            this.updateWorldCoords();
            
            if (this.buildMode === BUILD_MODE.PLACING) {
                this.tryPlaceBuilding();
            }
        } else if (this.touches.length === 2) {
            // Two finger - start pinch
            this.isPinching = true;
            this.lastPinchDist = Utils.distance(
                this.touches[0].clientX, this.touches[0].clientY,
                this.touches[1].clientX, this.touches[1].clientY
            );
        }
    }
    
    onTouchMove(e) {
        e.preventDefault();
        const prevTouches = this.touches;
        this.touches = Array.from(e.touches);
        
        if (this.touches.length === 1 && !this.isPinching) {
            // Single touch - pan or select
            const dx = this.touches[0].clientX - this.mouse.x;
            const dy = this.touches[0].clientY - this.mouse.y;
            
            if (this.buildMode === BUILD_MODE.NONE) {
                // Pan camera
                this.renderer.moveCamera(-dx, -dy);
            }
            
            this.mouse.x = this.touches[0].clientX;
            this.mouse.y = this.touches[0].clientY;
            this.updateWorldCoords();
            
            if (this.buildMode === BUILD_MODE.PLACING) {
                const snapped = Utils.snapToGrid(this.mouse.worldX, this.mouse.worldY);
                this.renderer.setBuildPreview(this.selectedBuildingType, snapped.x, snapped.y);
            }
        } else if (this.touches.length === 2) {
            // Pinch zoom
            const dist = Utils.distance(
                this.touches[0].clientX, this.touches[0].clientY,
                this.touches[1].clientX, this.touches[1].clientY
            );
            
            if (this.lastPinchDist > 0) {
                const delta = (dist - this.lastPinchDist) * 0.01;
                const centerX = (this.touches[0].clientX + this.touches[1].clientX) / 2;
                const centerY = (this.touches[0].clientY + this.touches[1].clientY) / 2;
                this.renderer.zoomCamera(delta, centerX, centerY);
            }
            
            this.lastPinchDist = dist;
            
            // Also pan with two fingers
            if (prevTouches.length === 2) {
                const prevCenterX = (prevTouches[0].clientX + prevTouches[1].clientX) / 2;
                const prevCenterY = (prevTouches[0].clientY + prevTouches[1].clientY) / 2;
                const centerX = (this.touches[0].clientX + this.touches[1].clientX) / 2;
                const centerY = (this.touches[0].clientY + this.touches[1].clientY) / 2;
                
                this.renderer.moveCamera(prevCenterX - centerX, prevCenterY - centerY);
            }
        }
    }
    
    onTouchEnd(e) {
        e.preventDefault();
        
        if (this.touches.length === 1 && !this.isPinching && !this.mouse.isDragging) {
            // Tap - select
            this.selectEntityAt(this.mouse.worldX, this.mouse.worldY);
        }
        
        this.touches = Array.from(e.touches);
        
        if (this.touches.length < 2) {
            this.isPinching = false;
            this.lastPinchDist = 0;
        }
        
        if (this.touches.length === 0) {
            this.mouse.isDown = false;
            this.mouse.isDragging = false;
        }
    }
    
    // Keyboard handlers
    onKeyDown(e) {
        this.keys[e.code] = true;
        
        // Escape - cancel
        if (e.code === 'Escape') {
            this.cancelBuildMode();
            this.clearSelection();
        }
        
        // Delete - destroy selected
        if (e.code === 'Delete') {
            // Could add destroy own buildings feature
        }
        
        // A - select all military
        if (e.code === 'KeyA' && e.ctrlKey) {
            e.preventDefault();
            this.selectAllMilitary();
        }
        
        // H - return to keep
        if (e.code === 'KeyH') {
            this.returnToKeep();
        }
        
        // Number keys for groups
        if (e.code.startsWith('Digit')) {
            const num = parseInt(e.code.replace('Digit', ''));
            if (e.ctrlKey) {
                this.assignGroup(num);
            } else {
                this.selectGroup(num);
            }
        }
    }
    
    onKeyUp(e) {
        this.keys[e.code] = false;
    }
    
    // Update (called each frame)
    update() {
        // Camera movement with arrow keys or WASD
        const speed = GAME_CONFIG.CAMERA_SPEED;
        
        if (this.keys['ArrowUp'] || this.keys['KeyW']) {
            this.renderer.moveCamera(0, -speed);
        }
        if (this.keys['ArrowDown'] || this.keys['KeyS']) {
            this.renderer.moveCamera(0, speed);
        }
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
            this.renderer.moveCamera(-speed, 0);
        }
        if (this.keys['ArrowRight'] || this.keys['KeyD']) {
            this.renderer.moveCamera(speed, 0);
        }
        
        // Update build button states
        this.updateBuildButtons();
    }
    
    updateBuildButtons() {
        const player = this.game.getPlayer(1); // Human player
        if (!player) return;
        
        document.querySelectorAll('.build-btn[data-building]').forEach(btn => {
            const type = btn.dataset.building;
            const def = BUILDINGS[type];
            if (def) {
                btn.classList.toggle('disabled', !player.canAfford(def.cost));
            }
        });
        
        document.querySelectorAll('.build-btn[data-unit]').forEach(btn => {
            const type = btn.dataset.unit;
            const def = UNITS[type];
            if (def) {
                btn.classList.toggle('disabled', !player.canAfford(def.cost));
            }
        });
    }
    
    // Build mode
    startBuildMode(buildingType) {
        const def = BUILDINGS[buildingType];
        if (!def) return;
        
        // Check if wall type
        if (def.isWall) {
            this.buildMode = BUILD_MODE.WALL_DRAWING;
        } else {
            this.buildMode = BUILD_MODE.PLACING;
        }
        
        this.selectedBuildingType = buildingType;
        
        // Highlight button
        document.querySelectorAll('.build-btn').forEach(b => b.classList.remove('selected'));
        document.querySelector(`[data-building="${buildingType}"]`)?.classList.add('selected');
        
        Utils.showMessage(`Placing ${def.name}. Right-click to cancel.`, 'info');
    }
    
    cancelBuildMode() {
        this.buildMode = BUILD_MODE.NONE;
        this.selectedBuildingType = null;
        this.wallStartTile = null;
        this.renderer.clearBuildPreview();
        
        document.querySelectorAll('.build-btn').forEach(b => b.classList.remove('selected'));
    }
    
    tryPlaceBuilding() {
        if (!this.selectedBuildingType) return;
        
        const player = this.game.getPlayer(1);
        if (!player) return;
        
        const def = BUILDINGS[this.selectedBuildingType];
        if (!player.canAfford(def.cost)) {
            Utils.showMessage('Not enough resources!', 'error');
            return;
        }
        
        const snapped = Utils.snapToGrid(this.mouse.worldX, this.mouse.worldY);
        const tileX = Math.floor(snapped.x / GAME_CONFIG.TILE_SIZE);
        const tileY = Math.floor(snapped.y / GAME_CONFIG.TILE_SIZE);
        
        if (this.game.canPlaceBuilding(this.selectedBuildingType, tileX, tileY)) {
            player.spend(def.cost);
            this.game.placeBuilding(this.selectedBuildingType, snapped.x, snapped.y, 1);
            Utils.showMessage(`${def.name} placed!`, 'success');
            
            // Keep building mode for walls
            if (!def.isWall) {
                this.cancelBuildMode();
            }
        } else {
            Utils.showMessage('Cannot build here!', 'error');
        }
    }
    
    startWallDraw() {
        const snapped = Utils.snapToGrid(this.mouse.worldX, this.mouse.worldY);
        this.wallStartTile = {
            x: Math.floor(snapped.x / GAME_CONFIG.TILE_SIZE),
            y: Math.floor(snapped.y / GAME_CONFIG.TILE_SIZE)
        };
    }
    
    finishWallDraw() {
        if (!this.wallStartTile || !this.selectedBuildingType) return;
        
        const player = this.game.getPlayer(1);
        if (!player) return;
        
        const def = BUILDINGS[this.selectedBuildingType];
        const snapped = Utils.snapToGrid(this.mouse.worldX, this.mouse.worldY);
        const endTileX = Math.floor(snapped.x / GAME_CONFIG.TILE_SIZE);
        const endTileY = Math.floor(snapped.y / GAME_CONFIG.TILE_SIZE);
        
        // Get all tiles in line
        const tiles = Utils.getLinePoints(
            this.wallStartTile.x, this.wallStartTile.y,
            endTileX, endTileY
        );
        
        // Place walls along line
        let placed = 0;
        for (const tile of tiles) {
            if (!player.canAfford(def.cost)) break;
            
            if (this.game.canPlaceBuilding(this.selectedBuildingType, tile.x, tile.y)) {
                player.spend(def.cost);
                this.game.placeBuilding(
                    this.selectedBuildingType,
                    tile.x * GAME_CONFIG.TILE_SIZE,
                    tile.y * GAME_CONFIG.TILE_SIZE,
                    1
                );
                placed++;
            }
        }
        
        if (placed > 0) {
            Utils.showMessage(`Placed ${placed} wall segments!`, 'success');
        }
        
        this.wallStartTile = null;
    }
    
    // Train unit
    trainUnit(unitType) {
        const player = this.game.getPlayer(1);
        if (!player) return;
        
        const unitDef = UNITS[unitType];
        if (!unitDef) return;
        
        if (!player.canAfford(unitDef.cost)) {
            Utils.showMessage('Not enough resources!', 'error');
            return;
        }
        
        // Find appropriate building
        let building = null;
        for (const b of player.buildings) {
            if (b.trainsUnits && b.trainsUnits.includes(unitType)) {
                if (!building || b.trainingQueue.length < building.trainingQueue.length) {
                    building = b;
                }
            }
        }
        
        if (!building) {
            Utils.showMessage('No building can train this unit!', 'error');
            return;
        }
        
        if (building.trainingQueue.length >= 5) {
            Utils.showMessage('Training queue full!', 'warning');
            return;
        }
        
        player.spend(unitDef.cost);
        building.trainUnit(unitType);
        Utils.showMessage(`Training ${unitDef.name}!`, 'success');
    }
    
    // Selection
    selectEntityAt(worldX, worldY) {
        this.clearSelection();
        
        // Check units first
        for (const unit of this.game.units) {
            if (unit.owner === 1 && unit.isAlive && unit.containsPoint(worldX, worldY)) {
                this.selectEntity(unit);
                return;
            }
        }
        
        // Then buildings
        for (const building of this.game.buildings) {
            if (building.owner === 1 && building.isAlive && building.containsPoint(worldX, worldY)) {
                this.selectEntity(building);
                return;
            }
        }
    }
    
    selectEntitiesInBox() {
        this.clearSelection();
        
        const box = this.renderer.selectionBox;
        if (!box) return;
        
        const minX = Math.min(box.startX, box.endX);
        const maxX = Math.max(box.startX, box.endX);
        const minY = Math.min(box.startY, box.endY);
        const maxY = Math.max(box.startY, box.endY);
        
        // Select units in box (prioritize units over buildings)
        for (const unit of this.game.units) {
            if (unit.owner === 1 && unit.isAlive) {
                if (unit.centerX >= minX && unit.centerX <= maxX &&
                    unit.centerY >= minY && unit.centerY <= maxY) {
                    this.selectEntity(unit);
                }
            }
        }
        
        // If no units, select buildings
        if (this.selectedEntities.length === 0) {
            for (const building of this.game.buildings) {
                if (building.owner === 1 && building.isAlive) {
                    if (building.centerX >= minX && building.centerX <= maxX &&
                        building.centerY >= minY && building.centerY <= maxY) {
                        this.selectEntity(building);
                    }
                }
            }
        }
    }
    
    selectEntity(entity) {
        entity.isSelected = true;
        this.selectedEntities.push(entity);
        this.updateSelectionPanel();
    }
    
    clearSelection() {
        for (const entity of this.selectedEntities) {
            entity.isSelected = false;
        }
        this.selectedEntities = [];
        this.updateSelectionPanel();
    }
    
    selectAllMilitary() {
        this.clearSelection();
        for (const unit of this.game.units) {
            if (unit.owner === 1 && unit.isAlive) {
                this.selectEntity(unit);
            }
        }
    }
    
    updateSelectionPanel() {
        const panel = document.getElementById('selection-panel');
        const nameEl = document.getElementById('selection-name');
        const healthEl = document.getElementById('selection-health');
        const infoEl = document.getElementById('selection-info');
        const actionsEl = document.getElementById('selection-actions');
        
        if (this.selectedEntities.length === 0) {
            panel.classList.add('hidden');
            return;
        }
        
        panel.classList.remove('hidden');
        
        if (this.selectedEntities.length === 1) {
            const entity = this.selectedEntities[0];
            nameEl.textContent = entity.name || entity.buildingType || entity.unitType;
            
            healthEl.innerHTML = `
                <div class="health-bar">
                    <div class="health-fill" style="width: ${(entity.health / entity.maxHealth) * 100}%"></div>
                </div>
                <small>${Math.floor(entity.health)} / ${entity.maxHealth}</small>
            `;
            
            if (entity.type === 'building' && entity.trainingQueue && entity.trainingQueue.length > 0) {
                infoEl.textContent = `Training: ${entity.trainingQueue[0].definition.name}`;
            } else if (entity.type === 'unit') {
                infoEl.textContent = `${entity.category} | DMG: ${entity.damage} | ARM: ${entity.armor}`;
            } else {
                infoEl.textContent = entity.definition?.description || '';
            }
        } else {
            nameEl.textContent = `${this.selectedEntities.length} units selected`;
            healthEl.innerHTML = '';
            infoEl.textContent = '';
        }
        
        actionsEl.innerHTML = '';
    }
    
    // Commands
    issueCommand() {
        if (this.selectedEntities.length === 0) return;
        
        // Check if clicking on enemy
        const clickedEnemy = this.getEnemyAt(this.mouse.worldX, this.mouse.worldY);
        
        for (const entity of this.selectedEntities) {
            if (entity.type !== 'unit') continue;
            
            if (clickedEnemy) {
                entity.attackTarget(clickedEnemy);
            } else {
                entity.moveTo(this.mouse.worldX, this.mouse.worldY, this.game);
            }
        }
        
        // Show move indicator
        this.showMoveIndicator(this.mouse.worldX, this.mouse.worldY);
    }
    
    getEnemyAt(worldX, worldY) {
        // Check enemy units
        for (const unit of this.game.units) {
            if (unit.owner !== 1 && unit.isAlive && unit.containsPoint(worldX, worldY)) {
                return unit;
            }
        }
        
        // Check enemy buildings
        for (const building of this.game.buildings) {
            if (building.owner !== 1 && building.isAlive && building.containsPoint(worldX, worldY)) {
                return building;
            }
        }
        
        return null;
    }
    
    showMoveIndicator(x, y) {
        // Could add visual feedback here
    }
    
    returnToKeep() {
        const player = this.game.getPlayer(1);
        if (!player || !player.keep) return;
        
        for (const entity of this.selectedEntities) {
            if (entity.type === 'unit') {
                entity.moveTo(player.keep.centerX, player.keep.centerY, this.game);
            }
        }
    }
    
    // Control groups
    controlGroups = {};
    
    assignGroup(num) {
        if (this.selectedEntities.length === 0) return;
        this.controlGroups[num] = [...this.selectedEntities];
        Utils.showMessage(`Group ${num} assigned (${this.selectedEntities.length} units)`, 'info');
    }
    
    selectGroup(num) {
        const group = this.controlGroups[num];
        if (!group || group.length === 0) return;
        
        this.clearSelection();
        for (const entity of group) {
            if (entity.isAlive) {
                this.selectEntity(entity);
            }
        }
    }
}
