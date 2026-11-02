'use client';

import React, { useEffect, useMemo, useState } from 'react';
import LoadError, { readList } from './LoadError';

interface Quest {
  id: string;
  name: string;
  giver: string;
  description?: string | null;
  offerText?: string | null;
  progressText?: string | null;
  completeText?: string | null;
  objective: string;
  targetId: string;
  amount: number;
  rewardGold?: number | null;
  rewardXp?: number | null;
  rewardItemId?: string | null;
  rewardItemQty?: number | null;
  requiredQuestId?: string | null;
  minLevel?: number | null;
  sortOrder?: number | null;
}
interface Named { id: string; name: string }

// Personajes del juego que pueden dar misiones (el id está en el NPC de cada mapa)
const GIVERS: Record<string, string> = {
  bautista: 'Bautista (taberna, Raíz Baja)',
  mirta: 'Doña Mirta (almacén, Raíz Baja)',
  orvan: 'Maese Orvan (forja, Raíz Baja)',
  fen: 'Fen (rincón arcano, Raíz Baja)',
  nilo: 'Nilo (callejón, Raíz Baja)',
  guardia: 'Guardia (Raíz Baja)',
  aldeano: 'Aldeano (Raíz Baja)',
  aldeana: 'Aldeana (Raíz Baja)',
  ilse: 'Ilse (Pantano Lodazal)',
  tora: 'Tora (posada, Paso del Cuervo)',
  brida: 'Brida (fragua, Paso del Cuervo)',
  gaspar: 'Gaspar (buhonero, Paso del Cuervo)',
  tadeo: 'Abuelo Tadeo (Paso del Cuervo)',
  lina: 'Lina (refugiada, Paso del Cuervo)',
  fen_archivo: 'Fen (campamento, Archivo del Astro)',
  ozias: 'Ozías, el fantasma (Archivo del Astro)',
  mora: 'Mora (refugio, Barrios de la Niebla)',
  alba: 'Sor Alba (refugio, Barrios de la Niebla)',
  pip: 'Pip (Barrios de la Niebla)',
  nilo_niebla: 'Nilo (Barrios de la Niebla)',
};

const EMPTY: Quest = {
  id: '', name: '', giver: 'bautista', description: '', offerText: '', progressText: '', completeText: '',
  objective: 'kill', targetId: '', amount: 1, rewardGold: 0, rewardXp: 0, rewardItemId: '', rewardItemQty: 1, requiredQuestId: '', minLevel: 1, sortOrder: 0,
};
const input = 'w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500';

