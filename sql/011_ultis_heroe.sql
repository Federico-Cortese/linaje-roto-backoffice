-- =====================================================================
-- 011: Ultis (habilidad definitiva de cada clase) y las habilidades únicas del Héroe.
-- skill_type = 'ulti': viene con la clase (required_class_id). Se usa con 100 PT o más
-- y gasta todos los PT; con más de 100 PT es más fuerte (hasta x1,5 con 200 PT).
-- El Marginado no tiene ulti. La del Héroe es Excalibur.
-- Las habilidades del Héroe escalan con todas las estadísticas (scaling_stat = 'todas').
-- Idempotente: se puede correr más de una vez.
-- =====================================================================
INSERT INTO skills (id, name, description, class_type, skill_type, mp_cost, tp_cost, tp_generated, power, scaling_stat,
                    required_branch_level, required_class_id, effect_type, effect_value, effect_turns, hits, category, effects)
SELECT v.id, v.name, v.description, COALESCE((SELECT focus_branch FROM classes WHERE id = v.cls), 'heroe'), 'ulti',
       0, 100, 0, v.power, v.scaling, 1, v.cls, 'none', 0, 0, v.hits, v.cat, v.effects::jsonb
FROM (VALUES
  -- Clases de nivel 1
  ('ulti_escudero', 'Muralla del Yunque', 'Levantás un escudo enorme y te plantás: absorbe muchísimo daño y recibís menos.', 'escudero', 70, 'fuerza', 1, 'potenciacion',
   '[{"type":"escudo","value":70,"turns":3},{"type":"guardia","value":30,"turns":3}]'),
  ('ulti_aprendiz', 'Lluvia de Astros', 'Tres estrellas caen del cielo sobre el enemigo.', 'aprendiz', 60, 'magia', 3, 'ofensiva', '[]'),
  ('ulti_ratero', 'Mil Cortes', 'Cinco cortes tan rápidos que no se ven. El último siempre es crítico.', 'ratero', 22, 'agilidad', 5, 'ofensiva',
   '[{"type":"certero","value":0,"turns":0}]'),
  -- Clases de nivel 2
  ('ulti_caballero', 'Juicio del Baluarte', 'Un golpe con todo el peso de la armadura. Deja al enemigo debilitado.', 'caballero', 150, 'fuerza', 1, 'ofensiva',
   '[{"type":"debilitado","value":30,"turns":2}]'),
  ('ulti_templario', 'Sello Sagrado', 'Un sello de luz que te cura, te limpia de males y te protege.', 'templario', 60, 'magia', 1, 'recuperacion',
   '[{"type":"curar","value":60,"turns":0},{"type":"purificar","value":0,"turns":0},{"type":"escudo","value":60,"turns":3}]'),
  ('ulti_mercenario', 'Golpe a Sueldo', 'El golpe que cobra el doble. Siempre crítico y deja más oro.', 'mercenario', 150, 'agilidad', 1, 'ofensiva',
   '[{"type":"critico_seguro","value":0,"turns":0},{"type":"botin","value":100,"turns":0}]'),
  ('ulti_mago_batalla', 'Filo Astral', 'La espada se llena de magia: pega con fuerza y con mente a la vez.', 'mago_de_batalla', 140, 'fuerza', 1, 'ofensiva',
   '[{"type":"hibrido","value":100,"turns":0}]'),
  ('ulti_hechicero', 'Meteoro Arcano', 'Un meteoro que deja al enemigo ardiendo.', 'hechicero', 170, 'magia', 1, 'ofensiva',
   '[{"type":"quemadura","value":20,"turns":3}]'),
  ('ulti_ilusionista', 'Mil Espejos', 'Te llenás de reflejos: esquivás casi todo y cada esquive devuelve el golpe.', 'ilusionista', 45, 'agilidad', 1, 'potenciacion',
   '[{"type":"evasion","value":45,"turns":3},{"type":"contraataque","value":80,"turns":3}]'),
  ('ulti_duelista', 'Danza de Acero', 'Cuatro estocadas que no fallan.', 'duelista', 40, 'fuerza', 4, 'ofensiva',
   '[{"type":"certero","value":0,"turns":0}]'),
  ('ulti_asesino', 'Sentencia', 'Un golpe al punto débil. Contra un enemigo herido, es mortal.', 'asesino', 150, 'agilidad', 1, 'ofensiva',
   '[{"type":"ejecucion","value":100,"turns":0}]'),
  ('ulti_brujo', 'Pacto Sombrío', 'Una maldición que le roba la vida al enemigo y te la da a vos.', 'brujo_sombrio', 140, 'magia', 1, 'ofensiva',
   '[{"type":"robo_vida","value":40,"turns":0},{"type":"vampirico","value":20,"turns":3}]'),
  -- Clases finales
  ('ulti_paladin', 'Martillo del Yunque Eterno', 'Un golpe que hace temblar el suelo. Suele dejar al enemigo aturdido.', 'paladin_yunque', 230, 'fuerza', 1, 'ofensiva',
   '[{"type":"aturdir","value":70,"turns":1}]'),
  ('ulti_esgrima', 'Estocada Perfecta', 'La estocada de la que hablan en todo Valdoria: crítica y atraviesa la armadura.', 'maestro_esgrima', 240, 'fuerza', 1, 'ofensiva',
   '[{"type":"critico_seguro","value":0,"turns":0},{"type":"perforante","value":60,"turns":0}]'),
  ('ulti_espadachin', 'Runa Final', 'Graba la última runa en la espada: acero y magia juntos, y fuego.', 'espadachin_arcano', 200, 'fuerza', 1, 'ofensiva',
   '[{"type":"hibrido","value":120,"turns":0},{"type":"quemadura","value":25,"turns":3}]'),
  ('ulti_archimago', 'Supernova', 'Una estrella que explota frente al enemigo.', 'archimago', 260, 'magia', 1, 'ofensiva',
   '[{"type":"quemadura","value":30,"turns":3}]'),
  ('ulti_cruzado', 'Estrella Guardiana', 'La luz del Astro te cura por completo y te sigue curando.', 'cruzado_astro', 100, 'magia', 1, 'recuperacion',
   '[{"type":"curar","value":100,"turns":0},{"type":"regeneracion","value":10,"turns":3},{"type":"escudo","value":80,"turns":3}]'),
  ('ulti_nigromante', 'Legión de la Quiebra', 'Tres sombras de la Quiebra atacan y te devuelven lo que roban.', 'nigromante', 80, 'magia', 3, 'ofensiva',
   '[{"type":"robo_vida","value":30,"turns":0},{"type":"robo_mana","value":30,"turns":0}]'),
  ('ulti_sombra', 'Muerte Silenciosa', 'Nadie la vio venir. Contra un enemigo herido, termina todo.', 'sombra_silente', 250, 'agilidad', 1, 'ofensiva',
   '[{"type":"ejecucion","value":150,"turns":0},{"type":"certero","value":0,"turns":0}]'),
  ('ulti_cazarrecompensas', 'Cobro Final', 'Marca a la presa y cobra con intereses.', 'cazarrecompensas', 200, 'agilidad', 1, 'ofensiva',
   '[{"type":"marcado","value":30,"turns":3},{"type":"botin","value":200,"turns":0}]'),
  ('ulti_espejos', 'Reflejo Infinito', 'Cada golpe que te dan vuelve multiplicado.', 'maestro_espejos', 100, 'agilidad', 1, 'potenciacion',
   '[{"type":"espinas","value":100,"turns":3},{"type":"contraataque","value":100,"turns":3},{"type":"evasion","value":30,"turns":3}]'),
  -- Héroe
  ('ulti_excalibur', 'Excalibur', 'La espada del linaje roto se vuelve de luz y crece hasta el cielo. Con 200 PT, nada la detiene.', 'heroe', 400, 'todas', 1, 'ofensiva', '[]')
) AS v(id, name, description, cls, power, scaling, hits, cat, effects)
WHERE EXISTS (SELECT 1 FROM classes WHERE id = v.cls)
ON CONFLICT (id) DO NOTHING;

