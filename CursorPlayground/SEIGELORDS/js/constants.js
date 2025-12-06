// ============================================
// SIEGE LORDS - Game Constants & Configuration
// ============================================

const GAME_CONFIG = {
    // Map settings
    MAP_WIDTH: 2000,
    MAP_HEIGHT: 2000,
    TILE_SIZE: 40,
    
    // Camera
    CAMERA_SPEED: 15,
    ZOOM_MIN: 0.5,
    ZOOM_MAX: 2,
    ZOOM_SPEED: 0.1,
    
    // Game speed
    TICK_RATE: 60,
    RESOURCE_TICK: 60, // Gather resources every 60 frames (1 second at 60fps)
    
    // Starting resources
    START_WOOD: 100,
    START_STONE: 0,
    START_METAL: 0,
};

// ============================================
// TERRAIN TYPES
// ============================================
const TERRAIN = {
    GRASS: 0,
    FOREST: 1,
    ROCK: 2,
    METAL_DEPOSIT: 3,
    WATER: 4,
    SAND: 5,
};

const TERRAIN_COLORS = {
    [TERRAIN.GRASS]: '#3d8b40',
    [TERRAIN.FOREST]: '#2d5a27',
    [TERRAIN.ROCK]: '#6b6b6b',
    [TERRAIN.METAL_DEPOSIT]: '#4a4a6a',
    [TERRAIN.WATER]: '#2980b9',
    [TERRAIN.SAND]: '#c2b280',
};

// ============================================
// RESOURCE TYPES
// ============================================
const RESOURCE_TYPE = {
    WOOD: 'wood',
    STONE: 'stone',
    METAL: 'metal',
};

