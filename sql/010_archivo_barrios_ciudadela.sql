-- =====================================================================
-- 010: Actos II y III. Archivo del Astro, Barrios de la Niebla y Ciudadela Altalinaje.
-- Equipo Nv 16-25, tiendas de Fen (Archivo) y Mora (Barrios), enemigos Nv 16-29,
-- jefes: la Archivista (fragmento 4), Capitana Selene (fragmento 5) y el Duque Varek (jefe final).
-- Rasgo nuevo: magic_resist (resiste la magia; lo contrario de physical_resist).
-- Idempotente: se puede correr más de una vez.
-- =====================================================================

-- ---------- Equipo ----------
INSERT INTO items (id, name, type_id, value, description, atk, def, fuerza, mente, agilidad, hp, mp, equip_slot, scaling_stat, required_level)
SELECT v.id, v.name, (SELECT id FROM item_types WHERE name = v.tipo LIMIT 1), v.value, v.description,
       v.atk, v.def, v.fuerza, v.mente, v.agilidad, v.hp, v.mp, v.slot, v.scaling, v.lvl
FROM (VALUES
  -- Campamento de Fen (Archivo del Astro)
  ('espada_runica',      'Espada rúnica',        'Arma',      700,  'Las runas brillan cuando hay un enemigo cerca. O sea, siempre.', 24, 0, 5, 0, 0, 0, 0,   'weapon',    'fuerza',   16),
  ('baston_estelar',     'Bastón estelar',       'Arma',      720,  'Tiene una estrella atrapada en la punta. Dice Fen que no sufre.', 22, 0, 0, 8, 0, 0, 60,  'weapon',    'magia',    16),
  ('dagas_espectrales',  'Dagas espectrales',    'Arma',      710,  'Cortan aunque no las veas.',                                   22, 0, 0, 0, 7, 0, 0,   'weapon',    'agilidad', 16),
  ('armadura_runica',    'Armadura rúnica',      'Armadura',  640,  'Las runas absorben los golpes.',                               0, 14, 0, 0, 0, 70, 0,  'chest',     NULL,       17),
  ('tunica_estelar',     'Túnica estelar',       'Armadura',  620,  'Bordada con mapas de estrellas.',                              0, 10, 0, 5, 0, 0, 50,  'chest',     NULL,       17),
  ('capa_sombra',        'Capa de sombra',       'Armadura',  620,  'Se mezcla con la oscuridad del Archivo.',                      0, 10, 0, 0, 5, 0, 0,   'chest',     NULL,       17),
  ('corona_saber',       'Corona del saber',     'Armadura',  520,  'Una diadema de los antiguos archivistas.',                     0, 7, 0, 4, 0, 0, 0,    'head',      NULL,       18),
  ('anillo_estelar',     'Anillo estelar',       'Accesorio', 480,  'Gira solo, como un planeta chiquito.',                         0, 0, 0, 5, 0, 0, 50,   'accessory', NULL,       17),
  -- Mercado de Mora (Barrios de la Niebla)
  ('hoja_bruma',         'Hoja de bruma',        'Arma',      1100, 'Forjada en la Niebla. Deja un rastro de vapor.',               30, 0, 7, 0, 0, 0, 0,   'weapon',    'fuerza',   21),
  ('vara_lunar',         'Vara lunar',           'Arma',      1120, 'Brilla más de noche. En los Barrios siempre es de noche.',     28, 0, 0, 10, 0, 0, 80, 'weapon',    'magia',    21),
  ('estiletes_niebla',   'Estiletes de niebla',  'Arma',      1110, 'Los usaba la vieja guardia de la Niebla.',                     28, 0, 0, 0, 9, 0, 0,   'weapon',    'agilidad', 21),
  ('coraza_plata',       'Coraza de plata',      'Armadura',  980,  'Brillante. Los soldados de la Casa Pura la envidian.',         0, 18, 0, 0, 0, 100, 0, 'chest',     NULL,       22),
  ('manto_niebla',       'Manto de niebla',      'Armadura',  950,  'Liviano como el aire de los Barrios.',                         0, 13, 0, 0, 7, 0, 0,   'chest',     NULL,       22),
  ('toga_lunar',         'Toga lunar',           'Armadura',  950,  'Tejida con hilo de plata y paciencia.',                        0, 13, 0, 7, 0, 0, 70,  'chest',     NULL,       22),
  ('yelmo_plata',        'Yelmo de plata',       'Armadura',  760,  'Pesa menos de lo que parece.',                                 0, 9, 0, 0, 0, 50, 0,   'head',      NULL,       22),
  ('grebas_plata',       'Grebas de plata',      'Armadura',  760,  'Hacen ruido al caminar. Elegancia sobre sigilo.',              0, 10, 0, 0, 0, 0, 0,   'legs',      NULL,       22),
  ('botas_sigilo',       'Botas de sigilo',      'Armadura',  640,  'No hacen ruido ni en la escalera más vieja.',                  0, 7, 0, 0, 3, 0, 0,    'feet',      NULL,       21),
  ('escudo_plata',       'Escudo de plata',      'Escudo',    900,  'Con el escudo de la vieja Valdoria, antes de la Quiebra.',     0, 16, 0, 0, 0, 60, 0,  'shield',    NULL,       22),
  -- Botín de jefes
  ('tomo_archivista',    'Tomo de la Archivista','Arma',      1400, 'Su libro de hechizos. Tiene notas al margen sobre vos.',       30, 0, 0, 12, 0, 0, 100,'weapon',    'magia',    20),
  ('estoque_selene',     'Estoque de Selene',    'Arma',      1600, 'Fino y rápido. Selene te lo dejó. No lo dijo, pero te lo dejó.',33, 0, 0, 0, 12, 0, 0, 'weapon',    'agilidad', 25)
) AS v(id, name, tipo, value, description, atk, def, fuerza, mente, agilidad, hp, mp, slot, scaling, lvl)
ON CONFLICT (id) DO NOTHING;

