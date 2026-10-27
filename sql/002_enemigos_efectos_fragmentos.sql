-- =====================================================================
-- 002: enemigos, efectos de habilidades, fragmentos del Cáliz,
--      despertar del Héroe y 30 habilidades nuevas (ramas Nv 1 a 3).
--      Idempotente: se puede correr más de una vez.
-- =====================================================================

-- 1) Efectos de habilidades (los interpreta el combate del juego)
--    effect_type: none | multi_hit | debuff_def | debuff_atk | buff_atk | buff_def | buff_atk_def
--                 | heal | poison | stun | lifesteal
--    effect_value: probabilidad % (stun) o porcentaje (lifesteal); effect_turns: duración
--    hits: cantidad de golpes (cada golpe usa el poder indicado y puede esquivarse por separado)
ALTER TABLE skills ADD COLUMN IF NOT EXISTS effect_type varchar(20) DEFAULT 'none';
ALTER TABLE skills ADD COLUMN IF NOT EXISTS effect_value integer DEFAULT 0;
ALTER TABLE skills ADD COLUMN IF NOT EXISTS effect_turns integer DEFAULT 0;
ALTER TABLE skills ADD COLUMN IF NOT EXISTS hits integer DEFAULT 1;

UPDATE skills SET effect_type = 'debuff_def', effect_turns = 3 WHERE id = 'warrior_tech_1' AND effect_type = 'none';
UPDATE skills SET effect_type = 'buff_atk_def', effect_turns = 4 WHERE id = 'warrior_magic_1' AND effect_type = 'none';

-- 2) Fragmentos del Cáliz obtenidos (ids de los jefes vencidos)
ALTER TABLE player_saves ADD COLUMN IF NOT EXISTS fragments jsonb DEFAULT '[]';

-- 3) Clases: fragmentos necesarios y forma de desbloqueo
--    unlock_mode: evolution (se elige en el menú) | event (la da la historia, ej. Héroe)
ALTER TABLE classes ADD COLUMN IF NOT EXISTS req_fragments integer DEFAULT 0;
ALTER TABLE classes ADD COLUMN IF NOT EXISTS unlock_mode varchar(20) DEFAULT 'evolution';
UPDATE classes SET req_fragments = tier WHERE tier BETWEEN 1 AND 3 AND unlock_mode = 'evolution' AND req_fragments = 0;
-- El Héroe despierta en la pelea contra el jefe final si nunca cambiaste de clase
UPDATE classes SET unlock_mode = 'event', req_level = 1, req_fragments = 0,
       description = 'Despierta en la batalla final si llegaste hasta ahí sin cambiar nunca de clase.'
 WHERE id = 'heroe';

-- 4) Catálogo de enemigos
--    trait: none | double_attack | poison_attack | physical_resist | regen | tp_steal
--    trait_value: % del efecto (veneno = daño por turno en % de su ataque, regen = % de vida, etc.)
CREATE TABLE IF NOT EXISTS enemies (
    id varchar(50) PRIMARY KEY,
    name varchar(100) NOT NULL,
    description text,
    level integer NOT NULL DEFAULT 1,
    max_hp integer NOT NULL DEFAULT 30,
    attack integer NOT NULL DEFAULT 10,
    defense integer NOT NULL DEFAULT 0,
    evasion real NOT NULL DEFAULT 5,
    crit_chance real NOT NULL DEFAULT 3,
    xp_reward integer NOT NULL DEFAULT 10,
    trait varchar(30) DEFAULT 'none',
    trait_value integer DEFAULT 0,
    zone_id varchar(50),
    is_boss boolean DEFAULT false,
    is_final_boss boolean DEFAULT false,
    drops_fragment boolean DEFAULT false,
    sprite text,
    created_at timestamp DEFAULT now()
);