// ============================================
// BUILDING DEFINITIONS
// ============================================
const BUILDINGS = {
    // The Keep (starting building, cannot be built)
    keep: {
        name: 'Keep',
        icon: '🏰',
        width: 3,
        height: 3,
        maxHealth: 1000,
        cost: { wood: 0, stone: 0, metal: 0 },
        category: 'special',
        description: 'Your castle. Protect it at all costs!',
        canBuild: false,
    },
    
    // Resource Buildings
    lumberyard: {
        name: 'Lumberyard',
        icon: '🪓',
        width: 2,
        height: 2,
        maxHealth: 150,
        cost: { wood: 0, stone: 0, metal: 0 },
        category: 'resource',
        description: 'Gathers wood from nearby forests.',
        gatherRate: 2,
        gatherResource: RESOURCE_TYPE.WOOD,
        requiredTerrain: TERRAIN.FOREST,
        range: 5, // tiles
    },
    quarry: {
        name: 'Quarry',
        icon: '⛏️',
        width: 2,
        height: 2,
        maxHealth: 200,
        cost: { wood: 50, stone: 0, metal: 0 },
        category: 'resource',
        description: 'Mines stone from rocky terrain.',
        gatherRate: 1.5,
        gatherResource: RESOURCE_TYPE.STONE,
        requiredTerrain: TERRAIN.ROCK,
        range: 4,
    },
    mine: {
        name: 'Mine',
        icon: '🏭',
        width: 2,
        height: 2,
        maxHealth: 250,
        cost: { wood: 30, stone: 40, metal: 0 },
        category: 'resource',
        description: 'Extracts metal from ore deposits.',
        gatherRate: 1,
        gatherResource: RESOURCE_TYPE.METAL,
        requiredTerrain: TERRAIN.METAL_DEPOSIT,
        range: 3,
    },
    
    // Military Buildings
    barracks: {
        name: 'Barracks',
        icon: '⚔️',
        width: 2,
        height: 2,
        maxHealth: 300,
        cost: { wood: 30, stone: 0, metal: 0 },
        category: 'military',
        description: 'Trains infantry units.',
        trainsUnits: ['militia', 'infantry', 'spearman', 'shieldBearer', 'swordsman', 'berserker'],
    },
    archeryRange: {
        name: 'Archery Range',
        icon: '🏹',
        width: 2,
        height: 2,
        maxHealth: 250,
        cost: { wood: 40, stone: 20, metal: 0 },
        category: 'military',
        description: 'Trains ranged units.',
        trainsUnits: ['archer', 'crossbowman', 'fireArcher', 'javelinThrower'],
    },
    stable: {
        name: 'Stable',
        icon: '🐴',
        width: 3,
        height: 2,
        maxHealth: 300,
        cost: { wood: 30, stone: 30, metal: 10 },
        category: 'military',
        description: 'Trains cavalry units.',
        trainsUnits: ['scout', 'lightCavalry', 'knight', 'horseArcher'],
    },
    siegeWorkshop: {
        name: 'Siege Workshop',
        icon: '🔧',
        width: 3,
        height: 3,
        maxHealth: 400,
        cost: { wood: 50, stone: 30, metal: 20 },
        category: 'military',
        description: 'Builds siege weapons.',
        trainsUnits: ['batteringRam', 'catapult', 'siegeTower', 'trebuchet'],
    },
    
    // Defensive - Walls
    woodWall: {
        name: 'Wood Wall',
        icon: '🟫',
        width: 1,
        height: 1,
        maxHealth: 50,
        cost: { wood: 5, stone: 0, metal: 0 },
        category: 'defense',
        description: 'Basic wooden palisade. Burns easily.',
        isWall: true,
        wallTier: 1,
        flammable: true,
    },
    stoneWall: {
        name: 'Stone Wall',
        icon: '⬜',
        width: 1,
        height: 1,
        maxHealth: 150,
        cost: { wood: 0, stone: 8, metal: 0 },
        category: 'defense',
        description: 'Sturdy stone wall. Cannot burn.',
        isWall: true,
        wallTier: 2,
        flammable: false,
    },
    metalWall: {
        name: 'Metal Wall',
        icon: '🔲',
        width: 1,
        height: 1,
        maxHealth: 300,
        cost: { wood: 0, stone: 0, metal: 12 },
        category: 'defense',
        description: 'Reinforced metal wall. Resists siege.',
        isWall: true,
        wallTier: 3,
        flammable: false,
        siegeResist: 0.5, // Takes 50% less siege damage
    },
    gate: {
        name: 'Gate',
        icon: '🚪',
        width: 1,
        height: 1,
        maxHealth: 100,
        cost: { wood: 15, stone: 10, metal: 0 },
        category: 'defense',
        description: 'Allows friendly units through.',
        isWall: true,
        isGate: true,
        wallTier: 2,
    },
    
    // Defensive - Towers
    woodTower: {
        name: 'Wood Tower',
        icon: '🗼',
        width: 2,
        height: 2,
        maxHealth: 100,
        cost: { wood: 25, stone: 0, metal: 0 },
        category: 'defense',
        description: 'Garrisons 3 archers. +25% range.',
        isTower: true,
        garrisonCapacity: 3,
        rangeBonus: 0.25,
        flammable: true,
    },
    stoneTower: {
        name: 'Stone Tower',
        icon: '🏰',
        width: 2,
        height: 2,
        maxHealth: 250,
        cost: { wood: 15, stone: 40, metal: 0 },
        category: 'defense',
        description: 'Garrisons 5 archers. +25% range, +1 armor.',
        isTower: true,
        garrisonCapacity: 5,
        rangeBonus: 0.25,
        armorBonus: 1,
        flammable: false,
    },
    metalTower: {
        name: 'Metal Fortress Tower',
        icon: '🏯',
        width: 2,
        height: 2,
        maxHealth: 500,
        cost: { wood: 0, stone: 25, metal: 50 },
        category: 'defense',
        description: 'Garrisons 8 archers. +50% range, +2 armor. Has ballista.',
        isTower: true,
        garrisonCapacity: 8,
        rangeBonus: 0.5,
        armorBonus: 2,
        hasBallista: true,
        flammable: false,
    },
    
    // Other defenses
    spikeTrap: {
        name: 'Spike Trap',
        icon: '⚠️',
        width: 1,
        height: 1,
        maxHealth: 1,
        cost: { wood: 10, stone: 0, metal: 0 },
        category: 'defense',
        description: 'Hidden trap. Deals 30 damage to infantry.',
        isTrap: true,
        trapDamage: 30,
        hidden: true,
    },
};

