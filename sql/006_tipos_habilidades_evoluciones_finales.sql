-- =====================================================================
-- 006: tipos de habilidad, efectos combinables, habilidades de rama Nv 4
-- y las evoluciones finales (Evolución 3). Idempotente.
-- =====================================================================

-- ---------- Habilidades: categoría y lista de efectos ----------
-- category: ofensiva | estado | potenciacion | recuperacion
--   ofensiva:     el Poder es el daño base; los efectos usan su propio valor.
--   estado:       el Poder es la fuerza del PRIMER efecto (ej. daño del veneno por turno).
--   potenciacion: el Poder es el % del PRIMER efecto (ej. +20% de daño físico).
--   recuperacion: el Poder es el % que recupera el PRIMER efecto (vida o maná).
-- effects: [{"type": "veneno", "value": 9, "turns": 3}, ...]  (ver EFFECTS en el backoffice)
ALTER TABLE skills ADD COLUMN IF NOT EXISTS category varchar(20) DEFAULT 'ofensiva';
ALTER TABLE skills ADD COLUMN IF NOT EXISTS effects jsonb DEFAULT '[]';

-- Habilidades creadas a mano en el backoffice: se convierten del formato viejo
UPDATE skills SET
  category = CASE
    WHEN effect_type IN ('buff_atk','buff_def','buff_atk_def','buff_magic','buff_evasion','buff_crit','buff_evasion_crit') THEN 'potenciacion'
    WHEN effect_type IN ('heal','mp_restore') THEN 'recuperacion'
    ELSE 'ofensiva' END,
  effects = CASE effect_type
    WHEN 'debuff_def' THEN jsonb_build_array(jsonb_build_object('type','quebrado','value',20,'turns',effect_turns))
    WHEN 'debuff_atk' THEN jsonb_build_array(jsonb_build_object('type','debilitado','value',20,'turns',effect_turns))
    WHEN 'buff_atk' THEN jsonb_build_array(jsonb_build_object('type','fuerza','value',power,'turns',effect_turns))
    WHEN 'buff_def' THEN jsonb_build_array(jsonb_build_object('type','guardia','value',power,'turns',effect_turns))
    WHEN 'buff_atk_def' THEN jsonb_build_array(jsonb_build_object('type','fuerza','value',power,'turns',effect_turns), jsonb_build_object('type','guardia','value',power,'turns',effect_turns))
    WHEN 'buff_magic' THEN jsonb_build_array(jsonb_build_object('type','poder_arcano','value',effect_value,'turns',effect_turns))
    WHEN 'buff_evasion' THEN jsonb_build_array(jsonb_build_object('type','evasion','value',effect_value,'turns',effect_turns))
    WHEN 'buff_crit' THEN jsonb_build_array(jsonb_build_object('type','critico','value',effect_value,'turns',effect_turns))
    WHEN 'buff_evasion_crit' THEN jsonb_build_array(jsonb_build_object('type','evasion','value',effect_value,'turns',effect_turns), jsonb_build_object('type','critico','value',effect_value,'turns',effect_turns))
    WHEN 'heal' THEN jsonb_build_array(jsonb_build_object('type','curar','value',25,'turns',0))
    WHEN 'mp_restore' THEN jsonb_build_array(jsonb_build_object('type','restaurar_mp','value',effect_value,'turns',0))
    WHEN 'poison' THEN jsonb_build_array(jsonb_build_object('type','veneno','value',GREATEST(power/2,1),'turns',effect_turns))
    WHEN 'stun' THEN jsonb_build_array(jsonb_build_object('type','aturdir','value',effect_value,'turns',GREATEST(effect_turns,1)))
    WHEN 'lifesteal' THEN jsonb_build_array(jsonb_build_object('type','robo_vida','value',effect_value,'turns',0))
    WHEN 'mana_drain' THEN jsonb_build_array(jsonb_build_object('type','robo_mana','value',effect_value,'turns',0))
    ELSE '[]'::jsonb END
WHERE effects IS NULL OR effects = '[]'::jsonb;