INSERT INTO items (id, name, type_id, value, description, hp, mp, equip_slot, required_level)
SELECT v.id, v.name, (SELECT id FROM item_types WHERE name = 'Poción' LIMIT 1), v.value, v.description, v.hp, v.mp, 'none', v.lvl
FROM (VALUES
  ('pocion_suprema', 'Poción suprema', 140, 'Recupera muchísima vida.', 250, 0, 20),
  ('eter_grande',    'Éter grande',    160, 'Recupera muchísimo maná.', 0, 150, 20),
  ('elixir_mayor',   'Elixir mayor',   300, 'Vida y maná. Lo que se dice un buen día.', 200, 100, 20)
) AS v(id, name, value, description, hp, mp, lvl)
ON CONFLICT (id) DO NOTHING;

INSERT INTO items (id, name, type_id, value, description, equip_slot, required_level)
SELECT v.id, v.name, (SELECT id FROM item_types WHERE name = 'Material' LIMIT 1), v.value, v.description, 'material', 1
FROM (VALUES
  ('pagina_astral',    'Página astral',     40, 'Una hoja del cuaderno de Fen. Tiene dibujos de Moco. Mal dibujados.'),
  ('placa_armadura',   'Placa de armadura', 50, 'Un pedazo de armadura vacía. Todavía tiembla.'),
  ('ectoplasma',       'Ectoplasma',        45, 'Frío, pegajoso y con olor a biblioteca.'),
  ('bolsa_robada',     'Bolsa robada',      55, 'Los ladrones de la Niebla les roban a los vecinos. Alba las devuelve.'),
  ('collar_puas',      'Collar de púas',    50, 'Del perro de guerra. Pip dice que su perro era bueno.'),
  ('frasco_alquimia',  'Frasco de alquimia',60, 'Un veneno de la Casa Pura. Mora sabe hacer el antídoto.'),
  ('colmillo_quimera', 'Colmillo de quimera',90,'La quimera de Varek tenía tres cabezas. Y muchos dientes.')
) AS v(id, name, value, description)
ON CONFLICT (id) DO NOTHING;

-- ---------- Tiendas ----------
INSERT INTO shops (id, name, keeper, greeting, class_focus, sort_order) VALUES
('campamento_fen', 'Campamento de Fen', 'Fen', 'Me traje todo lo que pude del Archivo. Bueno, todo lo que entraba en la mochila. Y en otra mochila.', NULL, 7),
('mercado_mora', 'Mercado de Mora', 'Mora', 'En los Barrios no se regala nada. Salvo a los Marginados. A vos te hago precio.', NULL, 8)
ON CONFLICT (id) DO NOTHING;

