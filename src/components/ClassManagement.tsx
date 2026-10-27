'use client';

import { useEffect, useMemo, useState } from 'react';
import LoadError, { readList } from './LoadError';

export interface GameClass {
  id: string;
  name: string;
  description?: string | null;
  tier: number;
  parentClassId?: string | null;
  focusBranch?: string | null;
  isSecret?: boolean | null;
  passiveName?: string | null;
  passiveDescription?: string | null;
  passiveStat?: string | null;
  passiveValue?: number | null;
  reqLevel?: number | null;
  reqBranchLevel?: number | null;
  reqFuerza?: number | null;
  reqMagia?: number | null;
  reqAgilidad?: number | null;
  reqFragments?: number | null;
  unlockMode?: string | null;
}

const PASSIVES: Record<string, string> = {
  hp_pct: '% Vida máxima',
  mp_pct: '% Maná máximo',
  atk_pct: '% Ataque',
  def_pct: '% Defensa',
  magic_pct: '% Daño mágico',
  crit: '+ Crítico (puntos %)',
  evasion: '+ Evasión (puntos %)',
  tp_gain_pct: '% PT generados',
  all_pct: '% Vida, maná, ataque y defensa',
};

const BRANCHES: Record<string, { label: string; color: string }> = {
  guerrero: { label: 'Guerrero', color: 'text-orange-400 border-orange-500/40' },
  mago: { label: 'Mago', color: 'text-sky-400 border-sky-500/40' },
  asesino: { label: 'Asesino', color: 'text-emerald-400 border-emerald-500/40' },
};

const EMPTY: GameClass = {
  id: '', name: '', description: '', tier: 1, parentClassId: 'marginado', focusBranch: 'guerrero', isSecret: false,
  passiveName: '', passiveDescription: '', passiveStat: 'atk_pct', passiveValue: 10,
  reqLevel: 10, reqBranchLevel: 3, reqFuerza: 0, reqMagia: 0, reqAgilidad: 0, reqFragments: 1, unlockMode: 'evolution',
};

const input = 'w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500';

