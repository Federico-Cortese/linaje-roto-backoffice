-- =====================================================================
-- 001: PT persistentes, requisitos de habilidades, 4 slots por tipo
--      y catálogo de clases (evoluciones). Es idempotente: se puede
--      correr más de una vez sin romper nada.
-- =====================================================================

-- 1) Los PT se guardan con la partida
ALTER TABLE player_saves ADD COLUMN IF NOT EXISTS current_tp integer DEFAULT 0;

-- 2) Requisitos de cada habilidad
--    required_branch_level: nivel de la rama (columna) necesario
--    required_class_id: NULL = habilidad general (cualquier clase);
--                       con valor = exclusiva de esa clase
ALTER TABLE skills ADD COLUMN IF NOT EXISTS required_branch_level integer DEFAULT 1;
ALTER TABLE skills ADD COLUMN IF NOT EXISTS required_class_id varchar(50);

-- 3) Hasta 4 técnicas y 4 magias equipadas
ALTER TABLE player_equipped_skills ADD COLUMN IF NOT EXISTS equipped_technique_3_id varchar(50) REFERENCES skills(id);
ALTER TABLE player_equipped_skills ADD COLUMN IF NOT EXISTS equipped_technique_4_id varchar(50) REFERENCES skills(id);
ALTER TABLE player_equipped_skills ADD COLUMN IF NOT EXISTS equipped_magic_3_id varchar(50) REFERENCES skills(id);
ALTER TABLE player_equipped_skills ADD COLUMN IF NOT EXISTS equipped_magic_4_id varchar(50) REFERENCES skills(id);

-- 4) Catálogo de clases
--    tier: 0 = Marginado, 1 = primera evolución, 2 = segunda, 3 = final
--    passive_stat: hp_pct | mp_pct | atk_pct | def_pct | magic_pct | crit | evasion | tp_gain_pct | all_pct
CREATE TABLE IF NOT EXISTS classes (
    id varchar(50) PRIMARY KEY,
    name varchar(100) NOT NULL,
    description text,
    tier integer NOT NULL DEFAULT 1,
    parent_class_id varchar(50),
    focus_branch varchar(20),
    is_secret boolean DEFAULT false,
    passive_name varchar(100),
    passive_description text,
    passive_stat varchar(30),
    passive_value integer DEFAULT 0,
    req_level integer DEFAULT 1,
    req_branch_level integer DEFAULT 1,
    req_fuerza integer DEFAULT 0,
    req_magia integer DEFAULT 0,
    req_agilidad integer DEFAULT 0,
    icon text,
    created_at timestamp DEFAULT now()
);

-- 5) Contenido inicial (borrador editable desde el Backoffice)
INSERT INTO classes (id, name, description, tier, parent_class_id, focus_branch, is_secret,
                     passive_name, passive_description, passive_stat, passive_value,
                     req_level, req_branch_level, req_fuerza, req_magia, req_agilidad) VALUES
('marginado', 'Marginado', 'Un don nadie sin rumbo. Todo empieza acá.', 0, NULL, NULL, false,
 'Instinto de supervivencia', '+10% de PT generados.', 'tp_gain_pct', 10, 1, 1, 0, 0, 0),

-- Primera evolución
('escudero', 'Escudero', 'Aprendió a resistir antes que a golpear.', 1, 'marginado', 'guerrero', false,
 'Piel curtida', '+15% de defensa.', 'def_pct', 15, 10, 3, 15, 0, 0),
('aprendiz', 'Aprendiz', 'Descubrió que la magia responde a quien la estudia.', 1, 'marginado', 'mago', false,
 'Mente despierta', '+20% de maná máximo.', 'mp_pct', 20, 10, 3, 0, 15, 0),
('ratero', 'Ratero', 'Sobrevivió en las calles siendo más rápido que el resto.', 1, 'marginado', 'asesino', false,
 'Pies ligeros', '+5% de evasión.', 'evasion', 5, 10, 3, 0, 0, 15),

-- Segunda evolución (desde Escudero)
('caballero', 'Caballero', 'Un muro de acero al frente de la batalla.', 2, 'escudero', 'guerrero', false,
 'Baluarte', '+20% de vida máxima.', 'hp_pct', 20, 20, 8, 25, 0, 0),
('templario', 'Templario', 'Un guerrero que juró su espada a la magia.', 2, 'escudero', 'mago', false,
 'Juramento arcano', '+15% de daño mágico.', 'magic_pct', 15, 20, 8, 0, 25, 0),
('mercenario', 'Mercenario', 'Pelea por oro y nunca falla un golpe importante.', 2, 'escudero', 'asesino', false,
 'A sueldo', '+8% de probabilidad de crítico.', 'crit', 8, 20, 8, 0, 0, 25),

-- Segunda evolución (desde Aprendiz)
('mago_de_batalla', 'Mago de batalla', 'Combina hechizos con el filo de un arma.', 2, 'aprendiz', 'guerrero', false,
 'Filo arcano', '+15% de ataque.', 'atk_pct', 15, 20, 8, 25, 0, 0),
('hechicero', 'Hechicero', 'Domina la magia en su forma más pura.', 2, 'aprendiz', 'mago', false,
 'Torrente arcano', '+25% de daño mágico.', 'magic_pct', 25, 20, 8, 0, 25, 0),
('ilusionista', 'Ilusionista', 'Nunca está donde el enemigo cree.', 2, 'aprendiz', 'asesino', false,
 'Espejismo', '+10% de evasión.', 'evasion', 10, 20, 8, 0, 0, 25),

-- Segunda evolución (desde Ratero)
('duelista', 'Duelista', 'Convirtió la pelea callejera en un arte.', 2, 'ratero', 'guerrero', false,
 'Estocada certera', '+20% de ataque.', 'atk_pct', 20, 20, 8, 25, 0, 0),
('brujo_sombrio', 'Brujo sombrío', 'Hizo un pacto con las sombras a cambio de poder.', 2, 'ratero', 'mago', false,
 'Pacto sombrío', '+25% de PT generados.', 'tp_gain_pct', 25, 20, 8, 0, 25, 0),
('asesino', 'Asesino', 'Un solo golpe, en el momento justo.', 2, 'ratero', 'asesino', false,
 'Golpe letal', '+15% de probabilidad de crítico.', 'crit', 15, 20, 8, 0, 0, 25),

-- Clase secreta: llegar a nivel 40 sin haber evolucionado nunca
('heroe', 'Héroe', 'Llegó a la cima sin cambiar nunca quién era.', 3, 'marginado', NULL, true,
 'Voluntad del héroe', '+15% de vida, maná, ataque y defensa.', 'all_pct', 15, 40, 1, 0, 0, 0)
ON CONFLICT (id) DO NOTHING;

-- 6) Las partidas viejas con clase vacía pasan a Marginado
UPDATE player_saves SET current_class_id = 'marginado' WHERE current_class_id IS NULL OR current_class_id = '';