// ============================================
// UNIT DEFINITIONS
// ============================================
const UNITS = {
    // Infantry
    militia: {
        name: 'Militia',
        icon: '👤',
        maxHealth: 30,
        damage: 5,
        armor: 0,
        speed: 2.5,
        attackSpeed: 1.0,
        range: 1,
        cost: { wood: 5, stone: 0, metal: 0 },
        trainTime: 3, // seconds
        category: 'infantry',
        description: 'Cheap and fast to produce.',
    },
    infantry: {
        name: 'Infantry',
        icon: '🗡️',
        maxHealth: 50,
        damage: 10,
        armor: 1,
        speed: 2,
        attackSpeed: 1.0,
        range: 1,
        cost: { wood: 10, stone: 0, metal: 0 },
        trainTime: 5,
        category: 'infantry',
        description: 'Balanced foot soldier.',
    },
    spearman: {
        name: 'Spearman',
        icon: '🔱',
        maxHealth: 45,
        damage: 8,
        armor: 0,
        speed: 2,
        attackSpeed: 1.2,
        range: 1.5,
        cost: { wood: 12, stone: 5, metal: 0 },
        trainTime: 6,
        category: 'infantry',
        description: '+100% damage vs cavalry.',
        bonusVs: { cavalry: 2.0 },
    },
    shieldBearer: {
        name: 'Shield Bearer',
        icon: '🛡️',
        maxHealth: 80,
        damage: 5,
        armor: 3,
        speed: 1.5,
        attackSpeed: 1.5,
        range: 1,
        cost: { wood: 15, stone: 10, metal: 0 },
        trainTime: 8,
        category: 'infantry',
        description: 'High armor. Blocks arrows.',
        blocksProjectiles: true,
    },
    swordsman: {
        name: 'Swordsman',
        icon: '⚔️',
        maxHealth: 70,
        damage: 18,
        armor: 2,
        speed: 2,
        attackSpeed: 0.9,
        range: 1,
        cost: { wood: 10, stone: 0, metal: 15 },
        trainTime: 10,
        category: 'infantry',
        description: 'High damage elite infantry.',
    },
    berserker: {
        name: 'Berserker',
        icon: '🪓',
        maxHealth: 60,
        damage: 25,
        armor: 0,
        speed: 3,
        attackSpeed: 0.7,
        range: 1,
        cost: { wood: 20, stone: 0, metal: 10 },
        trainTime: 8,
        category: 'infantry',
        description: 'Glass cannon. No armor, huge damage.',
    },
    
    // Ranged
    archer: {
        name: 'Archer',
        icon: '🏹',
        maxHealth: 25,
        damage: 8,
        armor: 0,
        speed: 2,
        attackSpeed: 1.2,
        range: 8,
        cost: { wood: 15, stone: 5, metal: 0 },
        trainTime: 6,
        category: 'ranged',
        description: 'Basic ranged unit.',
        isRanged: true,
    },
    crossbowman: {
        name: 'Crossbowman',
        icon: '🎯',
        maxHealth: 30,
        damage: 15,
        armor: 1,
        speed: 1.5,
        attackSpeed: 2.0,
        range: 6,
        cost: { wood: 15, stone: 15, metal: 0 },
        trainTime: 8,
        category: 'ranged',
        description: 'Slower fire, pierces armor.',
        isRanged: true,
        armorPiercing: 2,
    },
    fireArcher: {
        name: 'Fire Archer',
        icon: '🔥',
        maxHealth: 25,
        damage: 6,
        armor: 0,
        speed: 2,
        attackSpeed: 1.5,
        range: 7,
        cost: { wood: 20, stone: 10, metal: 0 },
        trainTime: 8,
        category: 'ranged',
        description: 'Sets wood buildings on fire.',
        isRanged: true,
        causesFire: true,
    },
    javelinThrower: {
        name: 'Javelin Thrower',
        icon: '🎯',
        maxHealth: 35,
        damage: 12,
        armor: 0,
        speed: 2.2,
        attackSpeed: 1.8,
        range: 4,
        cost: { wood: 10, stone: 10, metal: 0 },
        trainTime: 5,
        category: 'ranged',
        description: 'Short range, can melee.',
        isRanged: true,
        canMelee: true,
        meleeDamage: 8,
    },
    
    // Cavalry
    scout: {
        name: 'Scout',
        icon: '🐎',
        maxHealth: 20,
        damage: 3,
        armor: 0,
        speed: 5,
        attackSpeed: 1.0,
        range: 1,
        cost: { wood: 15, stone: 10, metal: 0 },
        trainTime: 4,
        category: 'cavalry',
        description: 'Very fast. Reveals fog of war.',
        visionRange: 12,
    },
    lightCavalry: {
        name: 'Light Cavalry',
        icon: '🏇',
        maxHealth: 60,
        damage: 12,
        armor: 1,
        speed: 4,
        attackSpeed: 1.0,
        range: 1,
        cost: { wood: 0, stone: 20, metal: 10 },
        trainTime: 8,
        category: 'cavalry',
        description: 'Fast hit and run.',
        chargeBonus: 1.5, // First hit deals 50% more
    },
    knight: {
        name: 'Knight',
        icon: '🛡️',
        maxHealth: 120,
        damage: 20,
        armor: 3,
        speed: 3,
        attackSpeed: 1.2,
        range: 1,
        cost: { wood: 0, stone: 25, metal: 30 },
        trainTime: 15,
        category: 'cavalry',
        description: 'Heavy cavalry. Tramples infantry.',
        chargeBonus: 2.0,
        tramples: true,
    },
    horseArcher: {
        name: 'Horse Archer',
        icon: '🏹',
        maxHealth: 40,
        damage: 10,
        armor: 0,
        speed: 4,
        attackSpeed: 1.5,
        range: 6,
        cost: { wood: 25, stone: 20, metal: 15 },
        trainTime: 12,
        category: 'cavalry',
        description: 'Ranged while moving.',
        isRanged: true,
        canMoveAndShoot: true,
    },
    
    // Siege
    batteringRam: {
        name: 'Battering Ram',
        icon: '🪵',
        maxHealth: 150,
        damage: 50,
        armor: 2,
        speed: 0.8,
        attackSpeed: 3.0,
        range: 1,
        cost: { wood: 40, stone: 20, metal: 0 },
        trainTime: 20,
        category: 'siege',
        description: 'Destroys gates and walls. Can hide 4 infantry.',
        onlyAttacksBuildings: true,
        garrisonCapacity: 4,
        siegeDamageBonus: 3.0,
    },
    catapult: {
        name: 'Catapult',
        icon: '🎯',
        maxHealth: 80,
        damage: 40,
        armor: 0,
        speed: 0.6,
        attackSpeed: 4.0,
        range: 12,
        cost: { wood: 30, stone: 30, metal: 20 },
        trainTime: 25,
        category: 'siege',
        description: 'Area damage, destroys buildings.',
        isRanged: true,
        areaDamage: true,
        areaRadius: 2,
        siegeDamageBonus: 2.0,
    },
    siegeTower: {
        name: 'Siege Tower',
        icon: '🗼',
        maxHealth: 200,
        damage: 0,
        armor: 3,
        speed: 0.5,
        attackSpeed: 0,
        range: 0,
        cost: { wood: 60, stone: 20, metal: 0 },
        trainTime: 30,
        category: 'siege',
        description: 'Lets infantry climb over walls.',
        garrisonCapacity: 8,
        canScaleWalls: true,
    },
    trebuchet: {
        name: 'Trebuchet',
        icon: '⚙️',
        maxHealth: 60,
        damage: 80,
        armor: 0,
        speed: 0,
        attackSpeed: 6.0,
        range: 18,
        cost: { wood: 50, stone: 50, metal: 40 },
        trainTime: 40,
        category: 'siege',
        description: 'Immobile. Longest range, massive damage.',
        isRanged: true,
        mustBeStationary: true,
        setupTime: 5, // seconds to deploy
        siegeDamageBonus: 4.0,
    },
};