-- ---------- Habilidades únicas del Héroe (se suman como quinta opción) ----------
INSERT INTO skills (id, name, description, class_type, skill_type, mp_cost, tp_cost, tp_generated, power, scaling_stat,
                    required_branch_level, required_class_id, effect_type, effect_value, effect_turns, hits, category, effects) VALUES
('heroe_basic', 'Corte del Linaje', 'El básico del Héroe. Escala con todas tus estadísticas y llena mucho la barra de PT.', 'heroe', 'basico',
 0, 0, 45, 25, 'todas', 1, 'heroe', 'none', 0, 0, 1, 'ofensiva', '[]'),
('heroe_tech', 'Luz del Marginado', 'Dos cortes de luz. Escala con todas tus estadísticas y genera muchos PT.', 'heroe', 'tecnica',
 0, 0, 60, 55, 'todas', 1, 'heroe', 'none', 0, 0, 2, 'ofensiva', '[]'),
('heroe_magic', 'Gracia de Moco', 'Moco te cubre desde adentro: te cura y te protege. También genera PT.', 'heroe', 'magia',
 30, 0, 50, 35, 'todas', 1, 'heroe', 'none', 0, 0, 1, 'recuperacion',
 '[{"type":"curar","value":35,"turns":0},{"type":"escudo","value":80,"turns":2}]')
ON CONFLICT (id) DO NOTHING;
