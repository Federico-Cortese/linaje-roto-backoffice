-- =====================================================================
-- 007: Pantano Lodazal, botín de enemigos (materiales), misiones y balance.
-- Idempotente: se puede correr más de una vez.
-- =====================================================================

-- ---------- Materiales ----------
-- equip_slot = 'material': no se usa ni se equipa; sirve para misiones y para vender.
INSERT INTO item_types (name) SELECT 'Material' WHERE NOT EXISTS (SELECT 1 FROM item_types WHERE name = 'Material');

INSERT INTO items (id, name, type_id, value, description, equip_slot, required_level)
SELECT v.id, v.name, (SELECT id FROM item_types WHERE name = 'Material' LIMIT 1), v.value, v.description, 'material', 1
FROM (VALUES
  ('gel_slime',        'Gel de slime',        4,   'Pegajoso. Doña Mirta dice que espesa la sopa.'),
  ('espora_hongo',     'Espora de hongo',     6,   'Brilla un poco en la oscuridad. Fen las colecciona.'),
  ('colmillo_lobo',    'Colmillo de lobo',    9,   'Duro como el hierro. A Orvan le sirven para templar acero.'),
  ('corona_gelatina',  'Corona de gelatina',  60,  'La corona del Rey Gelatino. Es de plástico, como dijo Moco.'),
  ('anca_rana',        'Anca de rana',        10,  'Venenosa si no se cocina bien. Y si se cocina bien, también.'),
  ('ala_mosquito',     'Ala de mosquito',     12,  'Silenciosa y transparente. Nilo paga bien por ellas.'),
  ('paja_encantada',   'Paja encantada',      14,  'Se mueve sola. Mejor no preguntar.'),
  ('escoba_bruja',     'Escoba de la bruja',  120, 'La escoba de la Bruja Cenagosa. Ya no vuela, pero barre bien.')
) AS v(id, name, value, description)
ON CONFLICT (id) DO NOTHING;

-- ---------- Botín ----------
CREATE TABLE IF NOT EXISTS enemy_drops (
    enemy_id varchar(50) NOT NULL REFERENCES enemies(id) ON DELETE CASCADE,
    item_id varchar(36) NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    chance integer NOT NULL DEFAULT 50,    -- % de probabilidad
    min_qty integer NOT NULL DEFAULT 1,
    max_qty integer NOT NULL DEFAULT 1,
    PRIMARY KEY (enemy_id, item_id)
);

-- ---------- Enemigos del Pantano y balance ----------
INSERT INTO enemies (id, name, description, level, max_hp, attack, defense, evasion, crit_chance, xp_reward, trait, trait_value,
                     zone_id, is_boss, is_final_boss, drops_fragment, gold_reward, family, mastery_kills, mastery_bonus) VALUES
('rana_venenosa', 'Rana venenosa', 'Gorda, verde y con mal carácter. Su lengua envenena.', 5, 75, 38, 6, 10, 5, 45, 'poison_attack', 25,
 'pantano_lodazal', false, false, false, 14, 'bestia', 10, 10),
('mosquito_colosal', 'Mosquito colosal', 'Del tamaño de un perro. Esquiva todo y te chupa los PT.', 6, 60, 40, 4, 30, 8, 55, 'tp_steal', 15,
 'pantano_lodazal', false, false, false, 16, 'insecto', 10, 10),
('espantapajaros', 'Espantapájaros', 'Relleno de paja encantada. Los golpes físicos casi no le hacen nada.', 7, 120, 40, 14, 5, 5, 68, 'physical_resist', 40,
 'pantano_lodazal', false, false, false, 20, 'constructo', 10, 10),
('bruja_cenagosa', 'Bruja Cenagosa', 'Reina del pantano. Sus maldiciones te dejan sin fuerzas.', 9, 480, 52, 10, 8, 8, 420, 'curse', 20,
 'pantano_lodazal', true, false, true, 150, 'humano', 1, 15)
ON CONFLICT (id) DO NOTHING;

UPDATE enemies SET max_hp = 200, attack = 34 WHERE id = 'rey_gelatino';