// ============================================
// COLORS
// ============================================
const COLORS = {
    PLAYER_1: '#4a9eff', // Blue
    PLAYER_2: '#ff4a4a', // Red
    PLAYER_3: '#4aff4a', // Green
    PLAYER_4: '#ffff4a', // Yellow
    PLAYER_5: '#ff4aff', // Magenta
    PLAYER_6: '#4affff', // Cyan
    PLAYER_7: '#ffa54a', // Orange
    PLAYER_8: '#a54aff', // Purple
    NEUTRAL: '#888888',
    
    // UI Colors
    HEALTH_HIGH: '#44ff44',
    HEALTH_MED: '#ffff44',
    HEALTH_LOW: '#ff4444',
    SELECTION: '#ffffff',
    ATTACK_RANGE: 'rgba(255, 0, 0, 0.2)',
    MOVE_INDICATOR: 'rgba(0, 255, 0, 0.5)',
};

// ============================================
// GAME STATES
// ============================================
const GAME_STATE = {
    LOADING: 'loading',
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    VICTORY: 'victory',
    DEFEAT: 'defeat',
};

const BUILD_MODE = {
    NONE: 'none',
    PLACING: 'placing',
    WALL_DRAWING: 'wall_drawing',
};

// Export for module usage (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        GAME_CONFIG,
        TERRAIN,
        TERRAIN_COLORS,
        RESOURCE_TYPE,
        BUILDINGS,
        UNITS,
        COLORS,
        GAME_STATE,
        BUILD_MODE,
    };
}