export default function QuestManagement() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [enemies, setEnemies] = useState<Named[]>([]);
  const [items, setItems] = useState<Named[]>([]);
  const [form, setForm] = useState<Quest>(EMPTY);
  const [editing, setEditing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoadError(null);
      const [q, e, i] = await Promise.all([
        readList<Quest>(await fetch('/api/quests')),
        readList<Named>(await fetch('/api/enemies')),
        readList<Named>(await fetch('/api/items')),
      ]);
      setQuests(q);
      setEnemies(e);
      setItems(i.sort((a, b) => a.name.localeCompare(b.name)));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : String(err));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const set = <K extends keyof Quest>(k: K, v: Quest[K]) => setForm((f) => ({ ...f, [k]: v }));
  const nameOf = (list: Named[], id?: string | null) => list.find((x) => x.id === id)?.name ?? id ?? '';
  const targets = form.objective === 'collect' ? items : enemies;
  const sorted = useMemo(() => [...quests].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)), [quests]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/quests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.details ?? err.error ?? 'Error al guardar');
      return;
    }
    setForm(EMPTY);
    setEditing(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm(`¿Borrar la misión "${id}"?`)) return;
    await fetch(`/api/quests?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    load();
  };

  const area = (label: string, key: 'description' | 'offerText' | 'progressText' | 'completeText', hint: string) => (
    <div>
      <label className="block text-xs text-zinc-400 mb-1">{label}</label>
      <textarea className={`${input} h-16`} placeholder={hint} value={form[key] ?? ''} onChange={(e) => set(key, e.target.value)} />
    </div>
  );

  return (
    <div className="space-y-6">
      <LoadError message={loadError} onRetry={load} />
      <form onSubmit={submit} className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg shadow-md space-y-4 text-zinc-100">
        <h2 className="text-lg font-bold border-b border-zinc-800 pb-2 text-indigo-400">{editing ? `Editar misión: ${form.name}` : 'Nueva misión'}</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">ID</label>
            <input className={`${input} font-mono`} required disabled={editing} placeholder="ej: plaga_slimes" value={form.id} onChange={(e) => set('id', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Nombre</label>
            <input className={input} required value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Quién la da</label>
            <select className={input} value={form.giver} onChange={(e) => set('giver', e.target.value)}>
              {Object.entries(GIVERS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Orden</label>
            <input type="number" className={input} value={form.sortOrder ?? 0} onChange={(e) => set('sortOrder', Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Objetivo</label>
            <select className={input} value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value, targetId: '' })}>
              <option value="kill">Vencer enemigos</option>
              <option value="collect">Juntar ítems (se entregan al reclamar)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">{form.objective === 'collect' ? 'Ítem' : 'Enemigo'}</label>
            <select className={input} required value={form.targetId} onChange={(e) => set('targetId', e.target.value)}>
              <option value="" disabled>Elegir...</option>
              {targets.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Cantidad</label>
            <input type="number" min={1} className={input} value={form.amount} onChange={(e) => set('amount', Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Nivel mínimo</label>
            <input type="number" min={1} className={input} value={form.minLevel ?? 1} onChange={(e) => set('minLevel', Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Recompensa: oro</label>
            <input type="number" min={0} className={input} value={form.rewardGold ?? 0} onChange={(e) => set('rewardGold', Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Recompensa: XP</label>
            <input type="number" min={0} className={input} value={form.rewardXp ?? 0} onChange={(e) => set('rewardXp', Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Recompensa: ítem</label>
            <select className={input} value={form.rewardItemId ?? ''} onChange={(e) => set('rewardItemId', e.target.value)}>
              <option value="">Ninguno</option>
              {items.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Cantidad del ítem</label>
            <input type="number" min={1} className={input} value={form.rewardItemQty ?? 1} onChange={(e) => set('rewardItemQty', Number(e.target.value))} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-zinc-400 mb-1">Requiere haber terminado</label>
            <select className={input} value={form.requiredQuestId ?? ''} onChange={(e) => set('requiredQuestId', e.target.value)}>
              <option value="">Nada (disponible de entrada)</option>
              {quests.filter((q) => q.id !== form.id).map((q) => <option key={q.id} value={q.id}>{q.name}</option>)}
            </select>
          </div>
        </div>
        {area('Descripción (se ve en la lista de misiones)', 'description', 'Vencé a 5 slimes en el Bosque Susurrante...')}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {area('Al ofrecerla', 'offerText', 'Lo que dice el personaje cuando te la ofrece')}
          {area('Mientras no la terminás', 'progressText', 'Lo que dice si le hablás antes de terminarla')}
          {area('Al entregarla', 'completeText', 'Lo que dice cuando reclamás la recompensa')}
        </div>
        <div className="flex gap-2">
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded text-sm font-medium">{editing ? 'Guardar cambios' : 'Crear misión'}</button>
          {editing && <button type="button" onClick={() => { setForm(EMPTY); setEditing(false); }} className="text-sm text-zinc-400 hover:text-zinc-200 px-3">Cancelar</button>}
        </div>
      </form>

      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-bold mb-4">Misiones ({quests.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-300 border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="p-2">Misión</th><th className="p-2">Da</th><th className="p-2">Objetivo</th><th className="p-2">Recompensa</th><th className="p-2">Requisitos</th><th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((q) => (
                <tr key={q.id} className="border-b border-zinc-800/60 hover:bg-zinc-800/40">
                  <td className="p-2"><div className="font-semibold text-white">{q.name}</div><div className="font-mono text-[11px] text-indigo-400">{q.id}</div></td>
                  <td className="p-2 text-xs">{GIVERS[q.giver]?.split(' (')[0] ?? q.giver}</td>
                  <td className="p-2 text-xs">{q.objective === 'collect' ? 'Juntar' : 'Vencer'} {q.amount} × {nameOf(q.objective === 'collect' ? items : enemies, q.targetId)}</td>
                  <td className="p-2 text-xs">{q.rewardGold} oro · {q.rewardXp} XP{q.rewardItemId ? ` · ${nameOf(items, q.rewardItemId)} ×${q.rewardItemQty}` : ''}</td>
                  <td className="p-2 text-xs">Nv {q.minLevel ?? 1}{q.requiredQuestId ? ` · después de ${nameOf(quests as Named[], q.requiredQuestId)}` : ''}</td>
                  <td className="p-2 text-right whitespace-nowrap">
                    <button onClick={() => { setForm({ ...EMPTY, ...q }); setEditing(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded mr-2">Editar</button>
                    <button onClick={() => remove(q.id)} className="text-xs bg-zinc-800 hover:bg-red-900 text-red-300 px-3 py-1.5 rounded">Borrar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
