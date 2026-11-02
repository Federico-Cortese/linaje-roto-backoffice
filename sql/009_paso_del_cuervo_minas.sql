-- =====================================================================
-- 009: Acto II, parte 1. Paso del Cuervo y Minas de Hierroviejo.
-- Equipo nuevo (Nv 10-15), tiendas de Brida y Gaspar, enemigos de la mina,
-- el Capataz Brunn (fragmento 3), botín y misiones.
-- Idempotente: se puede correr más de una vez.
-- =====================================================================

-- ---------- Equipo y consumibles ----------
INSERT INTO items (id, name, type_id, value, description, atk, def, fuerza, mente, agilidad, hp, mp, equip_slot, scaling_stat, required_level)
SELECT v.id, v.name, (SELECT id FROM item_types WHERE name = v.tipo LIMIT 1), v.value, v.description,
       v.atk, v.def, v.fuerza, v.mente, v.agilidad, v.hp, v.mp, v.slot, v.scaling, v.lvl
FROM (VALUES
  -- armas
  ('espada_acero',   'Espada de acero',     'Arma',      420, 'Forjada por Brida con hierro de la mina. Corta el frío.',      17, 0, 3, 0, 0, 0,  0,  'weapon',    'fuerza',   11),
  ('baston_runico',  'Bastón rúnico',       'Arma',      440, 'Tiene runas del Astro talladas. Zumba cuando lo apretás.',     15, 0, 0, 5, 0, 0,  40, 'weapon',    'magia',    11),
  ('dagas_cuervo',   'Dagas del cuervo',    'Arma',      430, 'Negras como plumas de cuervo. Silban al cortar.',             15, 0, 0, 0, 5, 0,  0,  'weapon',    'agilidad', 11),
  ('mazo_brunn',     'Mazo del capataz',    'Arma',      600, 'El mazo de Brunn. Pesa como su conciencia: nada. Bueno, mucho.', 24, 0, 5, 0, 0, 30, 0, 'weapon',    'fuerza',   15),
  -- armaduras
  ('coraza_acero',   'Coraza de acero',     'Armadura',  380, 'Pesada pero confiable.',                                       0, 9, 0, 0, 0, 40, 0,  'chest',     NULL,       11),
  ('capa_cuervo',    'Capa del cuervo',     'Armadura',  360, 'Liviana y oscura. Ideal para no ser visto.',                    0, 6, 0, 0, 3, 0,  0,  'chest',     NULL,       11),
  ('tunica_runica',  'Túnica rúnica',       'Armadura',  360, 'Bordada con hilo de cristal.',                                 0, 6, 0, 3, 0, 0,  30, 'chest',     NULL,       11),
  ('yelmo_acero',    'Yelmo de acero',      'Armadura',  300, 'Con penacho rojo. Brida dice que es para que te encuentren.',    0, 5, 0, 0, 0, 25, 0,  'head',      NULL,       12),
  ('grebas_acero',   'Grebas de acero',     'Armadura',  300, 'Protegen hasta las rodillas. Las rodillas agradecen.',          0, 6, 0, 0, 0, 0,  0,  'legs',      NULL,       12),
  ('botas_montana',  'Botas de montaña',    'Armadura',  240, 'Agarran bien en la nieve.',                                    0, 4, 0, 0, 1, 0,  0,  'feet',      NULL,       10),
  ('escudo_acero',   'Escudo de acero',     'Escudo',    360, 'Abollado de fábrica. Es parte del estilo.',                    0, 10, 0, 0, 0, 30, 0, 'shield',    NULL,       12),
  -- accesorios
  ('amuleto_carbon', 'Amuleto de carbón',   'Accesorio', 280, 'Un trozo de carbón pulido. Los mineros dicen que da fuerza.',  0, 0, 3, 0, 0, 30, 0,  'accessory', NULL,       11),
  ('anillo_cuarzo',  'Anillo de cuarzo',    'Accesorio', 280, 'El cuarzo de Hierroviejo guarda magia.',                        0, 0, 0, 3, 0, 0,  30, 'accessory', NULL,       11),
  ('colgante_cuervo','Colgante del cuervo', 'Accesorio', 280, 'Una pluma negra que nunca se moja.',                            0, 0, 0, 0, 3, 0,  0,  'accessory', NULL,       11)
) AS v(id, name, tipo, value, description, atk, def, fuerza, mente, agilidad, hp, mp, slot, scaling, lvl)
ON CONFLICT (id) DO NOTHING;