INSERT INTO shop_items (shop_id, item_id, sort_order)
SELECT v.s, v.i, v.o FROM (VALUES
  ('campamento_fen', 'espada_runica', 1), ('campamento_fen', 'baston_estelar', 2), ('campamento_fen', 'dagas_espectrales', 3),
  ('campamento_fen', 'armadura_runica', 4), ('campamento_fen', 'tunica_estelar', 5), ('campamento_fen', 'capa_sombra', 6),
  ('campamento_fen', 'corona_saber', 7), ('campamento_fen', 'anillo_estelar', 8), ('campamento_fen', 'pocion_grande', 9),
  ('campamento_fen', 'eter', 10), ('campamento_fen', 'elixir', 11),
  ('mercado_mora', 'hoja_bruma', 1), ('mercado_mora', 'vara_lunar', 2), ('mercado_mora', 'estiletes_niebla', 3),
  ('mercado_mora', 'coraza_plata', 4), ('mercado_mora', 'manto_niebla', 5), ('mercado_mora', 'toga_lunar', 6),
  ('mercado_mora', 'yelmo_plata', 7), ('mercado_mora', 'grebas_plata', 8), ('mercado_mora', 'botas_sigilo', 9),
  ('mercado_mora', 'escudo_plata', 10), ('mercado_mora', 'pocion_suprema', 11), ('mercado_mora', 'eter_grande', 12),
  ('mercado_mora', 'elixir_mayor', 13)
) AS v(s, i, o)
WHERE EXISTS (SELECT 1 FROM items WHERE id = v.i)
  AND NOT EXISTS (SELECT 1 FROM shop_items WHERE shop_id = v.s AND item_id = v.i);

-- ---------- Enemigos ----------
INSERT INTO enemies (id, name, description, level, max_hp, attack, defense, evasion, crit_chance, xp_reward, trait, trait_value,
                     zone_id, is_boss, is_final_boss, drops_fragment, gold_reward, family, mastery_kills, mastery_bonus) VALUES
-- Archivo del Astro
('libro_volador', 'Grimorio volador', 'Un libro de hechizos que se escapó del estante. Se come tus PT como si fueran palabras.',
 16, 200, 118, 14, 20, 6, 360, 'tp_steal', 20, 'archivo_astro', false, false, false, 55, 'magico', 10, 10),
('armadura_vacia', 'Armadura vacía', 'Vigila el Archivo desde hace siglos. Las runas la protegen de la magia: mejor golpes.',
 18, 280, 128, 40, 0, 4, 400, 'magic_resist', 40, 'archivo_astro', false, false, false, 62, 'constructo', 10, 10),
('espectro_erudito', 'Espectro erudito', 'Un estudiante que se quedó a estudiar para siempre. Su toque te maldice.',
 19, 230, 136, 18, 30, 8, 440, 'curse', 15, 'archivo_astro', false, false, false, 68, 'magico', 10, 10),
('la_archivista', 'La Archivista', 'La maestra de Fen. Estudia los fragmentos para Varek. Te roba los PT para alimentar sus hechizos.',
 20, 980, 150, 24, 8, 8, 2000, 'tp_steal', 25, 'archivo_astro', true, false, true, 600, 'humano', 1, 15),
-- Barrios de la Niebla
('ladron_niebla', 'Ladrón de la Niebla', 'Rápido y escurridizo. Le roba a quien sea, incluso a los que no tienen nada.',
 21, 260, 150, 20, 30, 15, 585, 'none', 0, 'barrios_niebla', false, false, false, 80, 'humano', 10, 10),
('perro_guerra', 'Perro de guerra', 'Lo entrenó la Casa Pura para cazar Marginados. Muerde dos veces.',
 22, 300, 84, 22, 10, 8, 650, 'double_attack', 0, 'barrios_niebla', false, false, false, 86, 'bestia', 10, 10),
('alquimista_pura', 'Alquimista de la Casa Pura', 'Fabrica los venenos que usa la guardia. Sus frascos envenenan.',
 24, 320, 165, 24, 8, 8, 715, 'poison_attack', 30, 'barrios_niebla', false, false, false, 94, 'humano', 10, 10),
('capitana_selene', 'Capitana Selene', 'La cazadora de Marginados de Varek. Rápida como la niebla: ataca dos veces.',
 25, 1000, 110, 28, 20, 12, 4000, 'double_attack', 0, 'barrios_niebla', true, false, true, 900, 'humano', 1, 15),