export default function ClassManagement() {
  const [classes, setClasses] = useState<GameClass[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [form, setForm] = useState<GameClass>(EMPTY);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setLoadError(null);
      setClasses(await readList(await fetch('/api/classes')));
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const byParent = useMemo(() => {
    const map: Record<string, GameClass[]> = {};
    for (const c of classes) {
      const key = c.parentClassId ?? '__root__';
      (map[key] ??= []).push(c);
    }
    return map;
  }, [classes]);

  const set = <K extends keyof GameClass>(key: K, value: GameClass[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/classes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm(EMPTY);
      setEditing(false);
      load();
    } else {
      const err = await res.json().catch(() => ({}));
      alert(err.error ?? 'Error al guardar la clase');
    }
  };

  const remove = async (id: string) => {
    if (!confirm(`¿Borrar la clase "${id}"? Sus evoluciones quedarán sin clase padre.`)) return;
    const res = await fetch(`/api/classes?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) load();
    else alert((await res.json().catch(() => ({}))).error ?? 'Error al borrar');
  };

  const edit = (c: GameClass) => {
    setForm({ ...EMPTY, ...c });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderNode = (c: GameClass, depth: number): React.ReactNode => {
    const branch = c.focusBranch ? BRANCHES[c.focusBranch] : undefined;
    return (
      <li key={c.id} className="space-y-2">
        <div className={`flex flex-wrap items-center gap-3 bg-zinc-950 border rounded-lg px-4 py-3 ${branch?.color ?? 'border-zinc-700 text-zinc-300'}`}>
          <div className="flex-1 min-w-[220px]">
            <div className="font-semibold text-white">
              {c.name} <span className="font-mono text-xs text-zinc-500">({c.id})</span>
              {c.isSecret && <span className="ml-2 text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded">secreta</span>}
            </div>
            <div className="text-xs">
              {branch ? `Destaca en ${branch.label}` : 'Sin rama'} · Evolución {c.tier}
            </div>
            <div className="text-xs text-zinc-400 mt-1">
              <span className="text-zinc-200">{c.passiveName || 'Sin pasiva'}</span>
              {c.passiveDescription ? ` — ${c.passiveDescription}` : ''}
            </div>
          </div>
          <div className="text-xs text-zinc-400">
            {c.unlockMode === 'event' ? 'Por evento · ' : ''}Nv {c.reqLevel ?? 1} · Rama {c.reqBranchLevel ?? 1} · {c.reqFragments ?? 0} frag.
            {(c.reqFuerza ?? 0) > 0 && ` · FUE ${c.reqFuerza}`}
            {(c.reqMagia ?? 0) > 0 && ` · MEN ${c.reqMagia}`}
            {(c.reqAgilidad ?? 0) > 0 && ` · AGI ${c.reqAgilidad}`}
          </div>
          <div className="flex gap-2">
            <button onClick={() => edit(c)} className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-3 py-1.5 rounded">Editar</button>
            {c.id !== 'marginado' && (
              <button onClick={() => remove(c.id)} className="text-xs bg-zinc-800 hover:bg-red-900 text-red-300 px-3 py-1.5 rounded">Borrar</button>
            )}
          </div>
        </div>
        {byParent[c.id]?.length ? (
          <ul className="space-y-2 pl-6 border-l border-zinc-800 ml-3">{byParent[c.id].map((child) => renderNode(child, depth + 1))}</ul>
        ) : null}
      </li>
    );
  };

  const roots = byParent['__root__'] ?? [];
  const orphans = classes.filter((c) => c.parentClassId && !classes.some((p) => p.id === c.parentClassId));

  return (
    <div className="space-y-6">
      <LoadError message={loadError} onRetry={load} />
      <form onSubmit={submit} className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg shadow-md space-y-4 text-zinc-100">
        <h2 className="text-lg font-bold border-b border-zinc-800 pb-2 text-indigo-400">
          {editing ? `Editar clase: ${form.name}` : 'Registrar nueva clase'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">ID único</label>
            <input className={`${input} font-mono`} placeholder="ej: paladin" value={form.id} disabled={editing}
              onChange={(e) => set('id', e.target.value)} required />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Nombre</label>
            <input className={input} value={form.name} onChange={(e) => set('name', e.target.value)} required />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Evoluciona desde</label>
            <select className={input} value={form.parentClassId ?? ''} onChange={(e) => {
              const parent = classes.find((c) => c.id === e.target.value);
              setForm((f) => ({ ...f, parentClassId: e.target.value || null, tier: parent ? Math.min(3, parent.tier + 1) : 0 }));
            }}>
              <option value="">(ninguna: clase raíz)</option>
              {classes.filter((c) => c.id !== form.id).map((c) => (
                <option key={c.id} value={c.id}>{c.name} (evolución {c.tier})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Evolución (tier)</label>
            <input type="number" min={0} max={3} className={input} value={form.tier} onChange={(e) => set('tier', Number(e.target.value))} />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Rama en la que destaca</label>
            <select className={input} value={form.focusBranch ?? ''} onChange={(e) => set('focusBranch', e.target.value || null)}>
              <option value="">Ninguna</option>
              {Object.entries(BRANCHES).map(([id, b]) => <option key={id} value={id}>{b.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Pasiva: nombre</label>
            <input className={input} value={form.passiveName ?? ''} onChange={(e) => set('passiveName', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Pasiva: efecto</label>
            <select className={input} value={form.passiveStat ?? ''} onChange={(e) => set('passiveStat', e.target.value || null)}>
              <option value="">Sin efecto</option>
              {Object.entries(PASSIVES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Pasiva: valor</label>
            <input type="number" className={input} value={form.passiveValue ?? 0} onChange={(e) => set('passiveValue', Number(e.target.value))} />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Nivel general requerido</label>
            <input type="number" min={1} className={input} value={form.reqLevel ?? 1} onChange={(e) => set('reqLevel', Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Nivel de la rama requerido</label>
            <input type="number" min={1} className={input} value={form.reqBranchLevel ?? 1} onChange={(e) => set('reqBranchLevel', Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Fragmentos del Cáliz requeridos</label>
            <input type="number" min={0} className={input} value={form.reqFragments ?? 0} onChange={(e) => set('reqFragments', Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Cómo se obtiene</label>
            <select className={input} value={form.unlockMode ?? 'evolution'} onChange={(e) => set('unlockMode', e.target.value)}>
              <option value="evolution">Evolucionando desde el menú</option>
              <option value="event">Por un evento de la historia</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2 md:col-span-2">
            {(['reqFuerza', 'reqMagia', 'reqAgilidad'] as const).map((key, i) => (
              <div key={key}>
                <label className="block text-xs text-zinc-400 mb-1">{['Fuerza', 'Mente', 'Agilidad'][i]} mín.</label>
                <input type="number" min={0} className={input} value={form[key] ?? 0} onChange={(e) => set(key, Number(e.target.value))} />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Descripción de la clase</label>
            <textarea className={`${input} h-20`} value={form.description ?? ''} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Descripción de la pasiva (la ve el jugador)</label>
            <textarea className={`${input} h-20`} value={form.passiveDescription ?? ''} onChange={(e) => set('passiveDescription', e.target.value)} />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input type="checkbox" checked={!!form.isSecret} onChange={(e) => set('isSecret', e.target.checked)} />
          Clase secreta (el jugador no ve sus requisitos hasta cumplirlos)
        </label>

        <div className="flex gap-3">
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-5 py-2 rounded text-sm transition-colors">
            {editing ? 'Guardar cambios' : 'Guardar clase'}
          </button>
          {editing && (
            <button type="button" onClick={() => { setForm(EMPTY); setEditing(false); }} className="text-sm text-zinc-400 hover:text-zinc-200 px-3">
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-bold text-zinc-100 mb-4">Árbol de evoluciones ({classes.length} clases)</h2>
        {loading ? (
          <p className="text-zinc-500 text-sm">Cargando clases...</p>
        ) : classes.length === 0 ? (
          <p className="text-zinc-500 text-sm">No hay clases. Corré la migración sql/001_clases_slots_pt.sql para cargar las iniciales.</p>
        ) : (
          <ul className="space-y-2">
            {roots.map((c) => renderNode(c, 0))}
            {orphans.map((c) => renderNode(c, 0))}
          </ul>
        )}
      </div>
    </div>
  );
}