INSERT INTO enemy_drops (enemy_id, item_id, chance, min_qty, max_qty)
SELECT v.e, v.i, v.c, v.mn, v.mx FROM (VALUES
  ('slime', 'gel_slime', 60, 1, 2), ('slime', 'pocion_vida', 8, 1, 1),
  ('hongo_saltarin', 'espora_hongo', 55, 1, 2), ('hongo_saltarin', 'pocion_mana', 8, 1, 1),
  ('lobo_sarnoso', 'colmillo_lobo', 50, 1, 1), ('lobo_sarnoso', 'pocion_vida', 10, 1, 1),
  ('rey_gelatino', 'corona_gelatina', 100, 1, 1), ('rey_gelatino', 'anillo_vigor', 50, 1, 1),
  ('rana_venenosa', 'anca_rana', 50, 1, 2), ('rana_venenosa', 'pocion_vida', 10, 1, 1),
  ('mosquito_colosal', 'ala_mosquito', 50, 1, 1), ('mosquito_colosal', 'pocion_mana', 10, 1, 1),
  ('espantapajaros', 'paja_encantada', 50, 1, 2), ('espantapajaros', 'capucha_cuero', 5, 1, 1),
  ('bruja_cenagosa', 'escoba_bruja', 100, 1, 1), ('bruja_cenagosa', 'elixir', 100, 2, 2)
) AS v(e, i, c, mn, mx)
WHERE EXISTS (SELECT 1 FROM enemies WHERE id = v.e) AND EXISTS (SELECT 1 FROM items WHERE id = v.i)
ON CONFLICT (enemy_id, item_id) DO NOTHING;

-- ---------- Misiones ----------
-- objective: kill (vencer `amount` veces a `target_id`) | collect (tener `amount` del ítem `target_id`; se entregan al reclamar)
CREATE TABLE IF NOT EXISTS quests (
    id varchar(50) PRIMARY KEY,
    name varchar(100) NOT NULL,
    giver varchar(50) NOT NULL,            -- quién la da (id del NPC en el juego: bautista, mirta, orvan, fen, nilo, guardia, ilse)
    description text,
    offer_text text,                       -- lo que dice al ofrecerla
    progress_text text,                    -- lo que dice mientras no la terminaste
    complete_text text,                    -- lo que dice al entregarla
    objective varchar(20) NOT NULL DEFAULT 'kill',
    target_id varchar(50) NOT NULL,
    amount integer NOT NULL DEFAULT 1,
    reward_gold integer DEFAULT 0,
    reward_xp integer DEFAULT 0,
    reward_item_id varchar(36),
    reward_item_qty integer DEFAULT 1,
    required_quest_id varchar(50),         -- hay que haber completado esta antes
    min_level integer DEFAULT 1,
    sort_order integer DEFAULT 0
);

-- Progreso del jugador: {"plaga_slimes": {"status": "active", "progress": 3}, "...": {"status": "done"}}
ALTER TABLE player_saves ADD COLUMN IF NOT EXISTS quests jsonb DEFAULT '{}';

INSERT INTO quests (id, name, giver, description, offer_text, progress_text, complete_text, objective, target_id, amount,
                    reward_gold, reward_xp, reward_item_id, reward_item_qty, required_quest_id, min_level, sort_order) VALUES
('plaga_slimes', 'Plaga de slimes', 'bautista',
 'Bautista quiere que vencás a 5 slimes en el Bosque Susurrante: se le meten en los barriles.',
 'Los slimes del bosque se me meten en los barriles de cerveza. ¿Me sacás cinco de encima? Te pago bien.',
 'Todavía hay slimes en mis barriles. Los oigo hacer blup.',
 '¡Cinco slimes menos! Tomá, te lo ganaste. Y una ronda de pociones, invita la casa.',
 'kill', 'slime', 5, 40, 60, 'pocion_vida', 2, NULL, 1, 1),
('sopa_gelatina', 'Gelatina para la sopa', 'mirta',
 'Doña Mirta necesita 4 Geles de slime para su famosa sopa espesa.',
 'Mi sopa espesa necesita gel de slime. No pongas esa cara, es tradición. ¿Me traés cuatro?',
 'Sin gel, la sopa es agua con papas. Traeme cuatro geles de slime.',
 '¡Ay, qué buen gel! Esta noche hay sopa. Tomá unas pociones de maná para el camino.',
 'collect', 'gel_slime', 4, 30, 50, 'pocion_mana', 2, NULL, 1, 2),
