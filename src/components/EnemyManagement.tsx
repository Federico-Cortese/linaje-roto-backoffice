'use client';

import { useEffect, useMemo, useState } from 'react';
import LoadError, { readList } from './LoadError';
import { IMMUNITY_OPTIONS, MOVE_EFFECTS, type EnemyMove } from '@/lib/enemyMoves';
import { ELEMENT_OPTIONS } from '@/lib/elements';

export interface Enemy {
  id: string;
  name: string;
  description?: string | null;
  level: number;
  maxHp: number;
  attack: number;
  defense: number;
  evasion: number;
  critChance: number;
  xpReward: number;
  goldReward?: number | null;
  family?: string | null;
  masteryKills?: number | null;
  masteryBonus?: number | null;
  trait?: string | null;
  traitValue?: number | null;
  zoneId?: string | null;
  isBoss?: boolean | null;
  isFinalBoss?: boolean | null;
  dropsFragment?: boolean | null;
  sprite?: string | null;
  drops?: Drop[];
  moves?: EnemyMove[];
  immunities?: string[];
  weaknesses?: string[];
}

interface Drop {
  itemId: string;
  chance: number;
  minQty: number;
  maxQty: number;
}

interface CatalogItem {
  id: string;
  name: string;
}

const FAMILIES: Record<string, string> = {
  slime: 'Slimes', planta: 'Plantas', bestia: 'Bestias', humano: 'Humanos', no_muerto: 'No muertos',
  constructo: 'Constructos', dragon: 'Dragones', magico: 'Seres mágicos', insecto: 'Insectos',
};

const TRAITS: Record<string, string> = {
  none: 'Sin rasgo',
  double_attack: 'Ataca dos veces',
  poison_attack: 'Envenena al golpear (valor = % de su ataque por turno)',
  physical_resist: 'Resiste daño físico (valor = % de reducción)',
  magic_resist: 'Resiste la magia (valor = % de reducción)',
  regen: 'Se regenera (valor = % de vida por turno)',
  tp_steal: 'Roba PT al golpear (valor = PT robados)',
  curse: 'Maldice al golpear: hacés menos daño todo el combate (valor = %)',
};

// Igual que en el juego: −25% por nivel que el jugador le lleva (mín. 5%), +25% por nivel que le falta (máx. ×2,5)
export function xpMultiplier(playerLevel: number, enemyLevel: number) {
  const diff = playerLevel - enemyLevel;
  if (diff > 0) return Math.max(0.05, Math.pow(0.75, diff));
  return Math.min(2.5, 1 + 0.25 * -diff);
}

const EMPTY: Enemy = {
  id: '', name: '', description: '', level: 1, maxHp: 30, attack: 15, defense: 1, evasion: 5, critChance: 3, xpReward: 12, goldReward: 5, family: 'bestia', masteryKills: 10, masteryBonus: 10,
  trait: 'none', traitValue: 0, zoneId: '', isBoss: false, isFinalBoss: false, dropsFragment: false, sprite: '', drops: [], moves: [], immunities: [], weaknesses: [],
};

const NEW_MOVE: EnemyMove = { id: '', name: '', text: '', power: 1.2, hits: 1, chance: 10, phase: 0, ultimate: false, cooldown: 4, effects: [] };

const input = 'w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500';

