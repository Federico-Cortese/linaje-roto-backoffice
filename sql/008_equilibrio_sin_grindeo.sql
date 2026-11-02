-- 008: equilibrio para un juego corto, sin grindeo.
-- Recorriendo cada zona una vez (unos 7-12 combates) y haciendo las misiones se llega
-- al nivel justo para su jefe. Va junto con la nueva curva de XP del juego (40 * nivel^1.3).
-- Se puede correr más de una vez.

-- ---------- XP de los enemigos ----------
UPDATE enemies SET xp_reward = 28  WHERE id = 'slime';
UPDATE enemies SET xp_reward = 40  WHERE id = 'hongo_saltarin';
UPDATE enemies SET xp_reward = 55  WHERE id = 'lobo_sarnoso';
UPDATE enemies SET xp_reward = 320 WHERE id = 'rey_gelatino';
UPDATE enemies SET xp_reward = 60  WHERE id = 'rana_venenosa';
UPDATE enemies SET xp_reward = 72  WHERE id = 'mosquito_colosal';
UPDATE enemies SET xp_reward = 88  WHERE id = 'espantapajaros';
UPDATE enemies SET xp_reward = 550 WHERE id = 'bruja_cenagosa';

-- ---------- Botín: los materiales de misión caen más seguido ----------
UPDATE enemy_drops SET chance = 75 WHERE enemy_id = 'slime'            AND item_id = 'gel_slime';
UPDATE enemy_drops SET chance = 70 WHERE enemy_id = 'hongo_saltarin'   AND item_id = 'espora_hongo';
UPDATE enemy_drops SET chance = 75 WHERE enemy_id = 'lobo_sarnoso'     AND item_id = 'colmillo_lobo';
UPDATE enemy_drops SET chance = 75 WHERE enemy_id = 'mosquito_colosal' AND item_id = 'ala_mosquito';
UPDATE enemy_drops SET chance = 70 WHERE enemy_id = 'espantapajaros'   AND item_id = 'paja_encantada';

-- ---------- Misiones: menos cantidad y XP acorde (siguen dando oro e ítems) ----------
UPDATE quests SET amount = 4, reward_xp = 35,
  description = 'Bautista quiere que vencás a 4 slimes en el Bosque Susurrante: se le meten en los barriles.',
  offer_text = 'Los slimes del bosque se me meten en los barriles de cerveza. ¿Me sacás cuatro de encima? Te pago bien.',
  complete_text = '¡Cuatro slimes menos! Tomá, te lo ganaste. Y una ronda de pociones, invita la casa.'
WHERE id = 'plaga_slimes';

UPDATE quests SET reward_xp = 30 WHERE id = 'sopa_gelatina';

UPDATE quests SET amount = 4, reward_xp = 50,
  description = 'Fen quiere 4 Esporas de hongo para un experimento que mejor no explicar.',
  offer_text = 'Estoy investigando por qué los hongos del bosque saltan. Necesito cuatro esporas. Es ciencia. Más o menos.'
WHERE id = 'esporas_fen';

UPDATE quests SET reward_xp = 55 WHERE id = 'colmillos_forja';
UPDATE quests SET reward_xp = 90 WHERE id = 'rey_gelatina';

UPDATE quests SET amount = 3, reward_xp = 70,
  description = 'Nilo compra Alas de mosquito del Pantano Lodazal. Quiere 3.',
  offer_text = 'Las alas de los mosquitos del pantano no hacen ruido. Para mi trabajo, eso vale oro. Traeme tres.',
  progress_text = 'Tres alas. Sin ruido. Ya sabés dónde están los mosquitos.'
WHERE id = 'alas_nilo';

UPDATE quests SET amount = 4, reward_xp = 95,
  description = 'Ilse quiere que vencás a 4 Ranas venenosas que le comen las hierbas.',
  offer_text = 'Hola. No duermo desde la Quiebra, y las ranas no ayudan. Se comen mis hierbas. ¿Me ayudás con cuatro?',
  progress_text = 'Siguen croando. Cuatro ranas, por favor. No duermo, pero me gustaría.'
WHERE id = 'ranas_ilse';

UPDATE quests SET amount = 3, reward_xp = 120,
  description = 'Ilse necesita 3 Pajas encantadas de los espantapájaros para entender quién los anima.',
  offer_text = 'Alguien anima a los espantapájaros con magia de linaje. Traeme tres pajas encantadas y te digo quién.',
  progress_text = 'Tres pajas encantadas. Los espantapájaros resisten los golpes: probá con magia.'
WHERE id = 'paja_ilse';

UPDATE quests SET reward_xp = 240 WHERE id = 'bruja_ilse';
