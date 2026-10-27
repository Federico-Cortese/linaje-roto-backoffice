-- =====================================================================
-- 004: oro, banderas de historia, tiendas de Raíz Baja, botín de oro de
-- los enemigos, balance del Bosque y habilidades con identidad por rama.
-- Idempotente: se puede correr más de una vez.
-- =====================================================================

-- ---------- Partida ----------
ALTER TABLE player_saves ADD COLUMN IF NOT EXISTS gold integer DEFAULT 60;
-- Banderas de historia: {"map": "raiz_baja", "intro_done": true, "defeated": ["rey_gelatino"], ...}
ALTER TABLE player_saves ADD COLUMN IF NOT EXISTS story_flags jsonb DEFAULT '{}';

-- ---------- Enemigos: oro ----------
ALTER TABLE enemies ADD COLUMN IF NOT EXISTS gold_reward integer DEFAULT 5;

-- Balance del Bosque Susurrante (la defensa ahora reduce en porcentaje, no resta fijo)
UPDATE enemies SET attack = 22, gold_reward = 6  WHERE id = 'slime';
UPDATE enemies SET attack = 24, gold_reward = 9  WHERE id = 'hongo_saltarin';
UPDATE enemies SET attack = 19, gold_reward = 12 WHERE id = 'lobo_sarnoso';
UPDATE enemies SET attack = 32, gold_reward = 80 WHERE id = 'rey_gelatino';

-- ---------- Tiendas ----------
CREATE TABLE IF NOT EXISTS shops (
    id varchar(50) PRIMARY KEY,
    name varchar(100) NOT NULL,
    keeper varchar(100),           -- quién atiende (nombre del NPC)
    greeting text,                 -- lo que dice al hablarle
    class_focus varchar(20),       -- guerrero | mago | asesino | NULL (general)
    sort_order integer DEFAULT 0
);

CREATE TABLE IF NOT EXISTS shop_items (
    shop_id varchar(50) NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    item_id varchar(36) NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    price integer,                 -- NULL = el valor del ítem
    sort_order integer DEFAULT 0,
    PRIMARY KEY (shop_id, item_id)
);

INSERT INTO shops (id, name, keeper, greeting, class_focus, sort_order) VALUES
('almacen_mirta', 'Almacén de Doña Mirta', 'Doña Mirta', '¡Pasá, pasá! Pociones frescas, de las que no explotan. Casi nunca.', NULL, 1),
('forja_orvan', 'Forja de Maese Orvan', 'Maese Orvan', '¡¿QUÉ NECESITÁS?! Perdón, es el martillo. Acá hay acero para el Linaje del Yunque.', 'guerrero', 2),
('torre_fen', 'Rincón Arcano de Fen', 'Fen', 'Me echaron del Archivo, pero me llevé las mejores varas. Shh.', 'mago', 3),
('callejon_nilo', 'El Callejón de Nilo', 'Nilo', 'No me viste. No te vendí nada. Ahora, ¿qué vas a llevar?', 'asesino', 4)
ON CONFLICT (id) DO NOTHING;

INSERT INTO shop_items (shop_id, item_id, sort_order)
SELECT v.shop_id, v.item_id, v.ord FROM (VALUES
  ('almacen_mirta', 'pocion_vida', 1), ('almacen_mirta', 'pocion_mana', 2), ('almacen_mirta', 'elixir', 3),
  ('almacen_mirta', 'botas_gastadas', 4), ('almacen_mirta', 'pantalon_cuero', 5), ('almacen_mirta', 'anillo_vigor', 6),
  ('forja_orvan', 'hacha_lenador', 1), ('forja_orvan', 'espada_hierro', 2), ('forja_orvan', 'mandoble_yunque', 3),
  ('forja_orvan', 'escudo_madera', 4), ('forja_orvan', 'escudo_hierro', 5), ('forja_orvan', 'casco_hierro', 6),
  ('forja_orvan', 'cota_malla', 7), ('forja_orvan', 'grebas_hierro', 8), ('forja_orvan', 'amuleto_colmillo', 9),
  ('torre_fen', 'baston_aprendiz', 1), ('torre_fen', 'vara_cristal', 2), ('torre_fen', 'baston_astral', 3),
  ('torre_fen', 'tunica_arcana', 4), ('torre_fen', 'anillo_mente', 5), ('torre_fen', 'pocion_mana', 6), ('torre_fen', 'anillo_caliz', 7),
  ('callejon_nilo', 'daga_gastada', 1), ('callejon_nilo', 'dagas_gemelas', 2), ('callejon_nilo', 'arco_niebla', 3),
  ('callejon_nilo', 'capucha_cuero', 4), ('callejon_nilo', 'botas_viento', 5), ('callejon_nilo', 'colgante_pluma', 6)
) AS v(shop_id, item_id, ord)
WHERE EXISTS (SELECT 1 FROM items i WHERE i.id = v.item_id)
ON CONFLICT (shop_id, item_id) DO NOTHING;

