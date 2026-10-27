-- =====================================================================
-- 003: ítems equipables. Idempotente: se puede correr más de una vez.
-- =====================================================================

-- equip_slot: none | weapon (cualquier mano) | shield (mano izquierda) | head | chest | legs | feet | accessory
-- scaling_stat (armas): fuerza | magia | agilidad. El ataque del arma suma completo a las
--   habilidades que escalan con esa estadística y la mitad al resto.
-- Pociones/consumibles: hp y mp = cuánto curan. Equipables: hp y mp = bonus al máximo.
ALTER TABLE items ADD COLUMN IF NOT EXISTS equip_slot varchar(20) DEFAULT 'none';
ALTER TABLE items ADD COLUMN IF NOT EXISTS scaling_stat varchar(20);
ALTER TABLE items ADD COLUMN IF NOT EXISTS required_level integer DEFAULT 1;

-- Equipo puesto: { "main_hand": "<item_id>", "off_hand": ..., "head", "chest", "legs", "feet", "accessory_1", "accessory_2" }
ALTER TABLE player_saves ADD COLUMN IF NOT EXISTS equipment jsonb DEFAULT '{}';

-- Tipos que faltan
INSERT INTO item_types (name) SELECT 'Escudo' WHERE NOT EXISTS (SELECT 1 FROM item_types WHERE name = 'Escudo');

-- Los ítems que ya estaban cargados
UPDATE items SET equip_slot = 'legs'  WHERE name ILIKE '%greba%'    AND equip_slot = 'none';
UPDATE items SET equip_slot = 'head'  WHERE name ILIKE '%casco%'    AND equip_slot = 'none';
UPDATE items SET equip_slot = 'chest' WHERE name ILIKE '%armadura%' AND equip_slot = 'none';

-- Catálogo nuevo. type_id por nombre de tipo para no depender de los ids.
INSERT INTO items (id, name, type_id, value, description, atk, def, fuerza, mente, agilidad, hp, mp, equip_slot, scaling_stat, required_level)
SELECT v.id, v.name, (SELECT id FROM item_types WHERE name = v.tipo LIMIT 1), v.value, v.description,
       v.atk, v.def, v.fuerza, v.mente, v.agilidad, v.hp, v.mp, v.slot, v.scaling, v.lvl