('esporas_fen', 'Esporas para un experimento', 'fen',
 'Fen quiere 5 Esporas de hongo para un experimento que mejor no explicar.',
 'Estoy investigando por qué los hongos del bosque saltan. Necesito cinco esporas. Es ciencia. Más o menos.',
 'Me faltan esporas. Los hongos saltarines las sueltan si les ganás.',
 '¡Perfecto! El experimento va a ser un éxito o va a explotar. Llevate esta vara, a mí ya no me alcanza la mano.',
 'collect', 'espora_hongo', 5, 40, 80, 'vara_cristal', 1, NULL, 2, 3),
('colmillos_forja', 'Colmillos para la forja', 'orvan',
 'Maese Orvan necesita 3 Colmillos de lobo para templar acero.',
 '¡¿COLMILLOS?! Perdón. Necesito tres colmillos de lobo para templar el acero. ¡Los de los lobos sarnosos sirven!',
 '¡TRES COLMILLOS! Es todo lo que pido.',
 '¡Hermosos! Con esto templo una buena hoja. Tomá este escudo, que te va a hacer falta.',
 'collect', 'colmillo_lobo', 3, 60, 90, 'escudo_madera', 1, NULL, 2, 4),
('rey_gelatina', 'El rey de la gelatina', 'guardia',
 'El guardia quiere que alguien se encargue del Rey Gelatino, al fondo del Bosque Susurrante.',
 'Al fondo del bosque vive un slime con corona que se cree rey. Si lo vencés, la aldea duerme tranquila.',
 'El Rey Gelatino sigue en el bosque. Al fondo del camino, no tiene pérdida.',
 '¿Le ganaste al Rey Gelatino? ¡Sos un héroe! Bueno, un marginado. Pero de los buenos.',
 'kill', 'rey_gelatino', 1, 100, 150, 'pocion_vida', 3, NULL, 3, 5),
('alas_nilo', 'Alas silenciosas', 'nilo',
 'Nilo compra Alas de mosquito del Pantano Lodazal. Quiere 4.',
 'Las alas de los mosquitos del pantano no hacen ruido. Para mi trabajo, eso vale oro. Traeme cuatro.',
 'Cuatro alas. Sin ruido. Ya sabés dónde están los mosquitos.',
 'Silenciosas, como me gustan. Tomá estas dagas: hacen menos ruido todavía.',
 'collect', 'ala_mosquito', 4, 60, 120, 'dagas_gemelas', 1, NULL, 5, 6),
('ranas_ilse', 'Ranas en el jardín', 'ilse',
 'Ilse quiere que vencás a 6 Ranas venenosas que le comen las hierbas.',
 'Hola. No duermo desde la Quiebra, y las ranas no ayudan. Se comen mis hierbas. ¿Me ayudás con seis?',
 'Siguen croando. Seis ranas, por favor. No duermo, pero me gustaría.',
 'Silencio. Qué hermoso. Tomá este anillo: aclara la mente, a mí no me sirvió de mucho.',
 'kill', 'rana_venenosa', 6, 80, 160, 'anillo_mente', 1, NULL, 5, 7),
('paja_ilse', 'Paja encantada', 'ilse',
 'Ilse necesita 4 Pajas encantadas de los espantapájaros para entender quién los anima.',
 'Alguien anima a los espantapájaros con magia de linaje. Traeme cuatro pajas encantadas y te digo quién.',
 'Cuatro pajas encantadas. Los espantapájaros resisten los golpes: probá con magia.',
 'Es magia cenagosa. La Bruja. Claro. Tomá esta túnica, te va a proteger de sus hechizos.',
 'collect', 'paja_encantada', 4, 100, 200, 'tunica_arcana', 1, 'ranas_ilse', 6, 8),
('bruja_ilse', 'La Bruja Cenagosa', 'ilse',
 'Vencé a la Bruja Cenagosa, en lo más profundo del Pantano Lodazal.',
 'La Bruja Cenagosa guarda un fragmento del Cáliz. Si lo conseguís, tu linaje roto va a despertar de verdad.',
 'La Bruja está al fondo del pantano. Sus maldiciones te debilitan: llevá pociones.',
 'Lo lograste. Ese fragmento te va a abrir camino. Y yo, quizás, por fin pueda dormir.',
 'kill', 'bruja_cenagosa', 1, 200, 400, 'elixir', 2, 'paja_ilse', 7, 9)
ON CONFLICT (id) DO NOTHING;