-- Ciudadela Altalinaje
('caballero_puro', 'Caballero de la Casa Pura', 'La élite de Varek. Su armadura resiste los golpes.',
 26, 330, 205, 44, 5, 8, 990, 'physical_resist', 30, 'ciudadela_altalinaje', false, false, false, 110, 'humano', 10, 10),
('mago_puro', 'Mago de la Casa Pura', 'Un noble del Astro que juró por Varek. Su escudo de runas frena la magia.',
 27, 300, 215, 30, 10, 10, 1100, 'magic_resist', 40, 'ciudadela_altalinaje', false, false, false, 118, 'humano', 10, 10),
('quimera_caliz', 'Quimera del Cáliz', 'Varek la creó con un pedazo del Cáliz. Tres cabezas, dos mordidas por turno.',
 29, 380, 130, 30, 10, 10, 1210, 'double_attack', 0, 'ciudadela_altalinaje', false, false, false, 130, 'dragon', 10, 10),
('duque_varek', 'Duque Varek Altalinaje', 'Bebió del Cáliz y lo rompió. Ahora lleva el corazón del Cáliz en el pecho. Su toque maldice.',
 30, 1350, 250, 34, 10, 10, 5000, 'curse', 25, 'ciudadela_altalinaje', true, true, false, 0, 'humano', 1, 15)
ON CONFLICT (id) DO NOTHING;

INSERT INTO enemy_drops (enemy_id, item_id, chance, min_qty, max_qty)
SELECT v.e, v.i, v.c, v.mn, v.mx FROM (VALUES
  ('libro_volador', 'pagina_astral', 70, 1, 1), ('libro_volador', 'eter', 12, 1, 1),
  ('armadura_vacia', 'placa_armadura', 60, 1, 1), ('armadura_vacia', 'pocion_grande', 12, 1, 1),
  ('espectro_erudito', 'ectoplasma', 60, 1, 1), ('espectro_erudito', 'eter', 12, 1, 1),
  ('la_archivista', 'tomo_archivista', 100, 1, 1), ('la_archivista', 'elixir_mayor', 100, 1, 1),
  ('ladron_niebla', 'bolsa_robada', 70, 1, 1), ('ladron_niebla', 'pocion_suprema', 10, 1, 1),
  ('perro_guerra', 'collar_puas', 60, 1, 1), ('perro_guerra', 'pocion_suprema', 10, 1, 1),
  ('alquimista_pura', 'frasco_alquimia', 70, 1, 1), ('alquimista_pura', 'eter_grande', 12, 1, 1),
  ('capitana_selene', 'estoque_selene', 100, 1, 1), ('capitana_selene', 'elixir_mayor', 100, 2, 2),
  ('caballero_puro', 'pocion_suprema', 20, 1, 1), ('mago_puro', 'eter_grande', 20, 1, 1),
  ('quimera_caliz', 'colmillo_quimera', 60, 1, 1), ('quimera_caliz', 'elixir_mayor', 10, 1, 1)
) AS v(e, i, c, mn, mx)
WHERE EXISTS (SELECT 1 FROM enemies WHERE id = v.e) AND EXISTS (SELECT 1 FROM items WHERE id = v.i)
ON CONFLICT (enemy_id, item_id) DO NOTHING;

-- ---------- Misiones ----------
INSERT INTO quests (id, name, giver, description, offer_text, progress_text, complete_text, objective, target_id, amount,
                    reward_gold, reward_xp, reward_item_id, reward_item_qty, required_quest_id, min_level, sort_order) VALUES
('paginas_fen', 'El cuaderno de Fen', 'fen_archivo',
 'Fen quiere recuperar 3 Páginas astrales de su viejo cuaderno, que se llevaron los grimorios voladores.',
 'Cuando me echaron, los grimorios se comieron mi cuaderno. Ahí anoté cómo se rompió el Cáliz. Traeme tres páginas, por favor.',
 'Tres páginas. Los grimorios se comen tus PT: no los dejes para el final.',
 '¡Mis notas! Y mis dibujos de Moco. No se los muestres. Tomá, un anillo que hice en mis ratos libres.',
 'collect', 'pagina_astral', 3, 300, 400, 'anillo_estelar', 1, NULL, 15, 14),