-- Las 53 habilidades del juego (se pisan con la versión nueva)
INSERT INTO skills (id, name, description, class_type, skill_type, category, mp_cost, tp_cost, tp_generated, power, scaling_stat,
                    required_branch_level, required_class_id, hits, effects, effect_type) VALUES
('warrior_basic', 'Golpe Pesado', 'Un golpe con todo el peso del cuerpo. Genera bastantes PT.', 'guerrero', 'basico', 'ofensiva', 0, 0, 20, 10, 'fuerza', 1, NULL, 1, '[]'::jsonb, 'none'),
('warrior_tech_1', 'Rompe Armaduras', 'Pega poco, pero abolla la armadura: el enemigo pierde defensa por unos turnos.', 'guerrero', 'tecnica', 'ofensiva', 0, 30, 10, 6, 'fuerza', 1, NULL, 1, '[{"type": "quebrado", "value": 25, "turns": 3}]'::jsonb, 'quebrado'),
('warrior_magic_1', 'Grito de Guerra', 'Un grito del Linaje del Yunque: tus golpes físicos hacen más daño.', 'guerrero', 'magia', 'potenciacion', 25, 0, 30, 20, 'fuerza', 1, NULL, 1, '[{"type": "fuerza", "value": 20, "turns": 3}]'::jsonb, 'fuerza'),
('warrior_tech_2', 'Doble Tajo', 'Dos cortes rápidos seguidos.', 'guerrero', 'tecnica', 'ofensiva', 0, 40, 10, 10, 'fuerza', 2, NULL, 2, '[]'::jsonb, 'multi_hit'),
('warrior_magic_2', 'Piel de Hierro', 'Tu piel se endurece: recibís menos daño y le devolvés parte al que te pega.', 'guerrero', 'magia', 'potenciacion', 25, 0, 15, 25, 'fuerza', 2, NULL, 1, '[{"type": "guardia", "value": 25, "turns": 3}, {"type": "espinas", "value": 20, "turns": 3}]'::jsonb, 'guardia'),
('warrior_esc_1', 'Muro de Escudos', 'Levantás el escudo: absorbe daño hasta romperse. Más fuerza, más aguanta.', 'guerrero', 'tecnica', 'potenciacion', 0, 35, 20, 30, 'fuerza', 2, 'escudero', 1, '[{"type": "escudo", "value": 30, "turns": 3}]'::jsonb, 'escudo'),
('warrior_tech_3', 'Golpe Sísmico', 'Un golpe contra el suelo que puede dejar aturdido al enemigo.', 'guerrero', 'tecnica', 'ofensiva', 0, 60, 5, 22, 'fuerza', 3, NULL, 1, '[{"type": "aturdir", "value": 30, "turns": 1}]'::jsonb, 'aturdir'),
('warrior_magic_3', 'Furia Ancestral', 'Más daño que el Grito de Guerra, pero te descuidás: recibís más daño mientras dura.', 'guerrero', 'magia', 'potenciacion', 40, 0, 20, 40, 'fuerza', 3, NULL, 1, '[{"type": "furia", "value": 40, "turns": 3}]'::jsonb, 'furia'),
('warrior_cab_1', 'Carga del Caballero', 'Una embestida que deja al enemigo debilitado: pega menos por unos turnos.', 'guerrero', 'tecnica', 'ofensiva', 0, 55, 10, 24, 'fuerza', 3, 'caballero', 1, '[{"type": "debilitado", "value": 25, "turns": 2}]'::jsonb, 'debilitado'),
('warrior_due_1', 'Estocada Triple', 'Tres estocadas precisas que no pueden fallar.', 'guerrero', 'tecnica', 'ofensiva', 0, 50, 10, 10, 'agilidad', 3, 'duelista', 3, '[{"type": "certero", "value": 0, "turns": 0}]'::jsonb, 'certero'),
('warrior_mdb_1', 'Filo Arcano', 'Un tajo cargado de magia que además encanta tu arma por unos turnos.', 'guerrero', 'magia', 'ofensiva', 35, 0, 10, 20, 'fuerza', 3, 'mago_de_batalla', 1, '[{"type": "fuerza", "value": 15, "turns": 2}]'::jsonb, 'fuerza'),
('warrior_tech_4', 'Ira del Yunque', 'Un golpe brutal que atraviesa la mitad de la armadura.', 'guerrero', 'tecnica', 'ofensiva', 0, 70, 0, 36, 'fuerza', 4, NULL, 1, '[{"type": "perforante", "value": 50, "turns": 0}]'::jsonb, 'perforante'),
('warrior_tech_4b', 'Torbellino de Acero', 'Tres giros con el arma que dejan al enemigo debilitado. Cada golpe pega menos que el Doble Tajo.', 'guerrero', 'tecnica', 'ofensiva', 0, 60, 10, 9, 'fuerza', 4, NULL, 3, '[{"type": "debilitado", "value": 15, "turns": 2}]'::jsonb, 'debilitado'),
('warrior_magic_4', 'Grito del Linaje', 'Menos daño extra que el Grito de Guerra, pero también te protege y te cura un poco cada turno.', 'guerrero', 'magia', 'potenciacion', 55, 0, 25, 15, 'fuerza', 4, NULL, 1, '[{"type": "fuerza", "value": 15, "turns": 4}, {"type": "guardia", "value": 15, "turns": 4}, {"type": "regeneracion", "value": 5, "turns": 4}]'::jsonb, 'fuerza'),
('warrior_pal_1', 'Martillo Sagrado', 'Un martillazo que te cura parte del daño y te deja en guardia.', 'guerrero', 'tecnica', 'ofensiva', 0, 60, 10, 28, 'fuerza', 4, 'paladin_yunque', 1, '[{"type": "robo_vida", "value": 35, "turns": 0}, {"type": "guardia", "value": 15, "turns": 2}]'::jsonb, 'robo_vida'),
('warrior_esp_1', 'Hoja Rúnica', 'Acero y magia a la vez: suma tu Mente al daño además de tu Fuerza.', 'guerrero', 'magia', 'ofensiva', 45, 0, 10, 26, 'fuerza', 4, 'espadachin_arcano', 1, '[{"type": "hibrido", "value": 100, "turns": 0}]'::jsonb, 'hibrido'),
('warrior_mae_1', 'Estocada Mortal', 'Dos estocadas que siempre son críticas.', 'guerrero', 'tecnica', 'ofensiva', 0, 65, 10, 16, 'agilidad', 4, 'maestro_esgrima', 2, '[{"type": "critico_seguro", "value": 0, "turns": 0}]'::jsonb, 'critico_seguro'),
('mage_basic', 'Chispa', 'Una chispa de magia. Genera bastantes PT.', 'mago', 'basico', 'ofensiva', 0, 0, 20, 9, 'magia', 1, NULL, 1, '[]'::jsonb, 'none'),
('mage_magic_1', 'Bola de Fuego', 'Daño mágico que deja al enemigo quemándose (y así no puede regenerarse).', 'mago', 'magia', 'ofensiva', 20, 0, 10, 14, 'magia', 1, NULL, 1, '[{"type": "quemadura", "value": 5, "turns": 2}]'::jsonb, 'quemadura'),
('mage_tech_1', 'Golpe Canalizador', 'Un bastonazo que absorbe energía: recuperás maná según el daño.', 'mago', 'tecnica', 'ofensiva', 0, 25, 10, 8, 'magia', 1, NULL, 1, '[{"type": "robo_mana", "value": 60, "turns": 0}]'::jsonb, 'robo_mana'),
('mage_tech_med', 'Meditación', 'Respirás hondo: recuperás parte de tu maná máximo.', 'mago', 'tecnica', 'recuperacion', 0, 20, 0, 30, 'magia', 1, NULL, 1, '[{"type": "restaurar_mp", "value": 30, "turns": 0}]'::jsonb, 'restaurar_mp'),
('mage_magic_2', 'Rayo Encadenado', 'Dos descargas que dejan al enemigo entumecido: esquiva menos.', 'mago', 'magia', 'ofensiva', 30, 0, 10, 11, 'magia', 2, NULL, 2, '[{"type": "ralentizado", "value": 15, "turns": 2}]'::jsonb, 'ralentizado'),
('mage_magic_3', 'Curación Menor', 'Recuperás parte de tu vida máxima.', 'mago', 'magia', 'recuperacion', 25, 0, 10, 25, 'magia', 2, NULL, 1, '[{"type": "curar", "value": 25, "turns": 0}]'::jsonb, 'curar'),
('mage_tech_conc', 'Concentración Arcana', 'Enfocás tu linaje roto: tus magias hacen más daño por unos turnos.', 'mago', 'tecnica', 'potenciacion', 0, 35, 0, 35, 'magia', 2, NULL, 1, '[{"type": "poder_arcano", "value": 35, "turns": 3}]'::jsonb, 'poder_arcano'),
('mage_apr_1', 'Escudo Arcano', 'Un escudo de energía que absorbe daño y te devuelve un poco de maná cada turno.', 'mago', 'magia', 'potenciacion', 30, 0, 15, 25, 'magia', 2, 'aprendiz', 1, '[{"type": "escudo", "value": 25, "turns": 3}, {"type": "flujo_mana", "value": 5, "turns": 3}]'::jsonb, 'escudo'),
('mage_tech_2', 'Sifón Arcano', 'Roba menos maná que el Golpe Canalizador, pero marca al enemigo: recibe más daño.', 'mago', 'tecnica', 'ofensiva', 0, 40, 10, 16, 'magia', 3, NULL, 1, '[{"type": "robo_mana", "value": 40, "turns": 0}, {"type": "marcado", "value": 15, "turns": 3}]'::jsonb, 'robo_mana'),
('mage_magic_4', 'Meteoro', 'El golpe mágico más fuerte de un solo impacto. Cae del cielo: no se puede esquivar.', 'mago', 'magia', 'ofensiva', 50, 0, 10, 32, 'magia', 3, NULL, 1, '[{"type": "certero", "value": 0, "turns": 0}]'::jsonb, 'certero'),
('mage_bru_1', 'Maldición Sombría', 'Veneno más débil que el de una daga, pero además deja al enemigo debilitado.', 'mago', 'magia', 'estado', 35, 0, 15, 6, 'magia', 3, 'brujo_sombrio', 1, '[{"type": "veneno", "value": 6, "turns": 3}, {"type": "debilitado", "value": 20, "turns": 3}]'::jsonb, 'veneno'),
('mage_hec_1', 'Tormenta Arcana', 'Tres rayos mágicos seguidos que pueden dejar al enemigo aturdido.', 'mago', 'magia', 'ofensiva', 60, 0, 10, 13, 'magia', 3, 'hechicero', 3, '[{"type": "aturdir", "value": 20, "turns": 1}]'::jsonb, 'aturdir'),
('mage_tem_1', 'Luz Sagrada', 'Te cura y te limpia de venenos y otros males.', 'mago', 'magia', 'recuperacion', 40, 0, 10, 35, 'magia', 3, 'templario', 1, '[{"type": "curar", "value": 35, "turns": 0}, {"type": "purificar", "value": 0, "turns": 0}]'::jsonb, 'curar'),
('mage_magic_5', 'Infierno', 'Menos daño directo que el Meteoro, pero quema más tiempo que la Bola de Fuego y además rompe la armadura.', 'mago', 'magia', 'ofensiva', 60, 0, 10, 16, 'magia', 4, NULL, 1, '[{"type": "quemadura", "value": 9, "turns": 4}, {"type": "quebrado", "value": 20, "turns": 2}]'::jsonb, 'quemadura'),
('mage_tech_4', 'Pozo de Maná', 'Por varios turnos recuperás maná solo y tus magias pegan un poco más.', 'mago', 'tecnica', 'potenciacion', 0, 45, 0, 8, 'magia', 4, NULL, 1, '[{"type": "flujo_mana", "value": 8, "turns": 4}, {"type": "poder_arcano", "value": 15, "turns": 4}]'::jsonb, 'flujo_mana'),
('mage_magic_6', 'Nova de Escarcha', 'Congela al enemigo: puede perder el turno y queda lento por un rato.', 'mago', 'magia', 'estado', 45, 0, 10, 50, 'magia', 4, NULL, 1, '[{"type": "aturdir", "value": 50, "turns": 1}, {"type": "ralentizado", "value": 30, "turns": 3}]'::jsonb, 'aturdir'),
('mage_cru_1', 'Juramento del Astro', 'Potencia tu magia y te protege a la vez.', 'mago', 'magia', 'potenciacion', 50, 0, 20, 25, 'magia', 4, 'cruzado_astro', 1, '[{"type": "poder_arcano", "value": 25, "turns": 3}, {"type": "guardia", "value": 20, "turns": 3}]'::jsonb, 'poder_arcano'),
('mage_arc_1', 'Cataclismo', 'Gasta todos tus PT: cuantos más tengas, más daño hace.', 'mago', 'magia', 'ofensiva', 80, 0, 0, 45, 'magia', 4, 'archimago', 1, '[{"type": "consumir_pt", "value": 50, "turns": 0}]'::jsonb, 'consumir_pt'),
('mage_nig_1', 'Pacto de Sangre', 'Una maldición que le saca vida al enemigo cada turno y te la pasa a vos.', 'mago', 'magia', 'estado', 45, 0, 15, 6, 'magia', 4, 'nigromante', 1, '[{"type": "vampirico", "value": 6, "turns": 4}]'::jsonb, 'vampirico'),
('rogue_basic', 'Puñalada', 'Una puñalada rápida. Es el básico que más PT genera.', 'asesino', 'basico', 'ofensiva', 0, 0, 25, 8, 'agilidad', 1, NULL, 1, '[]'::jsonb, 'none'),
('rogue_tech_1', 'Corte Rápido', 'Dos cortes que dejan al enemigo sangrando.', 'asesino', 'tecnica', 'ofensiva', 0, 25, 10, 9, 'agilidad', 1, NULL, 2, '[{"type": "sangrado", "value": 3, "turns": 2}]'::jsonb, 'sangrado'),
('rogue_magic_1', 'Bomba de Humo', 'Una nube de humo: te vuelve difícil de golpear por unos turnos.', 'asesino', 'magia', 'potenciacion', 20, 0, 15, 25, 'agilidad', 1, NULL, 1, '[{"type": "evasion", "value": 25, "turns": 2}]'::jsonb, 'evasion'),
('rogue_tech_2', 'Daga Envenenada', 'Envenena al enemigo: pierde vida cada turno.', 'asesino', 'tecnica', 'estado', 0, 35, 10, 9, 'agilidad', 2, NULL, 1, '[{"type": "veneno", "value": 9, "turns": 3}]'::jsonb, 'veneno'),
('rogue_magic_2', 'Paso Sombrío', 'Te movés entre sombras buscando el punto débil: más probabilidad de crítico.', 'asesino', 'magia', 'potenciacion', 25, 0, 20, 30, 'agilidad', 2, NULL, 1, '[{"type": "critico", "value": 30, "turns": 3}]'::jsonb, 'critico'),
('rogue_rat_1', 'Golpe Bajo', 'Un golpe sucio con tierra a los ojos: el enemigo queda cegado y falla más.', 'asesino', 'tecnica', 'ofensiva', 0, 30, 10, 12, 'agilidad', 2, 'ratero', 1, '[{"type": "cegado", "value": 25, "turns": 2}]'::jsonb, 'cegado'),
('rogue_tech_3', 'Danza de Cuchillas', 'Tres cortes mientras bailás: después es más difícil pegarte.', 'asesino', 'tecnica', 'ofensiva', 0, 55, 10, 11, 'agilidad', 3, NULL, 3, '[{"type": "evasion", "value": 15, "turns": 1}]'::jsonb, 'evasion'),
('rogue_magic_3', 'Velo de Sombras', 'Menos evasión que la Bomba de Humo, pero también más crítico.', 'asesino', 'magia', 'potenciacion', 35, 0, 15, 20, 'agilidad', 3, NULL, 1, '[{"type": "evasion", "value": 20, "turns": 3}, {"type": "critico", "value": 20, "turns": 3}]'::jsonb, 'evasion'),
('rogue_ase_1', 'Ejecución', 'Un golpe enorme que pega todavía más si el enemigo está malherido.', 'asesino', 'tecnica', 'ofensiva', 0, 60, 5, 36, 'agilidad', 3, 'asesino', 1, '[{"type": "ejecucion", "value": 60, "turns": 0}]'::jsonb, 'ejecucion'),
('rogue_mer_1', 'Golpe Mercenario', 'Si con este golpe lo matás, te llevás más oro.', 'asesino', 'tecnica', 'ofensiva', 0, 50, 10, 30, 'agilidad', 3, 'mercenario', 1, '[{"type": "botin", "value": 50, "turns": 0}]'::jsonb, 'botin'),
('rogue_ilu_1', 'Ilusión Aturdidora', 'Una ilusión que puede aturdir al enemigo y lo deja cegado.', 'asesino', 'magia', 'estado', 40, 0, 10, 60, 'agilidad', 3, 'ilusionista', 1, '[{"type": "aturdir", "value": 60, "turns": 1}, {"type": "cegado", "value": 25, "turns": 2}]'::jsonb, 'aturdir'),
('rogue_tech_4', 'Mil Cortes', 'Cinco cortes seguidos; cada uno te cura un poco.', 'asesino', 'tecnica', 'ofensiva', 0, 70, 0, 8, 'agilidad', 4, NULL, 5, '[{"type": "robo_vida", "value": 15, "turns": 0}]'::jsonb, 'robo_vida'),
('rogue_tech_4b', 'Toxina Paralizante', 'Un veneno más suave que el de la daga pero dura más y lo deja lento.', 'asesino', 'tecnica', 'estado', 0, 55, 10, 7, 'agilidad', 4, NULL, 1, '[{"type": "veneno", "value": 7, "turns": 4}, {"type": "ralentizado", "value": 25, "turns": 3}]'::jsonb, 'veneno'),
('rogue_magic_4', 'Danza de la Niebla', 'Más evasión, y cada vez que esquivás, contraatacás.', 'asesino', 'magia', 'potenciacion', 50, 0, 20, 25, 'agilidad', 4, NULL, 1, '[{"type": "evasion", "value": 25, "turns": 3}, {"type": "contraataque", "value": 60, "turns": 3}]'::jsonb, 'evasion'),
('rogue_caz_1', 'Marca del Cazador', 'Marcás a tu presa: recibe mucho más daño y pierde defensa.', 'asesino', 'tecnica', 'estado', 0, 45, 15, 30, 'agilidad', 4, 'cazarrecompensas', 1, '[{"type": "marcado", "value": 30, "turns": 4}, {"type": "quebrado", "value": 20, "turns": 4}]'::jsonb, 'marcado'),
('rogue_esp_1', 'Prisma de Espejos', 'Tus reflejos devuelven gran parte del daño que recibís y te hacen esquivar un poco más.', 'asesino', 'magia', 'potenciacion', 45, 0, 20, 40, 'agilidad', 4, 'maestro_espejos', 1, '[{"type": "espinas", "value": 40, "turns": 3}, {"type": "evasion", "value": 10, "turns": 3}]'::jsonb, 'espinas'),
('rogue_som_1', 'Muerte Silenciosa', 'Un golpe que ignora toda la armadura y no puede fallar.', 'asesino', 'tecnica', 'ofensiva', 0, 100, 0, 55, 'agilidad', 4, 'sombra_silente', 1, '[{"type": "perforante", "value": 100, "turns": 0}, {"type": "certero", "value": 0, "turns": 0}]'::jsonb, 'perforante')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, description = EXCLUDED.description, class_type = EXCLUDED.class_type, skill_type = EXCLUDED.skill_type,
  category = EXCLUDED.category, mp_cost = EXCLUDED.mp_cost, tp_cost = EXCLUDED.tp_cost, tp_generated = EXCLUDED.tp_generated,
  power = EXCLUDED.power, scaling_stat = EXCLUDED.scaling_stat, required_branch_level = EXCLUDED.required_branch_level,
  required_class_id = EXCLUDED.required_class_id, hits = EXCLUDED.hits, effects = EXCLUDED.effects, effect_type = EXCLUDED.effect_type;