-- Enemigos del Bosque Susurrante (Acto I). El resto de las zonas llega en la fase 2.
INSERT INTO enemies (id, name, description, level, max_hp, attack, defense, evasion, crit_chance, xp_reward, trait, trait_value, zone_id, is_boss, drops_fragment) VALUES
('slime', 'Slime', 'Gelatina verde y lenta. El enemigo de todo principiante.', 1, 34, 17, 1, 3, 2, 14, 'none', 0, 'bosque_susurrante', false, false),
('hongo_saltarin', 'Hongo saltarín', 'Salta todo el tiempo: es difícil de pegarle.', 2, 30, 19, 2, 28, 5, 20, 'none', 0, 'bosque_susurrante', false, false),
('lobo_sarnoso', 'Lobo sarnoso', 'Flaco y rabioso. Muerde dos veces seguidas.', 3, 46, 15, 3, 8, 8, 28, 'double_attack', 0, 'bosque_susurrante', false, false),
('rey_gelatino', 'Rey Gelatino', 'El ex rey de Moco. Se regenera cada turno.', 5, 190, 26, 5, 3, 6, 160, 'regen', 5, 'bosque_susurrante', true, true)
ON CONFLICT (id) DO NOTHING;

-- 5) Habilidades nuevas. Nv de rama 1 = iniciales, 2 y 3 = generales (sin clase) + exclusivas.
INSERT INTO skills (id, name, description, class_type, skill_type, mp_cost, tp_cost, tp_generated, power, scaling_stat,
                    required_branch_level, required_class_id, effect_type, effect_value, effect_turns, hits) VALUES