-- ---------- Habilidades con identidad por rama ----------
-- Mago: las técnicas sostienen el maná y potencian la magia.
UPDATE skills SET name = 'Golpe Canalizador', power = 8, tp_cost = 25, tp_generated = 10,
  effect_type = 'mana_drain', effect_value = 60, effect_turns = 0, hits = 1,
  description = 'Un bastonazo que absorbe energía: recuperás maná según el daño que hacés.'
  WHERE id = 'mage_tech_1';
UPDATE skills SET name = 'Sifón Arcano', power = 16, tp_cost = 40, tp_generated = 10,
  effect_type = 'mana_drain', effect_value = 100, effect_turns = 0, hits = 1,
  description = 'Le arranca la magia al enemigo: recuperás tanto maná como daño hacés.'
  WHERE id = 'mage_tech_2';

INSERT INTO skills (id, name, description, class_type, skill_type, mp_cost, tp_cost, tp_generated, power, scaling_stat,
                    required_branch_level, required_class_id, effect_type, effect_value, effect_turns, hits) VALUES
('mage_tech_med', 'Meditación', 'Respirás hondo y el maná vuelve. Recupera un porcentaje de tu maná máximo.', 'mago', 'tecnica', 0, 20, 0, 0, 'magia', 1, NULL, 'mp_restore', 30, 0, 1),
('mage_tech_conc', 'Concentración Arcana', 'Enfocás tu linaje roto: tus magias hacen más daño por unos turnos.', 'mago', 'tecnica', 0, 35, 0, 0, 'magia', 2, NULL, 'buff_magic', 35, 3, 1)
ON CONFLICT (id) DO NOTHING;

-- Asesino: técnicas letales y magias para esquivar y criticar.
UPDATE skills SET power = 10 WHERE id = 'rogue_tech_1';
UPDATE skills SET power = 13 WHERE id = 'rogue_tech_2';
UPDATE skills SET power = 14 WHERE id = 'rogue_tech_3';
UPDATE skills SET power = 32 WHERE id = 'rogue_mer_1';
UPDATE skills SET power = 40 WHERE id = 'rogue_ase_1';
UPDATE skills SET effect_type = 'buff_evasion', effect_value = 25, effect_turns = 2, power = 0, tp_generated = 15,
  description = 'Una nube de humo: te vuelve difícil de golpear por unos turnos.'
  WHERE id = 'rogue_magic_1';
UPDATE skills SET effect_type = 'buff_crit', effect_value = 30, effect_turns = 3, power = 0, tp_generated = 20,
  description = 'Te movés entre sombras buscando el punto débil: más probabilidad de crítico.'
  WHERE id = 'rogue_magic_2';
UPDATE skills SET name = 'Velo de Sombras', effect_type = 'buff_evasion_crit', effect_value = 20, effect_turns = 3, power = 0, mp_cost = 35, tp_generated = 15,
  description = 'La Niebla te envuelve: más evasión y más crítico a la vez.'
  WHERE id = 'rogue_magic_3';

-- Guerrero: técnicas ofensivas (ya lo eran) y magias que lo potencian.
UPDATE skills SET description = 'Un grito del Linaje del Yunque: más ataque y defensa por varios turnos.' WHERE id = 'warrior_magic_1';
UPDATE skills SET power = 12 WHERE id = 'warrior_tech_2';