FROM (VALUES
  -- Armas de Fuerza
  ('espada_oxidada',   'Espada oxidada',       'Arma', 10,  'Vieja pero filosa.',                       4, 0, 0, 0, 0, 0, 0, 'weapon', 'fuerza', 1),
  ('hacha_lenador',    'Hacha de leñador',     'Arma', 60,  'Pesada y confiable.',                      8, 0, 1, 0, 0, 0, 0, 'weapon', 'fuerza', 4),
  ('espada_hierro',    'Espada de hierro',     'Arma', 150, 'La espada de los soldados de Muralta.',    12, 0, 2, 0, 0, 0, 0, 'weapon', 'fuerza', 8),
  ('mandoble_yunque',  'Mandoble del Yunque',  'Arma', 400, 'Forjado con el Linaje del Yunque.',        18, 0, 3, 0, 0, 20, 0, 'weapon', 'fuerza', 14),
  -- Armas de Magia
  ('baston_aprendiz',  'Bastón de aprendiz',   'Arma', 10,  'Un palo con buenas intenciones.',           3, 0, 0, 1, 0, 0, 10, 'weapon', 'magia', 1),
  ('vara_cristal',     'Vara de cristal',      'Arma', 120, 'El cristal amplifica la magia.',            7, 0, 0, 2, 0, 0, 20, 'weapon', 'magia', 6),
  ('baston_astral',    'Bastón astral',        'Arma', 380, 'Guarda un pedazo del Linaje del Astro.',    12, 0, 0, 4, 0, 0, 30, 'weapon', 'magia', 12),
  -- Armas de Agilidad
  ('daga_gastada',     'Daga gastada',         'Arma', 10,  'Rápida y fácil de esconder.',            3, 0, 0, 0, 1, 0, 0, 'weapon', 'agilidad', 1),
  ('dagas_gemelas',    'Dagas gemelas',        'Arma', 110, 'Una para cada mano.',                   6, 0, 0, 0, 2, 0, 0, 'weapon', 'agilidad', 5),
  ('arco_niebla',      'Arco de la Niebla',    'Arma', 320, 'Sus flechas no hacen ruido.',            10, 0, 0, 0, 3, 0, 0, 'weapon', 'agilidad', 10),
  -- Escudos (mano izquierda)
  ('escudo_madera',    'Escudo de madera',     'Escudo', 20,  'Mejor que nada.',                                           0, 3, 0, 0, 0, 0, 0, 'shield', NULL, 1),
  ('escudo_hierro',    'Escudo de hierro',     'Escudo', 180, 'Aguanta golpes de verdad.',                                 0, 7, 0, 0, 0, 20, 0, 'shield', NULL, 8),
  -- Cabeza
  ('capucha_cuero',    'Capucha de cuero',     'Armadura', 15,  'Para pasar desapercibido.',                               0, 1, 0, 0, 1, 0, 0, 'head', NULL, 1),
  ('casco_hierro',     'Casco de hierro',      'Armadura', 120, 'Protege la cabeza, y algo de orgullo.',                   0, 3, 0, 0, 0, 15, 0, 'head', NULL, 6),
  -- Torso
  ('tunica_lino',      'Túnica de lino',       'Armadura', 15,  'Ropa de trabajo de Raíz Baja.',                           0, 2, 0, 0, 0, 0, 0, 'chest', NULL, 1),
  ('cota_malla',       'Cota de malla',        'Armadura', 200, 'Pesa, pero salva vidas.',                                 0, 5, 0, 0, 0, 20, 0, 'chest', NULL, 6),
  ('tunica_arcana',    'Túnica arcana',        'Armadura', 200, 'Bordada con runas del Archivo.',                          0, 3, 0, 2, 0, 0, 20, 'chest', NULL, 6),
  -- Piernas
  ('pantalon_cuero',   'Pantalón de cuero',    'Armadura', 15,  'Cómodo para correr.',                                     0, 1, 0, 0, 0, 0, 0, 'legs', NULL, 1),
  ('grebas_hierro',    'Grebas de hierro',     'Armadura', 150, 'Protección completa para las piernas.',                   0, 4, 0, 0, 0, 0, 0, 'legs', NULL, 7),
  -- Pies
  ('botas_gastadas',   'Botas gastadas',       'Armadura', 10,  'Tienen más kilómetros que vos.',                          0, 1, 0, 0, 0, 0, 0, 'feet', NULL, 1),
  ('botas_viento',     'Botas del viento',     'Armadura', 220, 'Livianas como una pluma.',                                0, 2, 0, 0, 3, 0, 0, 'feet', NULL, 8),
  -- Accesorios (dos espacios)
  ('anillo_vigor',     'Anillo de vigor',      'Accesorio', 90,  'Más vida máxima.',                                       0, 0, 0, 0, 0, 25, 0, 'accessory', NULL, 3),
  ('anillo_mente',     'Anillo de la mente',   'Accesorio', 90,  'Aclara las ideas.',                                      0, 0, 0, 1, 0, 0, 20, 'accessory', NULL, 3),
  ('amuleto_colmillo', 'Amuleto de colmillo',  'Accesorio', 120, 'Un colmillo de lobo sarnoso. Da fuerza.',                0, 0, 2, 0, 0, 0, 0, 'accessory', NULL, 5),
  ('colgante_pluma',   'Colgante de pluma',    'Accesorio', 120, 'Te hace más ágil.',                                      0, 0, 0, 0, 2, 0, 0, 'accessory', NULL, 5),
  ('anillo_caliz',     'Anillo del Cáliz',     'Accesorio', 600, 'Un eco de las tres líneas.',                             0, 0, 2, 2, 2, 0, 0, 'accessory', NULL, 12),
  -- Consumibles (hp/mp = cuánto recuperan)
  ('pocion_vida',      'Poción de vida',       'Poción', 20,  'Recupera 40 de vida.',                                      0, 0, 0, 0, 0, 40, 0, 'none', NULL, 1),
  ('pocion_mana',      'Poción de maná',       'Poción', 25,  'Recupera 30 de maná.',                                      0, 0, 0, 0, 0, 0, 30, 'none', NULL, 1),
  ('elixir',           'Elixir',               'Poción', 90,  'Recupera 80 de vida y 40 de maná.',                         0, 0, 0, 0, 0, 80, 40, 'none', NULL, 5)
) AS v(id, name, tipo, value, description, atk, def, fuerza, mente, agilidad, hp, mp, slot, scaling, lvl)
ON CONFLICT (id) DO NOTHING;