('armaduras_ozias', 'Silencio en la sala de lectura', 'ozias',
 'El fantasma de Ozías quiere que vencás a 4 Armaduras vacías que no lo dejan leer en paz.',
 'Soy Ozías. Morí leyendo y pienso seguir leyendo. Pero las armaduras hacen un ruido... clanc, clanc. ¿Podés callar a cuatro?',
 'Clanc. Clanc. ¿Escuchás? Cuatro armaduras, por favor. Con golpes: la magia les rebota.',
 '¡Silencio! Qué hermoso. Tomá, encontré esto entre las páginas de un libro de cocina.',
 'kill', 'armadura_vacia', 4, 350, 450, 'pocion_grande', 4, NULL, 15, 15),
('espectros_fen', 'Mis compañeros de estudio', 'fen_archivo',
 'Fen quiere que liberes a 4 Espectros eruditos: eran sus compañeros del Archivo.',
 'Esos espectros eran mis compañeros. La Archivista los encerró acá cuando no quisieron trabajar para Varek. Liberá a cuatro. Van a descansar, te lo prometo.',
 'Cuatro espectros. Cuidado con su toque: te maldice.',
 'Gracias. Ahora descansan. Ojalá yo también pueda, algún día.',
 'kill', 'espectro_erudito', 4, 400, 500, 'eter', 4, NULL, 16, 16),
('archivista_fen', 'La maestra', 'fen_archivo',
 'Vencé a la Archivista, en la cúpula del Archivo del Astro.',
 'La Archivista fue mi maestra. Me enseñó que el saber es para todos... y después se olvidó. Detenela. Pero no le hagas más daño del necesario.',
 'Está en la cúpula, al norte. Te roba los PT: usá tus técnicas temprano.',
 'Lo hiciste. Y la dejaste vivir. Gracias. Ahora sé qué tengo que hacer: voy a reconstruir el Archivo. Para todos.',
 'kill', 'la_archivista', 1, 600, 800, 'elixir_mayor', 2, NULL, 15, 17),
('frascos_mora', 'Antídoto para el barrio', 'mora',
 'Mora necesita 3 Frascos de alquimia de la Casa Pura para preparar un antídoto.',
 'Los alquimistas de Varek envenenan el agua de los Barrios. Si me traés tres frascos, saco la fórmula y hago el antídoto.',
 'Tres frascos. Los alquimistas envenenan: tené pociones a mano.',
 'Ya tengo la fórmula. Esta noche el barrio duerme sin dolor de panza. Llevate esto, invita la casa.',
 'collect', 'frasco_alquimia', 3, 450, 550, 'pocion_suprema', 3, NULL, 20, 18),
('perros_pip', 'Mi perro no es ese', 'pip',
 'Pip quiere que vencás a 4 Perros de guerra de la Casa Pura.',
 'Los perros de la Casa Pura se llevaron a mi perro Bigote. Bueno, no, Bigote se escapó solo. Pero igual muerden a todos. ¿Me ayudás con cuatro?',
 'Cuatro perros. Muerden dos veces, ¡cuidado!',
 '¡Gracias! Y... mirá quién volvió. ¡Bigote! Tomá, son mis ahorros. Son botones, pero brillan.',
 'kill', 'perro_guerra', 4, 500, 600, 'botas_sigilo', 1, NULL, 20, 19),
('bolsas_alba', 'Lo que es de cada uno', 'alba',
 'Sor Alba quiere recuperar 3 Bolsas robadas para devolvérselas a los vecinos.',
 'Los ladrones de la Niebla le roban a gente que no tiene nada. Traeme tres bolsas y se las devuelvo a sus dueños. Que la Niebla no sea solo de ladrones.',
 'Tres bolsas. Los ladrones esquivan mucho: no te desesperes.',
 'Bendito seas. Hoy tres familias comen. Tomá, rezá conmigo. O no, pero tomá esto.',
 'collect', 'bolsa_robada', 3, 550, 650, 'elixir_mayor', 2, NULL, 21, 20),
('selene_nilo', 'La cazadora', 'nilo_niebla',
 'Vencé a la Capitana Selene en la plaza del reloj de los Barrios de la Niebla.',
 'Selene caza a los nuestros desde hace años. Pero antes era una de nosotros: una Marginada de la Niebla. Ganale. Y si podés... hacela entrar en razón.',
 'Está en la plaza del reloj, al norte. Es rápida: ataca dos veces por turno.',
 'Selene se fue. Dejó su estoque. Y una llave de la Ciudadela. Creo que eso significa que eligió nuestro lado.',
 'kill', 'capitana_selene', 1, 900, 1000, 'elixir_mayor', 3, NULL, 20, 21)
ON CONFLICT (id) DO NOTHING;