INSERT INTO items (id, name, type_id, value, description, hp, mp, equip_slot, required_level)
SELECT v.id, v.name, (SELECT id FROM item_types WHERE name = 'Poción' LIMIT 1), v.value, v.description, v.hp, v.mp, 'none', v.lvl
FROM (VALUES
  ('pocion_grande', 'Poción grande', 60, 'Recupera mucha vida. Sabe a pino.', 120, 0, 10),
  ('eter',          'Éter',          70, 'Recupera mucho maná. Burbujea solo.', 0, 80, 10)
) AS v(id, name, value, description, hp, mp, lvl)
ON CONFLICT (id) DO NOTHING;

INSERT INTO items (id, name, type_id, value, description, equip_slot, required_level)
SELECT v.id, v.name, (SELECT id FROM item_types WHERE name = 'Material' LIMIT 1), v.value, v.description, 'material', 1
FROM (VALUES
  ('ala_murcielago',     'Ala de murciélago',     18,  'Fina como papel. Tora la usa para tapar las grietas de la posada.'),
  ('nucleo_golem',       'Núcleo de gólem',       30,  'Un cristal que late. Brida lo usa para templar acero.'),
  ('insignia_casa_pura', 'Insignia de la Casa Pura', 25, 'El sello del Cáliz que usan los soldados de Varek.'),
  ('latigo_brunn',       'Látigo de Brunn',       150, 'Nadie lo va a volver a usar. Nadie.')
) AS v(id, name, value, description)
ON CONFLICT (id) DO NOTHING;

-- ---------- Tiendas del Paso del Cuervo ----------
INSERT INTO shops (id, name, keeper, greeting, class_focus, sort_order) VALUES
('fragua_brida', 'Fragua de Brida', 'Brida', 'Acero de la montaña para las tres ramas. Elegí rápido, que se me enfría el horno.', NULL, 5),
('buhonero_gaspar', 'Puesto de Gaspar', 'Gaspar', 'Gaspar, buhonero. Vendo de todo y no pregunto nada. Bueno, a veces pregunto el precio.', NULL, 6)
ON CONFLICT (id) DO NOTHING;

INSERT INTO shop_items (shop_id, item_id, sort_order)
SELECT v.s, v.i, v.o FROM (VALUES
  ('fragua_brida', 'espada_acero', 1), ('fragua_brida', 'baston_runico', 2), ('fragua_brida', 'dagas_cuervo', 3),
  ('fragua_brida', 'coraza_acero', 4), ('fragua_brida', 'capa_cuervo', 5), ('fragua_brida', 'tunica_runica', 6),
  ('fragua_brida', 'yelmo_acero', 7), ('fragua_brida', 'grebas_acero', 8), ('fragua_brida', 'escudo_acero', 9),
  ('buhonero_gaspar', 'pocion_vida', 1), ('buhonero_gaspar', 'pocion_grande', 2), ('buhonero_gaspar', 'pocion_mana', 3),
  ('buhonero_gaspar', 'eter', 4), ('buhonero_gaspar', 'elixir', 5), ('buhonero_gaspar', 'botas_montana', 6),
  ('buhonero_gaspar', 'amuleto_carbon', 7), ('buhonero_gaspar', 'anillo_cuarzo', 8), ('buhonero_gaspar', 'colgante_cuervo', 9)
) AS v(s, i, o)
WHERE EXISTS (SELECT 1 FROM items WHERE id = v.i)
  AND NOT EXISTS (SELECT 1 FROM shop_items WHERE shop_id = v.s AND item_id = v.i);

-- ---------- Enemigos de las Minas de Hierroviejo ----------
INSERT INTO enemies (id, name, description, level, max_hp, attack, defense, evasion, crit_chance, xp_reward, trait, trait_value,
                     zone_id, is_boss, is_final_boss, drops_fragment, gold_reward, family, mastery_kills, mastery_bonus) VALUES
('murcielago_minero', 'Murciélago minero', 'Se robó un casco de minero y ahora se cree jefe de turno. Ataca dos veces.',
 10, 160, 40, 8, 25, 6, 260, 'double_attack', 0, 'minas_hierroviejo', false, false, false, 30, 'bestia', 10, 10),
('golem_hierro', 'Gólem de hierro', 'Lo armaron con chatarra de la mina. Los golpes le rebotan; la magia, no.',
 12, 230, 80, 26, 0, 3, 300, 'physical_resist', 40, 'minas_hierroviejo', false, false, false, 36, 'constructo', 10, 10),
('guardia_casa_pura', 'Guardia de la Casa Pura', 'Soldado de Varek. Cree que el poder se hereda. Pega como si fuera cierto.',
 13, 220, 86, 16, 8, 12, 340, 'none', 0, 'minas_hierroviejo', false, false, false, 42, 'humano', 10, 10),