export default function EnemyManagement() {
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [form, setForm] = useState<Enemy>(EMPTY);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);

  const load = async () => {
    setLoading(true);
    try {
      setLoadError(null);
      setEnemies(await readList(await fetch('/api/enemies')));
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    fetch('/api/items')
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setCatalog(d.sort((a: CatalogItem, b: CatalogItem) => a.name.localeCompare(b.name))))
      .catch(console.error);
  }, []);

  const itemName = (id: string) => catalog.find((c) => c.id === id)?.name ?? id;
  const setDrop = (i: number, patch: Partial<Drop>) => setForm((f) => ({ ...f, drops: (f.drops ?? []).map((d, j) => (j === i ? { ...d, ...patch } : d)) }));
  const addDrop = () => setForm((f) => ({ ...f, drops: [...(f.drops ?? []), { itemId: catalog[0]?.id ?? '', chance: 50, minQty: 1, maxQty: 1 }] }));
  const removeDrop = (i: number) => setForm((f) => ({ ...f, drops: (f.drops ?? []).filter((_, j) => j !== i) }));

  const setMove = (i: number, patch: Partial<EnemyMove>) => setForm((f) => ({ ...f, moves: (f.moves ?? []).map((m, j) => (j === i ? { ...m, ...patch } : m)) }));
  const addMove = () => setForm((f) => ({ ...f, moves: [...(f.moves ?? []), { ...NEW_MOVE }] }));
  const removeMove = (i: number) => setForm((f) => ({ ...f, moves: (f.moves ?? []).filter((_, j) => j !== i) }));
  const toggleImmunity = (t: string) => setForm((f) => {
    const list = f.immunities ?? [];
    return { ...f, immunities: list.includes(t) ? list.filter((x) => x !== t) : [...list, t] };
  });
  const toggleWeakness = (t: string) => setForm((f) => {
    const list = f.weaknesses ?? [];
    return { ...f, weaknesses: list.includes(t) ? list.filter((x) => x !== t) : [...list, t] };
  });

  const byZone = useMemo(() => {
    const map: Record<string, Enemy[]> = {};
    for (const e of enemies) (map[e.zoneId || 'sin zona'] ??= []).push(e);
    return map;
  }, [enemies]);

  const set = <K extends keyof Enemy>(key: K, value: Enemy[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/enemies', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    if (res.ok) {
      setForm(EMPTY);
      setEditing(false);
      load();
    } else {
      alert((await res.json().catch(() => ({}))).error ?? 'Error al guardar el enemigo');
    }
  };

  const remove = async (id: string) => {
    if (!confirm(`¿Borrar el enemigo "${id}"?`)) return;
    const res = await fetch(`/api/enemies?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) load();
  };

  const edit = (e: Enemy) => {
    setForm({ ...EMPTY, ...e });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const numField = (label: string, key: 'level' | 'maxHp' | 'attack' | 'defense' | 'evasion' | 'critChance' | 'xpReward' | 'goldReward' | 'masteryKills' | 'masteryBonus' | 'traitValue', step = 1) => (
    <div>
      <label className="block text-xs text-zinc-400 mb-1">{label}</label>
      <input type="number" step={step} className={input} value={form[key] ?? 0} onChange={(e) => set(key, Number(e.target.value))} />
    </div>
  );

  return (
    <div className="space-y-6">
      <LoadError message={loadError} onRetry={load} />
      <form onSubmit={submit} className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg shadow-md space-y-4 text-zinc-100">
        <h2 className="text-lg font-bold border-b border-zinc-800 pb-2 text-indigo-400">{editing ? `Editar enemigo: ${form.name}` : 'Registrar nuevo enemigo'}</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">ID único</label>
            <input className={`${input} font-mono`} placeholder="ej: lobo_sarnoso" value={form.id} disabled={editing} onChange={(e) => set('id', e.target.value)} required />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Nombre</label>
            <input className={input} value={form.name} onChange={(e) => set('name', e.target.value)} required />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Zona (id)</label>
            <input className={`${input} font-mono`} placeholder="ej: bosque_susurrante" value={form.zoneId ?? ''} onChange={(e) => set('zoneId', e.target.value)} />
          </div>
          {numField('Nivel', 'level')}
          {numField('Vida', 'maxHp')}
          {numField('Ataque', 'attack')}
          {numField('Defensa', 'defense')}
          {numField('Evasión %', 'evasion', 0.5)}
          {numField('Crítico %', 'critChance', 0.5)}
          {numField('XP base', 'xpReward')}
          {numField('Oro', 'goldReward')}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Familia (bestiario)</label>
            <select className={input} value={form.family ?? 'bestia'} onChange={(e) => set('family', e.target.value)}>
              {Object.entries(FAMILIES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>
          {numField('Victorias para dominarlo', 'masteryKills')}
          {numField('Bonus de daño a su familia %', 'masteryBonus')}
          <div className="md:col-span-2">
            <label className="block text-xs text-zinc-400 mb-1">Rasgo de combate</label>
            <select className={input} value={form.trait ?? 'none'} onChange={(e) => set('trait', e.target.value)}>
              {Object.entries(TRAITS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>
          {numField('Valor del rasgo', 'traitValue')}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Sprite (ruta en el juego)</label>
            <input className={`${input} font-mono`} placeholder="res://assets/enemies/slime.png" value={form.sprite ?? ''} onChange={(e) => set('sprite', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Descripción</label>
          <textarea className={`${input} h-16`} value={form.description ?? ''} onChange={(e) => set('description', e.target.value)} />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs text-zinc-400">Botín ({(form.drops ?? []).length}) · cada ítem se tira por separado</label>
            <button type="button" onClick={addDrop} className="text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded">+ Agregar ítem</button>
          </div>
          {(form.drops ?? []).map((d, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-end bg-zinc-950 border border-zinc-800 rounded p-2">
              <div className="col-span-5">
                <label className="block text-[11px] text-zinc-500 mb-1">Ítem</label>
                <select className={input} value={d.itemId} onChange={(e) => setDrop(i, { itemId: e.target.value })}>
                  {catalog.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] text-zinc-500 mb-1">Probabilidad %</label>
                <input type="number" min={1} max={100} className={input} value={d.chance} onChange={(e) => setDrop(i, { chance: Number(e.target.value) })} />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] text-zinc-500 mb-1">Mín.</label>
                <input type="number" min={1} className={input} value={d.minQty} onChange={(e) => setDrop(i, { minQty: Number(e.target.value) })} />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] text-zinc-500 mb-1">Máx.</label>
                <input type="number" min={1} className={input} value={d.maxQty} onChange={(e) => setDrop(i, { maxQty: Number(e.target.value) })} />
              </div>
              <button type="button" onClick={() => removeDrop(i)} className="col-span-1 text-xs bg-zinc-800 hover:bg-red-900 text-red-300 py-2 rounded">✕</button>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs text-zinc-400">
              Movimientos especiales ({(form.moves ?? []).length}) · además del golpe básico. Normales: 2. Jefes: 4 + una ultimate (sale al bajar a la mitad de vida). Los efectos duran todo el combate.
            </label>
            <button type="button" onClick={addMove} className="text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded">+ Agregar movimiento</button>
          </div>
          {(form.moves ?? []).map((m, i) => (
            <div key={i} className={`bg-zinc-950 border rounded p-3 space-y-2 ${m.ultimate ? 'border-amber-600/60' : 'border-zinc-800'}`}>
              <div className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-3">
                  <label className="block text-[11px] text-zinc-500 mb-1">Nombre</label>
                  <input className={input} value={m.name} onChange={(e) => setMove(i, { name: e.target.value })} />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] text-zinc-500 mb-1">Daño (x ataque, 0 = no pega)</label>
                  <input type="number" step={0.1} min={0} className={input} value={m.power} onChange={(e) => setMove(i, { power: Number(e.target.value) })} />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] text-zinc-500 mb-1">Golpes</label>
                  <input type="number" min={1} max={5} className={input} value={m.hits} onChange={(e) => setMove(i, { hits: Number(e.target.value) })} />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] text-zinc-500 mb-1">Peso</label>
                  <input type="number" min={1} max={100} className={input} value={m.chance} onChange={(e) => setMove(i, { chance: Number(e.target.value) })} />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] text-zinc-500 mb-1" title="Turnos que no lo puede repetir después de usarlo">Espera</label>
                  <input type="number" min={0} max={10} className={input} value={m.cooldown ?? 4} onChange={(e) => setMove(i, { cooldown: Number(e.target.value) })} />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] text-zinc-500 mb-1">Cuándo</label>
                  <select className={input} value={m.phase} onChange={(e) => setMove(i, { phase: Number(e.target.value) })}>
                    <option value={0}>Siempre</option>
                    <option value={2}>Solo 2.ª fase</option>
                  </select>
                </div>
                <label className="col-span-1 flex items-center gap-1 text-xs text-amber-300 pb-2"><input type="checkbox" checked={m.ultimate} onChange={(e) => setMove(i, { ultimate: e.target.checked })} /> Ultimate</label>
                <button type="button" onClick={() => removeMove(i)} className="col-span-1 text-xs bg-zinc-800 hover:bg-red-900 text-red-300 py-2 rounded">✕</button>
              </div>
              <input className={input} placeholder="Texto que aparece al usarlo (opcional)" value={m.text} onChange={(e) => setMove(i, { text: e.target.value })} />
              <div className="flex flex-wrap gap-2 items-center">
                {m.effects.map((ef, k) => (
                  <div key={k} className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded px-2 py-1">
                    <select className="bg-transparent text-xs text-zinc-200" value={ef.type} onChange={(e) => setMove(i, { effects: m.effects.map((x, j) => (j === k ? { ...x, type: e.target.value } : x)) })}>
                      {Object.entries(MOVE_EFFECTS).map(([id, label]) => <option key={id} value={id} className="bg-zinc-900">{label}</option>)}
                    </select>
                    <input type="number" className="w-16 bg-zinc-950 border border-zinc-800 rounded px-1 text-xs" value={ef.value} onChange={(e) => setMove(i, { effects: m.effects.map((x, j) => (j === k ? { ...x, value: Number(e.target.value) } : x)) })} />
                    <button type="button" className="text-xs text-red-300 px-1" onClick={() => setMove(i, { effects: m.effects.filter((_, j) => j !== k) })}>✕</button>
                  </div>
                ))}
                <button type="button" onClick={() => setMove(i, { effects: [...m.effects, { type: 'atk_reducido', value: 15 }] })} className="text-xs bg-zinc-800 hover:bg-zinc-700 px-2 py-1 rounded">+ Efecto</button>
              </div>
            </div>
          ))}
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Inmune a (los jefes siempre son inmunes a aturdir)</label>
          <div className="flex flex-wrap gap-3 text-sm text-zinc-300">
            {Object.entries(IMMUNITY_OPTIONS).map(([id, label]) => (
              <label key={id} className="flex items-center gap-1.5">
                <input type="checkbox" checked={(form.immunities ?? []).includes(id) || (id === 'aturdir' && !!form.isBoss)} disabled={id === 'aturdir' && !!form.isBoss} onChange={() => toggleImmunity(id)} /> {label}
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Débil a (recibe +50% de daño de ese tipo)</label>
          <div className="flex flex-wrap gap-3 text-sm text-zinc-300">
            {Object.entries(ELEMENT_OPTIONS).map(([id, label]) => (
              <label key={id} className="flex items-center gap-1.5">
                <input type="checkbox" checked={(form.weaknesses ?? []).includes(id)} onChange={() => toggleWeakness(id)} /> {label}
              </label>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-6 text-sm text-zinc-300">
          <label className="flex items-center gap-2"><input type="checkbox" checked={!!form.isBoss} onChange={(e) => set('isBoss', e.target.checked)} /> Jefe</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={!!form.dropsFragment} onChange={(e) => set('dropsFragment', e.target.checked)} /> Da un fragmento del Cáliz</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={!!form.isFinalBoss} onChange={(e) => set('isFinalBoss', e.target.checked)} /> Jefe final (despierta al Héroe)</label>
        </div>
        <p className="text-xs text-zinc-500">
          XP real según el nivel del jugador: {[form.level - 2, form.level, form.level + 2].filter((l) => l >= 1)
            .map((l) => `Nv ${l}: ${Math.round(form.xpReward * xpMultiplier(l, form.level))}`).join(' · ')}
        </p>
        <div className="flex gap-3">
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-5 py-2 rounded text-sm">{editing ? 'Guardar cambios' : 'Guardar enemigo'}</button>
          {editing && <button type="button" onClick={() => { setForm(EMPTY); setEditing(false); }} className="text-sm text-zinc-400 hover:text-zinc-200 px-3">Cancelar</button>}
        </div>
      </form>

      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg shadow-md space-y-6">
        <h2 className="text-lg font-bold text-zinc-100">Bestiario ({enemies.length} enemigos)</h2>
        {loading ? <p className="text-zinc-500 text-sm">Cargando enemigos...</p> : Object.entries(byZone).map(([zone, list]) => (
          <div key={zone}>
            <h3 className="text-sm font-semibold text-indigo-300 mb-2 font-mono">{zone}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-zinc-300 text-sm border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400">
                    <th className="p-2">Enemigo</th><th className="p-2">Nv</th><th className="p-2">Vida</th><th className="p-2">Atq</th>
                    <th className="p-2">Def</th><th className="p-2">Eva %</th><th className="p-2">XP</th><th className="p-2">Oro</th><th className="p-2">Botín</th><th className="p-2">Familia</th><th className="p-2">Rasgo</th><th className="p-2">Especiales</th><th className="p-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((e) => (
                    <tr key={e.id} className="border-b border-zinc-800/60 hover:bg-zinc-800/40">
                      <td className="p-2">
                        <span className="font-semibold text-white">{e.name}</span>{' '}
                        {e.isBoss && <span className="text-xs bg-red-500/20 text-red-300 px-2 py-0.5 rounded ml-1">{e.isFinalBoss ? 'jefe final' : 'jefe'}</span>}
                        {e.dropsFragment && <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded ml-1">fragmento</span>}
                      </td>
                      <td className="p-2">{e.level}</td><td className="p-2">{e.maxHp}</td><td className="p-2">{e.attack}</td>
                      <td className="p-2">{e.defense}</td><td className="p-2">{e.evasion}</td><td className="p-2 text-emerald-400">{e.xpReward}</td><td className="p-2 text-amber-300">{e.goldReward ?? 0}</td><td className="p-2 text-xs">{(e.drops ?? []).map((d) => `${itemName(d.itemId)} ${d.chance}%`).join(', ') || '—'}</td><td className="p-2 text-xs">{FAMILIES[e.family ?? 'bestia'] ?? e.family}<br /><span className="text-zinc-500">{e.masteryKills ?? 10} vict. → +{e.masteryBonus ?? 10}%</span></td>
                      <td className="p-2 text-xs">{TRAITS[e.trait ?? 'none']?.split(' (')[0]}{e.traitValue ? ` (${e.traitValue})` : ''}</td>
                      <td className="p-2 text-xs">{(e.moves ?? []).map((m) => (m.ultimate ? `★ ${m.name}` : m.name)).join(', ') || '—'}{(e.immunities ?? []).length > 0 && <><br /><span className="text-zinc-500">Inmune: {(e.immunities ?? []).map((t) => IMMUNITY_OPTIONS[t] ?? t).join(', ')}</span></>}{(e.weaknesses ?? []).length > 0 && <><br /><span className="text-emerald-400/80">Débil: {(e.weaknesses ?? []).map((t) => ELEMENT_OPTIONS[t] ?? t).join(', ')}</span></>}</td>
                      <td className="p-2 text-right whitespace-nowrap">
                        <button onClick={() => edit(e)} className="text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded mr-2">Editar</button>
                        <button onClick={() => remove(e.id)} className="text-xs bg-zinc-800 hover:bg-red-900 text-red-300 px-3 py-1.5 rounded">Borrar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
