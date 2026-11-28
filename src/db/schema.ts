import { pgTable, text, integer, smallint, timestamp, serial, varchar, jsonb, boolean, real, unique } from 'drizzle-orm/pg-core';
import type { EnemyMove } from '../lib/enemyMoves';

// ==========================================
// 1. TIPOS E ÍTEMS
// ==========================================
export const itemTypes = pgTable('item_types', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
});

// Alias por compatibilidad
export const typesTable = itemTypes;

export const itemsTable = pgTable('items', {
  id: varchar('id', { length: 36 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  typeId: integer('type_id').references(() => itemTypes.id),
  value: integer('value').default(0),
  description: text('description'),
  image: text('image'),
  atk: integer('atk').default(0),
  def: integer('def').default(0),
  fuerza: integer('fuerza').default(0),
  mente: integer('mente').default(0),
  agilidad: integer('agilidad').default(0),
  hp: integer('hp').default(0),
  mp: integer('mp').default(0),
  passiveEffect: text('passive_effect'),
  // weapon | shield | head | chest | legs | feet | accessory | none
  equipSlot: varchar('equip_slot', { length: 20 }).default('none'),
  // fuerza | magia | agilidad (solo armas)
  scalingStat: varchar('scaling_stat', { length: 20 }),
  requiredLevel: integer('required_level').default(1),
  createdAt: timestamp('created_at').defaultNow(),
});

export const items = itemsTable;

// ==========================================
// 2. USUARIOS
// ==========================================
export const usersTable = pgTable('users', {
  id: serial('id').primaryKey(),
  googleId: varchar('google_id', { length: 255 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }),
  avatarUrl: text('avatar_url'),
  isBlocked: boolean('is_blocked').default(false), // Estado de bloqueo para el Backoffice
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const users = usersTable;

// ==========================================
// 3. DATOS DE GUARDADO DEL JUGADOR (EXTENDIDO)
// ==========================================
export const playerSavesTable = pgTable('player_saves', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => usersTable.id, { onDelete: 'cascade' }),
  // Partida 1, 2 o 3: cada usuario puede tener hasta 3 partidas
  slot: smallint('slot').notNull().default(1),
  
  // Nivel general y experiencia
  level: integer('level').default(1),
  experience: integer('experience').default(0),
  
  // Atributos directos e independientes
  fuerza: integer('fuerza').default(10),
  magia: integer('magia').default(10),       // Actúa como la estadística Mente
  agilidad: integer('agilidad').default(10),
  statPoints: integer('stat_points').default(0),
  
  // Posición e inventario
  positionX: integer('position_x').default(0),
  positionY: integer('position_y').default(0),
  inventoryData: jsonb('inventory_data').default([]),

  // === SISTEMA DE CLASES Y NIVELES DE RAMA ===
  currentClassId: varchar('current_class_id', { length: 50 }).default('marginado'),
  
  warriorLevel: integer('warrior_level').default(1),
  warriorExp: integer('warrior_exp').default(0),
  
  mageLevel: integer('mage_level').default(1),
  mageExp: integer('mage_exp').default(0),
  
  assassinLevel: integer('assassin_level').default(1),
  assassinExp: integer('assassin_exp').default(0),

  // Puntos de Técnica (se conservan entre combates, tope 200)
  currentTp: integer('current_tp').default(0),

  // Fragmentos del Cáliz obtenidos (ids de jefes vencidos)
  fragments: jsonb('fragments').default([]),
  equipment: jsonb('equipment').default({}),
  gold: integer('gold').default(60),
  storyFlags: jsonb('story_flags').default({}),
  bestiary: jsonb('bestiary').default({}),
  quests: jsonb('quests').default({}),

  updatedAt: timestamp('updated_at').defaultNow(),
}, (t) => [unique('player_saves_user_slot_unique').on(t.userId, t.slot)]);

export const playerSaves = playerSavesTable;

// ==========================================
// 4. CATÁLOGO GLOBAL DE HABILIDADES (GESTIONADO EN BACKOFFICE)
// ==========================================
export const skillsTable = pgTable('skills', {
  id: varchar('id', { length: 50 }).primaryKey(), // Ej: 'basico_guerrero', 'corte_sombra'
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  classType: varchar('class_type', { length: 20 }).notNull(), // 'guerrero' | 'mago' | 'asesino'
  skillType: varchar('skill_type', { length: 20 }).notNull(), // 'basico' | 'tecnica' | 'magia' | 'ulti'
  
  // Costos y Recompensas
  mpCost: integer('mp_cost').default(0),
  tpCost: integer('tp_cost').default(0),
  tpGenerated: integer('tp_generated').default(10),
  
  // Escalado y Poder
  power: integer('power').default(10),
  scalingStat: varchar('scaling_stat', { length: 20 }).default('fuerza'), // 'fuerza' | 'magia' | 'agilidad'
  
  // Requisitos: nivel de la rama y clase exclusiva (null = habilidad general)
  requiredBranchLevel: integer('required_branch_level').default(1),
  requiredClassId: varchar('required_class_id', { length: 50 }),
  // Árbol: habilidad de la rama que hay que tener a cierto nivel antes (null = ninguna)
  requiredSkillId: varchar('required_skill_id', { length: 50 }),
  requiredSkillLevel: integer('required_skill_level').default(2),

  // Efecto en combate: none | multi_hit | debuff_def | debuff_atk | buff_atk | buff_def | buff_atk_def | heal | poison | stun | lifesteal
  effectType: varchar('effect_type', { length: 20 }).default('none'),
  effectValue: integer('effect_value').default(0), // % de probabilidad (stun) o porcentaje (lifesteal)
  effectTurns: integer('effect_turns').default(0),
  hits: integer('hits').default(1),

  // Tipo de habilidad y efectos combinables (sql/006)
  // ofensiva | estado | potenciacion | recuperacion
  category: varchar('category', { length: 20 }).default('ofensiva'),
  // [{ type: 'veneno', value: 9, turns: 3 }, ...]
  effects: jsonb('effects').$type<{ type: string; value?: number; turns?: number }[]>().default([]),
  // Tipo de daño (src/lib/elements.ts). null = neutro
  element: varchar('element', { length: 20 }),

  icon: text('icon'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const skills = skillsTable;

// ==========================================
// 5. NIVELES Y USOS DE HABILIDADES DEL JUGADOR
// ==========================================
export const playerSkillsTable = pgTable('player_skills', {
  id: serial('id').primaryKey(),
  playerSaveId: integer('player_save_id')
    .notNull()
    .references(() => playerSavesTable.id, { onDelete: 'cascade' }),
  skillId: varchar('skill_id', { length: 50 })
    .notNull()
    .references(() => skillsTable.id, { onDelete: 'cascade' }),
  currentLevel: integer('current_level').default(1), // Subida de Nivel 1 a 3
  useCount: integer('use_count').default(0),         // Usos acumulados en el nivel actual
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const playerSkills = playerSkillsTable;

// ==========================================
// 6. MOVIMIENTOS EQUIPADOS POR EL JUGADOR
// ==========================================
export const playerEquippedSkillsTable = pgTable('player_equipped_skills', {
  id: serial('id').primaryKey(),
  playerSaveId: integer('player_save_id')
    .notNull()
    .references(() => playerSavesTable.id, { onDelete: 'cascade' })
    .unique(),
    
  // Slot único de Ataque Básico (Obligatorio)
  equippedBasicId: varchar('equipped_basic_id', { length: 50 })
    .notNull()
    .references(() => skillsTable.id),

  // Slots iniciales (Disponibles desde Nivel 1)
  equippedTechnique1Id: varchar('equipped_technique_1_id', { length: 50 })
    .notNull()
    .references(() => skillsTable.id),
  equippedMagic1Id: varchar('equipped_magic_1_id', { length: 50 })
    .notNull()
    .references(() => skillsTable.id),

  // Slots secundarios (Se desbloquean al subir de nivel, nulos al inicio)
  equippedTechnique2Id: varchar('equipped_technique_2_id', { length: 50 })
    .references(() => skillsTable.id),
  equippedMagic2Id: varchar('equipped_magic_2_id', { length: 50 })
    .references(() => skillsTable.id),
  equippedTechnique3Id: varchar('equipped_technique_3_id', { length: 50 })
    .references(() => skillsTable.id),
  equippedMagic3Id: varchar('equipped_magic_3_id', { length: 50 })
    .references(() => skillsTable.id),
  equippedTechnique4Id: varchar('equipped_technique_4_id', { length: 50 })
    .references(() => skillsTable.id),
  equippedMagic4Id: varchar('equipped_magic_4_id', { length: 50 })
    .references(() => skillsTable.id),

  updatedAt: timestamp('updated_at').defaultNow(),
});

export const playerEquippedSkills = playerEquippedSkillsTable;

// ==========================================
// 7. CATÁLOGO DE CLASES (EVOLUCIONES)
// ==========================================
// tier: 0 = Marginado, 1 = primera evolución, 2 = segunda, 3 = final
// passive_stat: hp_pct | mp_pct | atk_pct | def_pct | magic_pct | crit | evasion | tp_gain_pct | all_pct
export const classesTable = pgTable('classes', {
  id: varchar('id', { length: 50 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  tier: integer('tier').notNull().default(1),
  parentClassId: varchar('parent_class_id', { length: 50 }),
  focusBranch: varchar('focus_branch', { length: 20 }), // 'guerrero' | 'mago' | 'asesino'
  isSecret: boolean('is_secret').default(false),

  passiveName: varchar('passive_name', { length: 100 }),
  passiveDescription: text('passive_description'),
  passiveStat: varchar('passive_stat', { length: 30 }),
  passiveValue: integer('passive_value').default(0),

  reqLevel: integer('req_level').default(1),
  reqBranchLevel: integer('req_branch_level').default(1),
  reqFuerza: integer('req_fuerza').default(0),
  reqMagia: integer('req_magia').default(0),
  reqAgilidad: integer('req_agilidad').default(0),
  reqFragments: integer('req_fragments').default(0),
  unlockMode: varchar('unlock_mode', { length: 20 }).default('evolution'), // evolution | event

  icon: text('icon'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const classes = classesTable;

// ==========================================
// 8. CATÁLOGO DE ENEMIGOS
// ==========================================
// trait: none | double_attack | poison_attack | physical_resist | regen | tp_steal
export const enemiesTable = pgTable('enemies', {
  id: varchar('id', { length: 50 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  level: integer('level').notNull().default(1),
  maxHp: integer('max_hp').notNull().default(30),
  attack: integer('attack').notNull().default(10),
  defense: integer('defense').notNull().default(0),
  evasion: real('evasion').notNull().default(5),
  critChance: real('crit_chance').notNull().default(3),
  xpReward: integer('xp_reward').notNull().default(10),
  trait: varchar('trait', { length: 30 }).default('none'),
  traitValue: integer('trait_value').default(0),
  zoneId: varchar('zone_id', { length: 50 }),
  isBoss: boolean('is_boss').default(false),
  isFinalBoss: boolean('is_final_boss').default(false),
  dropsFragment: boolean('drops_fragment').default(false),
  sprite: text('sprite'),
  goldReward: integer('gold_reward').default(5),
  // Bestiario: familia y cuántas victorias hacen falta para dominarlo (+% de daño a su familia)
  family: varchar('family', { length: 20 }).default('bestia'),
  masteryKills: integer('mastery_kills').default(10),
  masteryBonus: integer('mastery_bonus').default(10),
  // Movimientos especiales (ver src/lib/enemyMoves.ts) y males a los que es inmune
  moves: jsonb('moves').$type<EnemyMove[]>().notNull().default([]),
  immunities: jsonb('immunities').$type<string[]>().notNull().default([]),
  // Tipos de daño que le pegan +50% (src/lib/elements.ts)
  weaknesses: jsonb('weaknesses').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow(),
});

export const enemies = enemiesTable;

// Botín: qué ítems suelta cada enemigo
export const enemyDropsTable = pgTable('enemy_drops', {
  enemyId: varchar('enemy_id', { length: 50 }).notNull().references(() => enemiesTable.id, { onDelete: 'cascade' }),
  itemId: varchar('item_id', { length: 36 }).notNull().references(() => itemsTable.id, { onDelete: 'cascade' }),
  chance: integer('chance').notNull().default(50),
  minQty: integer('min_qty').notNull().default(1),
  maxQty: integer('max_qty').notNull().default(1),
});

// ==========================================
// MISIONES
// ==========================================
export const questsTable = pgTable('quests', {
  id: varchar('id', { length: 50 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  giver: varchar('giver', { length: 50 }).notNull(),
  description: text('description'),
  offerText: text('offer_text'),
  progressText: text('progress_text'),
  completeText: text('complete_text'),
  objective: varchar('objective', { length: 20 }).notNull().default('kill'), // kill | collect
  targetId: varchar('target_id', { length: 50 }).notNull(),
  amount: integer('amount').notNull().default(1),
  rewardGold: integer('reward_gold').default(0),
  rewardXp: integer('reward_xp').default(0),
  rewardItemId: varchar('reward_item_id', { length: 36 }),
  rewardItemQty: integer('reward_item_qty').default(1),
  requiredQuestId: varchar('required_quest_id', { length: 50 }),
  minLevel: integer('min_level').default(1),
  sortOrder: integer('sort_order').default(0),
});

// ==========================================
// TIENDAS
// ==========================================
export const shopsTable = pgTable('shops', {
  id: varchar('id', { length: 50 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  keeper: varchar('keeper', { length: 100 }),
  greeting: text('greeting'),
  classFocus: varchar('class_focus', { length: 20 }), // guerrero | mago | asesino | null (general)
  sortOrder: integer('sort_order').default(0),
});

export const shopItemsTable = pgTable('shop_items', {
  shopId: varchar('shop_id', { length: 50 }).notNull().references(() => shopsTable.id, { onDelete: 'cascade' }),
  itemId: varchar('item_id', { length: 36 }).notNull().references(() => itemsTable.id, { onDelete: 'cascade' }),
  price: integer('price'), // null = valor del ítem
  sortOrder: integer('sort_order').default(0),
});