('capataz_brunn', 'Capataz Brunn', 'Noble menor de la Casa Pura. Hace picar piedra a los Marginados a latigazos. Da dos latigazos por turno.',
 15, 850, 62, 20, 5, 8, 1300, 'double_attack', 0, 'minas_hierroviejo', true, false, true, 400, 'humano', 1, 15)
ON CONFLICT (id) DO NOTHING;

INSERT INTO enemy_drops (enemy_id, item_id, chance, min_qty, max_qty)
SELECT v.e, v.i, v.c, v.mn, v.mx FROM (VALUES
  ('murcielago_minero', 'ala_murcielago', 70, 1, 1), ('murcielago_minero', 'pocion_grande', 10, 1, 1),
  ('golem_hierro', 'nucleo_golem', 70, 1, 1), ('golem_hierro', 'eter', 10, 1, 1),
  ('guardia_casa_pura', 'insignia_casa_pura', 70, 1, 1), ('guardia_casa_pura', 'pocion_grande', 12, 1, 1),
  ('capataz_brunn', 'mazo_brunn', 100, 1, 1), ('capataz_brunn', 'latigo_brunn', 100, 1, 1), ('capataz_brunn', 'pocion_grande', 100, 2, 2)
) AS v(e, i, c, mn, mx)
WHERE EXISTS (SELECT 1 FROM enemies WHERE id = v.e) AND EXISTS (SELECT 1 FROM items WHERE id = v.i)
ON CONFLICT (enemy_id, item_id) DO NOTHING;

-- ---------- Misiones del Paso del Cuervo ----------
INSERT INTO quests (id, name, giver, description, offer_text, progress_text, complete_text, objective, target_id, amount,
                    reward_gold, reward_xp, reward_item_id, reward_item_qty, required_quest_id, min_level, sort_order) VALUES
('murcielagos_tora', 'Murciélagos en la despensa', 'tora',
 'Tora quiere que vencás a 4 Murciélagos mineros: se meten por las grietas de la posada.',
 'Los murciélagos de la mina se meten en mi despensa y se comen el queso. ¿Murciélagos que comen queso? Sí. ¿Me sacás cuatro?',
 'Anoche se comieron otra horma. Cuatro murciélagos, por favor.',
 '¡Al fin un queso entero! Tomá, unas pociones grandes. Y volvé a dormir cuando quieras.',
 'kill', 'murcielago_minero', 4, 150, 150, 'pocion_grande', 3, NULL, 9, 10),
('nucleos_brida', 'Núcleos para la fragua', 'brida',
 'Brida necesita 3 Núcleos de gólem para templar acero del bueno.',
 'Los gólems de la mina tienen un cristal en el pecho que aguanta cualquier fuego. Traeme tres y te hago algo lindo.',
 'Tres núcleos. Los gólems aguantan los golpes: probá con magia.',
 'Hermosos. Con esto el horno no se apaga nunca. Llevate este escudo, lo templé con el primero.',
 'collect', 'nucleo_golem', 3, 200, 200, 'escudo_acero', 1, NULL, 10, 11),
('insignias_lina', 'Insignias robadas', 'lina',
 'Lina quiere 3 Insignias de la Casa Pura para mostrarle al pueblo que los guardias se pueden vencer.',
 'Si el pueblo ve las insignias de los guardias, va a perder el miedo. Traeme tres. Y no te dejes atrapar.',
 'Tres insignias. Los guardias pegan fuerte, cuidate.',
 '¡Mirá cómo las miran! Nadie más va a bajar la cabeza. Tomá este colgante, era de mi mamá.',
 'collect', 'insignia_casa_pura', 3, 220, 220, 'colgante_cuervo', 1, NULL, 10, 12),
('nieto_tadeo', 'El nieto de Tadeo', 'tadeo',
 'Vencé al Capataz Brunn, en el fondo de las Minas de Hierroviejo, y liberá a Nico.',
 'Mi nieto Nico tiene el don. Brunn lo tiene encadenado en el fondo de la mina, buscando fragmentos. Por favor, traelo de vuelta.',
 'Brunn está en la sala del fondo, al este. Pega dos latigazos por turno. Llevá pociones.',
 '¡Nico! ¡Mi Nico! No tengo cómo pagarte... Tomá todo lo que junté en cuarenta años. No es mucho, pero es tuyo.',
 'kill', 'capataz_brunn', 1, 450, 450, 'elixir', 3, NULL, 10, 13)
ON CONFLICT (id) DO NOTHING;