-- ---------- Clases ----------
-- Los niveles de rama llegan a 4: Evolución 1 pide rama Nv 2, Evolución 2 rama Nv 3, Evolución 3 rama Nv 4.
UPDATE classes SET req_branch_level = 2 WHERE tier = 1 AND unlock_mode = 'evolution';
UPDATE classes SET req_branch_level = 3 WHERE tier = 2 AND unlock_mode = 'evolution';

INSERT INTO classes (id, name, description, tier, parent_class_id, focus_branch, is_secret, passive_name, passive_description,
                     passive_stat, passive_value, req_level, req_branch_level, req_fuerza, req_magia, req_agilidad, req_fragments, unlock_mode) VALUES
('paladin_yunque', 'Paladín del Yunque', 'El caballero que ya no retrocede. Aguanta lo que sea y devuelve cada golpe.', 3, 'caballero', 'guerrero', false,
 'Bastión eterno', 'Recibís bastante menos daño.', 'def_pct', 25, 30, 4, 40, 0, 0, 3, 'evolution'),
('maestro_esgrima', 'Maestro de Esgrima', 'Cada estocada es una lección. Sus críticos son famosos en todo Valdoria.', 3, 'duelista', 'guerrero', false,
 'Filo perfecto', 'Mucha más probabilidad de crítico.', 'crit', 15, 30, 4, 40, 0, 0, 3, 'evolution'),
