-- =====================================================================
-- 005: bestiario. Cada enemigo tiene una familia; al vencer `mastery_kills`
-- veces a un enemigo, el jugador gana +`mastery_bonus`% de daño contra su familia.
-- Idempotente: se puede correr más de una vez.
-- =====================================================================

-- slime | planta | bestia | humano | no_muerto | constructo | dragon | magico
ALTER TABLE enemies ADD COLUMN IF NOT EXISTS family varchar(20) DEFAULT 'bestia';
ALTER TABLE enemies ADD COLUMN IF NOT EXISTS mastery_kills integer DEFAULT 10;
ALTER TABLE enemies ADD COLUMN IF NOT EXISTS mastery_bonus integer DEFAULT 10;

-- Veces que el jugador venció a cada enemigo: {"slime": 12, "lobo_sarnoso": 3}
ALTER TABLE player_saves ADD COLUMN IF NOT EXISTS bestiary jsonb DEFAULT '{}';

UPDATE enemies SET family = 'slime',  mastery_kills = 10, mastery_bonus = 10 WHERE id = 'slime';
UPDATE enemies SET family = 'planta', mastery_kills = 10, mastery_bonus = 10 WHERE id = 'hongo_saltarin';
UPDATE enemies SET family = 'bestia', mastery_kills = 10, mastery_bonus = 10 WHERE id = 'lobo_sarnoso';
-- Los jefes se vencen una sola vez: dominarlos da un bonus más grande
UPDATE enemies SET family = 'slime',  mastery_kills = 1,  mastery_bonus = 15 WHERE id = 'rey_gelatino';