-- ---------- GUERRERO ----------
('warrior_tech_2', 'Doble Tajo', 'Dos cortes rápidos seguidos.', 'guerrero', 'tecnica', 0, 40, 10, 9, 'fuerza', 2, NULL, 'multi_hit', 0, 0, 2),
('warrior_magic_2', 'Piel de Hierro', 'Endurece el cuerpo y sube la defensa por 3 turnos.', 'guerrero', 'magia', 25, 0, 15, 8, 'fuerza', 2, NULL, 'buff_def', 0, 3, 1),
('warrior_esc_1', 'Muro de Escudos', 'Postura defensiva del Escudero: mucha defensa por 2 turnos.', 'guerrero', 'tecnica', 0, 35, 20, 14, 'fuerza', 2, 'escudero', 'buff_def', 0, 2, 1),
('warrior_tech_3', 'Golpe Sísmico', 'Golpea el suelo con fuerza; puede aturdir al enemigo.', 'guerrero', 'tecnica', 0, 60, 5, 22, 'fuerza', 3, NULL, 'stun', 30, 1, 1),
('warrior_magic_3', 'Furia Ancestral', 'Despierta la furia del Linaje del Yunque: más ataque por 3 turnos.', 'guerrero', 'magia', 40, 0, 20, 14, 'fuerza', 3, NULL, 'buff_atk', 0, 3, 1),
('warrior_cab_1', 'Carga del Caballero', 'Embestida que deja al enemigo con menos ataque.', 'guerrero', 'tecnica', 0, 55, 10, 26, 'fuerza', 3, 'caballero', 'debuff_atk', 0, 3, 1),
('warrior_mdb_1', 'Filo Arcano', 'Corte imbuido en magia: ignora la mitad de la defensa.', 'guerrero', 'magia', 35, 0, 10, 22, 'fuerza', 3, 'mago_de_batalla', 'none', 0, 0, 1),
('warrior_due_1', 'Estocada Triple', 'Tres estocadas veloces del Duelista.', 'guerrero', 'tecnica', 0, 50, 10, 12, 'agilidad', 3, 'duelista', 'multi_hit', 0, 0, 3),
-- ---------- MAGO ----------
('mage_basic', 'Chispa', 'Una chispa mágica. El ataque básico del mago.', 'mago', 'basico', 0, 0, 20, 9, 'magia', 1, NULL, 'none', 0, 0, 1),
('mage_tech_1', 'Bastón Giratorio', 'Golpe con el bastón que puede aturdir.', 'mago', 'tecnica', 0, 30, 10, 8, 'magia', 1, NULL, 'stun', 25, 1, 1),
('mage_magic_1', 'Bola de Fuego', 'Quema al enemigo y lo deja ardiendo 3 turnos.', 'mago', 'magia', 20, 0, 10, 16, 'magia', 1, NULL, 'poison', 0, 3, 1),
('mage_magic_2', 'Rayo Encadenado', 'Dos descargas eléctricas seguidas.', 'mago', 'magia', 30, 0, 10, 11, 'magia', 2, NULL, 'multi_hit', 0, 0, 2),
('mage_magic_3', 'Curación Menor', 'Recupera vida con la luz del Linaje del Astro.', 'mago', 'magia', 25, 0, 10, 14, 'magia', 2, NULL, 'heal', 0, 0, 1),
('mage_apr_1', 'Escudo Arcano', 'Barrera del Aprendiz: más defensa por 3 turnos.', 'mago', 'magia', 30, 0, 15, 16, 'magia', 2, 'aprendiz', 'buff_def', 0, 3, 1),
('mage_magic_4', 'Meteoro', 'Hace caer una roca ardiente del cielo.', 'mago', 'magia', 50, 0, 10, 32, 'magia', 3, NULL, 'none', 0, 0, 1),
('mage_tech_2', 'Toque Vampírico', 'Roba vida del enemigo al golpear.', 'mago', 'tecnica', 0, 40, 10, 14, 'magia', 3, NULL, 'lifesteal', 40, 0, 1),
('mage_tem_1', 'Luz Sagrada', 'La fe del Templario cura heridas profundas.', 'mago', 'magia', 40, 0, 10, 22, 'magia', 3, 'templario', 'heal', 0, 0, 1),
('mage_hec_1', 'Tormenta Arcana', 'Tres rayos arcanos del Hechicero.', 'mago', 'magia', 60, 0, 10, 15, 'magia', 3, 'hechicero', 'multi_hit', 0, 0, 3),
('mage_bru_1', 'Maldición Sombría', 'Pacto oscuro: veneno fuerte por 4 turnos.', 'mago', 'magia', 35, 0, 15, 14, 'magia', 3, 'brujo_sombrio', 'poison', 0, 4, 1),
-- ---------- ASESINO ----------
('rogue_basic', 'Puñalada', 'Golpe rápido con daga; genera más PT.', 'asesino', 'basico', 0, 0, 25, 8, 'agilidad', 1, NULL, 'none', 0, 0, 1),
('rogue_tech_1', 'Corte Rápido', 'Dos cortes antes de que el enemigo reaccione.', 'asesino', 'tecnica', 0, 25, 10, 7, 'agilidad', 1, NULL, 'multi_hit', 0, 0, 2),
('rogue_magic_1', 'Bomba de Humo', 'Ciega al enemigo: le baja el ataque 2 turnos.', 'asesino', 'magia', 20, 0, 15, 6, 'agilidad', 1, NULL, 'debuff_atk', 0, 2, 1),
('rogue_tech_2', 'Daga Envenenada', 'El veneno sigue haciendo daño 3 turnos.', 'asesino', 'tecnica', 0, 35, 10, 9, 'agilidad', 2, NULL, 'poison', 0, 3, 1),
('rogue_magic_2', 'Paso Sombrío', 'Se mueve entre las sombras: más ataque por 2 turnos.', 'asesino', 'magia', 25, 0, 25, 10, 'agilidad', 2, NULL, 'buff_atk', 0, 2, 1),
('rogue_rat_1', 'Golpe Bajo', 'Truco sucio del Ratero que puede aturdir.', 'asesino', 'tecnica', 0, 30, 10, 12, 'agilidad', 2, 'ratero', 'stun', 35, 1, 1),
('rogue_tech_3', 'Danza de Cuchillas', 'Tres cuchilladas en un remolino.', 'asesino', 'tecnica', 0, 55, 10, 11, 'agilidad', 3, NULL, 'multi_hit', 0, 0, 3),
('rogue_magic_3', 'Sangría', 'Cada herida devuelve vida al asesino.', 'asesino', 'magia', 35, 0, 10, 16, 'agilidad', 3, NULL, 'lifesteal', 35, 0, 1),
('rogue_mer_1', 'Golpe Mercenario', 'Un golpe caro, pero que vale cada moneda.', 'asesino', 'tecnica', 0, 50, 10, 28, 'agilidad', 3, 'mercenario', 'none', 0, 0, 1),
('rogue_ilu_1', 'Ilusión Aturdidora', 'Una ilusión que confunde al enemigo.', 'asesino', 'magia', 40, 0, 10, 14, 'agilidad', 3, 'ilusionista', 'stun', 50, 1, 1),
('rogue_ase_1', 'Ejecución', 'El golpe perfecto del Asesino.', 'asesino', 'tecnica', 0, 60, 5, 34, 'agilidad', 3, 'asesino', 'none', 0, 0, 1)
ON CONFLICT (id) DO NOTHING;