('espadachin_arcano', 'Espadachín Arcano', 'Graba runas en su espada. El acero y la magia le responden por igual.', 3, 'mago_de_batalla', 'guerrero', false,
 'Runas del acero', 'Tus magias hacen más daño.', 'magic_pct', 20, 30, 4, 40, 0, 0, 3, 'evolution'),
('archimago', 'Archimago', 'Domina el Linaje del Astro como nadie desde la Quiebra.', 3, 'hechicero', 'mago', false,
 'Mente infinita', 'Tus magias hacen muchísimo más daño.', 'magic_pct', 40, 30, 4, 0, 40, 0, 3, 'evolution'),
('cruzado_astro', 'Cruzado del Astro', 'Un templario que juró usar la magia para proteger a los Marginados.', 3, 'templario', 'mago', false,
 'Fe del Astro', 'Mucha más vida máxima.', 'hp_pct', 25, 30, 4, 0, 40, 0, 3, 'evolution'),
('nigromante', 'Nigromante', 'Hizo un pacto con lo que quedó de la Quiebra. Nadie quiere saber cuál.', 3, 'brujo_sombrio', 'mago', false,
 'Reserva profana', 'Mucho más maná máximo.', 'mp_pct', 40, 30, 4, 0, 40, 0, 3, 'evolution'),
('sombra_silente', 'Sombra Silente', 'Nadie lo vio llegar. Nadie lo vio irse. El enemigo ya estaba en el piso.', 3, 'asesino', 'asesino', false,
 'Sigilo absoluto', 'Muchísima más probabilidad de crítico.', 'crit', 25, 30, 4, 0, 0, 40, 3, 'evolution'),
('cazarrecompensas', 'Cazarrecompensas', 'Cobra por cada presa. Y nunca deja una presa sin cobrar.', 3, 'mercenario', 'asesino', false,
 'Cazador nato', 'Tus golpes hacen más daño.', 'atk_pct', 20, 30, 4, 0, 0, 40, 3, 'evolution'),
('maestro_espejos', 'Maestro de Espejos', 'Lucha rodeado de reflejos. Pegarle al verdadero es cuestión de suerte.', 3, 'ilusionista', 'asesino', false,
 'Mil reflejos', 'Mucha más evasión.', 'evasion', 15, 30, 4, 0, 0, 40, 3, 'evolution')
ON CONFLICT (id) DO NOTHING;
